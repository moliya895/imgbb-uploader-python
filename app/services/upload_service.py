"""
上传服务

提供图片上传的业务逻辑处理，支持多后端策略模式
"""

import asyncio
import logging
import random
import tempfile
from typing import List, Dict, Any, Optional, Literal
from pathlib import Path
from sqlalchemy.orm import Session

import sys
sys.path.append('..')
from app.utils.imgbb_client import ImgBBClient
from app.utils.image_fingerprint import ImageFingerprint
from app.services.album_service import AlbumService
from app.services.image_service import ImageService
from app.services.upload_backends import BaseUploadBackend, ImgBBBackend, TelegramBackend


logger = logging.getLogger(__name__)

# 后端类型定义
BackendType = Literal["imgbb", "telegram"]


class UploadService:
    """上传服务类（支持多后端策略模式）"""

    # 支持的图片格式
    ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}

    # 最大文件大小（32MB，ImgBB 限制）
    MAX_FILE_SIZE = 32 * 1024 * 1024

    # 后端实例缓存
    _backends: Dict[str, BaseUploadBackend] = {}

    @classmethod
    def get_backend(cls, backend: BackendType = "imgbb") -> BaseUploadBackend:
        """
        获取上传后端实例

        参数：
            backend: 后端类型（"imgbb" 或 "telegram"）

        返回：
            后端实例

        抛出：
            ValueError: 不支持的后端类型
        """
        # 从缓存获取
        if backend in cls._backends:
            return cls._backends[backend]

        # 创建新实例
        if backend == "imgbb":
            instance = ImgBBBackend()
        elif backend == "telegram":
            instance = TelegramBackend()
        else:
            raise ValueError(f"不支持的后端类型: {backend}")

        # 缓存实例
        cls._backends[backend] = instance
        return instance

    @classmethod
    def is_backend_configured(cls, backend: BackendType) -> bool:
        """
        检查后端是否已配置

        参数：
            backend: 后端类型

        返回：
            是否已配置
        """
        try:
            backend_instance = cls.get_backend(backend)
            return backend_instance.is_configured()
        except ValueError:
            return False

    @staticmethod
    def validate_file(file_path: str) -> tuple[bool, Optional[str]]:
        """
        验证文件类型和大小

        参数：
            file_path: 文件路径

        返回：
            (是否有效, 错误信息)
        """
        path = Path(file_path)

        # 检查文件是否存在
        if not path.exists():
            return False, "文件不存在"

        # 检查文件扩展名
        if path.suffix.lower() not in UploadService.ALLOWED_EXTENSIONS:
            return False, f"不支持的文件格式，仅支持: {', '.join(UploadService.ALLOWED_EXTENSIONS)}"

        # 检查文件大小
        file_size = path.stat().st_size
        if file_size > UploadService.MAX_FILE_SIZE:
            return False, f"文件大小超过限制（最大 32MB）"

        return True, None

    @staticmethod
    async def upload_single_image(
        db: Session,
        client: ImgBBClient,  # 保留以向后兼容，但不再使用
        file_path: str,
        album_name: str,
        expiration: Optional[int] = None,
        original_filename: Optional[str] = None,
        skip_duplicates: bool = True,
        remove_fingerprint: bool = True,
        add_delay: bool = True,
        backend: BackendType = "imgbb"
    ) -> Dict[str, Any]:
        """
        上传单张图片

        参数：
            db: 数据库会话
            client: ImgBB 客户端（已弃用，保留以向后兼容）
            file_path: 文件路径
            album_name: 目标相册名称
            expiration: 过期时间（秒，可选，仅 ImgBB 支持）
            original_filename: 原始文件名（可选）
            skip_duplicates: 是否跳过重复图片（默认 True）
            remove_fingerprint: 是否清除图片指纹（默认 True，推荐开启，仅 ImgBB）
            add_delay: 是否添加随机延迟（默认 True，推荐开启）
            backend: 上传后端（"imgbb" 或 "telegram"，默认 "imgbb"）

        返回：
            上传结果字典
        """
        # 获取后端实例
        try:
            backend_instance = UploadService.get_backend(backend)
        except ValueError as e:
            return {
                'success': False,
                'error': {'type': 'validation', 'message': str(e)}
            }

        # 检查后端是否已配置
        if not backend_instance.is_configured():
            return {
                'success': False,
                'error': {
                    'type': 'configuration',
                    'message': f'{backend.upper()} 未配置，请先配置后端'
                }
            }

        # 添加随机延迟（1-3秒），避免被识别为机器人
        if add_delay:
            delay = random.uniform(1.0, 3.0)
            logger.info(f"添加随机延迟: {delay:.2f} 秒")
            await asyncio.sleep(delay)
        
        # 验证文件
        is_valid, error = UploadService.validate_file(file_path)
        if not is_valid:
            return {
                'success': False,
                'error': {'type': 'validation', 'message': error}
            }

        try:
            # 获取或创建相册
            album = AlbumService.get_or_create_album(db, album_name)
            
            # 检查重复（基于文件名和大小）
            if skip_duplicates:
                file_size = Path(file_path).stat().st_size
                filename = original_filename or Path(file_path).name
                
                # 查询是否存在相同文件名和大小的图片
                from app.models import Image
                existing_image = db.query(Image).filter(
                    Image.album_id == album.id,
                    Image.file_name == filename,
                    Image.size == file_size
                ).first()
                
                if existing_image:
                    logger.info(f"图片已存在，跳过上传: {filename} (相册: {album_name})")
                    return {
                        'success': True,
                        'skipped': True,
                        'reason': 'duplicate',
                        'data': {
                            'id': existing_image.id,
                            'album_id': existing_image.album_id,
                            'file_name': existing_image.file_name,
                            'url': existing_image.url,
                            'display_url': existing_image.display_url,
                            'delete_url': existing_image.delete_url,
                            'size': existing_image.size,
                            'uploaded_at': existing_image.uploaded_at.isoformat(),
                            'upload_backend': existing_image.upload_backend
                        }
                    }

            # 清除图片指纹（仅 ImgBB 需要，改变哈希值，避免被识别为重复上传）
            upload_file_path = file_path
            temp_file = None
            
            if remove_fingerprint and backend == "imgbb":
                try:
                    logger.info(f"清除图片指纹: {file_path}")
                    
                    # 读取原始图片
                    with open(file_path, 'rb') as f:
                        image_data = f.read()
                    
                    # 清除指纹
                    new_data, original_hash, new_hash = ImageFingerprint.remove_fingerprint(
                        image_data, method="auto"
                    )
                    
                    logger.info(f"指纹清除完成: {original_hash[:8]}... -> {new_hash[:8]}...")
                    
                    # 保存到临时文件
                    temp_file = tempfile.NamedTemporaryFile(
                        delete=False,
                        suffix=Path(file_path).suffix
                    )
                    temp_file.write(new_data)
                    temp_file.close()
                    
                    upload_file_path = temp_file.name
                    
                except Exception as e:
                    logger.warning(f"清除指纹失败，使用原始文件: {e}")
                    upload_file_path = file_path

            # 使用后端上传
            upload_kwargs = {
                'name': Path(original_filename).stem if original_filename else None
            }
            
            # ImgBB 特定参数
            if backend == "imgbb" and expiration is not None:
                upload_kwargs['expiration'] = expiration
            
            # Telegram 特定参数
            if backend == "telegram":
                upload_kwargs['caption'] = original_filename or Path(file_path).name

            result = await backend_instance.upload_file(
                upload_file_path,
                **upload_kwargs
            )
            
            # 清理临时文件
            if temp_file:
                try:
                    Path(temp_file.name).unlink()
                except:
                    pass

            if not result.get('success'):
                return result

            # 获取上传结果
            data = result['data']

            # 保存图片记录到数据库
            image_data = {
                'album_id': album.id,
                'file_name': original_filename or Path(file_path).name,
                'file_path': file_path,
                'url': data.get('url', ''),
                'display_url': data.get('display_url', data.get('url', '')),
                'delete_url': data.get('delete_url', ''),
                'size': data.get('size', Path(file_path).stat().st_size),
                'upload_backend': backend
            }

            # 添加后端特定字段
            if backend == "telegram":
                image_data['telegram_file_id'] = data.get('file_id')
                image_data['telegram_chat_id'] = data.get('chat_id')

            image = ImageService.add_image(db=db, **image_data)

            db.commit()

            logger.info(f"图片上传成功: {file_path} -> {album_name} (后端: {backend})")

            return {
                'success': True,
                'data': {
                    'id': image.id,
                    'album_id': image.album_id,
                    'file_name': image.file_name,
                    'url': image.url,
                    'display_url': image.display_url,
                    'delete_url': image.delete_url,
                    'size': image.size,
                    'uploaded_at': image.uploaded_at.isoformat(),
                    'upload_backend': image.upload_backend,
                    'telegram_file_id': getattr(image, 'telegram_file_id', None)
                }
            }

        except Exception as e:
            db.rollback()
            logger.error(f"图片上传失败: {e}")
            return {
                'success': False,
                'error': {'type': 'internal', 'message': f"上传失败: {str(e)}"}
            }

    @staticmethod
    async def upload_batch_images(
        db: Session,
        client: ImgBBClient,  # 保留以向后兼容，但不再使用
        file_paths: List[str],
        album_name: str,
        max_concurrent: int = 5,
        original_filenames: Optional[List[str]] = None,
        skip_duplicates: bool = True,
        backend: BackendType = "imgbb"
    ) -> Dict[str, Any]:
        """
        批量上传图片（并发上传）

        参数：
            db: 数据库会话
            client: ImgBB 客户端（已弃用，保留以向后兼容）
            file_paths: 文件路径列表
            album_name: 目标相册名称
            max_concurrent: 最大并发数
            original_filenames: 原始文件名列表（可选）
            skip_duplicates: 是否跳过重复图片（默认 True）
            backend: 上传后端（"imgbb" 或 "telegram"，默认 "imgbb"）

        返回：
            批量上传结果字典
        """
        if len(file_paths) > 10:
            return {
                'success': False,
                'error': {'type': 'validation', 'message': '最多同时上传 10 个文件'}
            }

        # 检查后端是否已配置
        if not UploadService.is_backend_configured(backend):
            return {
                'success': False,
                'error': {
                    'type': 'configuration',
                    'message': f'{backend.upper()} 未配置，请先配置后端'
                }
            }

        results = []
        succeeded = 0
        failed = 0
        skipped = 0

        # 使用信号量限制并发数
        semaphore = asyncio.Semaphore(max_concurrent)

        async def upload_with_semaphore(file_path: str, original_filename: Optional[str] = None):
            async with semaphore:
                return await UploadService.upload_single_image(
                    db, client, file_path, album_name,
                    original_filename=original_filename,
                    skip_duplicates=skip_duplicates,
                    backend=backend
                )

        # 并发上传所有文件
        tasks = []
        for i, fp in enumerate(file_paths):
            orig_name = original_filenames[i] if original_filenames and i < len(original_filenames) else None
            tasks.append(upload_with_semaphore(fp, orig_name))
        upload_results = await asyncio.gather(*tasks, return_exceptions=True)

        # 统计结果
        for file_path, result in zip(file_paths, upload_results):
            if isinstance(result, Exception):
                results.append({
                    'file_name': Path(file_path).name,
                    'success': False,
                    'error': str(result)
                })
                failed += 1
            elif result.get('success'):
                # 检查是否跳过
                if result.get('skipped'):
                    results.append({
                        'file_name': Path(file_path).name,
                        'success': True,
                        'skipped': True,
                        'reason': result.get('reason', 'duplicate'),
                        'data': result['data']
                    })
                    skipped += 1
                else:
                    results.append({
                        'file_name': Path(file_path).name,
                        'success': True,
                        'data': result['data']
                    })
                    succeeded += 1
            else:
                results.append({
                    'file_name': Path(file_path).name,
                    'success': False,
                    'error': result.get('error', {}).get('message', '未知错误')
                })
                failed += 1

        logger.info(f"批量上传完成 (后端: {backend}): 成功 {succeeded}, 跳过 {skipped}, 失败 {failed}")

        return {
            'success': True,
            'data': {
                'total': len(file_paths),
                'succeeded': succeeded,
                'skipped': skipped,
                'failed': failed,
                'results': results,
                'backend': backend
            }
        }

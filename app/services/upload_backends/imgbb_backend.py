"""
ImgBB 上传后端

封装 ImgBB API 客户端，实现 BaseUploadBackend 接口
"""

import os
import logging
from typing import Dict, Any, Optional
from pathlib import Path

from .base_backend import BaseUploadBackend
from app.utils.imgbb_client import ImgBBClient, get_imgbb_client


logger = logging.getLogger(__name__)


class ImgBBBackend(BaseUploadBackend):
    """ImgBB 上传后端实现"""

    # 支持的图片格式
    ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}

    # 最大文件大小（32MB）
    MAX_FILE_SIZE = 32 * 1024 * 1024

    def __init__(self, client: Optional[ImgBBClient] = None):
        """
        初始化 ImgBB 后端

        参数：
            client: ImgBB 客户端实例（可选，默认从环境变量创建）
        """
        self.client = client or self._create_client()

    def _create_client(self) -> Optional[ImgBBClient]:
        """
        创建 ImgBB 客户端

        返回：
            ImgBBClient 实例，如果配置不完整则返回 None
        """
        try:
            return get_imgbb_client()
        except ValueError as e:
            logger.warning(f"ImgBB 客户端创建失败: {e}")
            return None

    async def upload_file(
        self,
        file_path: str,
        name: Optional[str] = None,
        expiration: Optional[int] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        上传文件到 ImgBB

        参数：
            file_path: 文件路径
            name: 自定义文件名（可选）
            expiration: 过期时间（秒，可选）
            **kwargs: 其他参数（忽略）

        返回：
            上传结果字典
        """
        # 检查客户端是否已配置
        if not self.is_configured():
            return {
                'success': False,
                'error': {
                    'type': 'configuration',
                    'message': 'ImgBB 未配置，请设置 IMGBB_API_KEY 环境变量'
                }
            }

        # 验证文件
        is_valid, error = self.validate_file(file_path)
        if not is_valid:
            return {
                'success': False,
                'error': {'type': 'validation', 'message': error}
            }

        # 使用客户端上传
        try:
            result = await self.client.upload_file(
                file_path,
                name=name,
                expiration=expiration
            )

            # 转换为统一格式
            if result.get('success'):
                data = result['data']
                return {
                    'success': True,
                    'data': {
                        'url': data['url'],
                        'display_url': data.get('url_viewer', data['url']),
                        'delete_url': data.get('delete_url'),
                        'size': data.get('size'),
                        'width': data.get('width'),
                        'height': data.get('height'),
                        'file_id': data.get('id')  # ImgBB 的图片 ID
                    }
                }
            else:
                return result

        except Exception as e:
            logger.error(f"ImgBB 上传失败: {e}")
            return {
                'success': False,
                'error': {
                    'type': 'internal',
                    'message': f'上传失败: {str(e)}'
                }
            }

    def get_backend_name(self) -> str:
        """
        获取后端名称

        返回：
            "imgbb"
        """
        return "imgbb"

    def is_configured(self) -> bool:
        """
        检查 ImgBB 是否已配置

        返回：
            是否已配置
        """
        return self.client is not None and bool(os.getenv("IMGBB_API_KEY"))

    def validate_file(self, file_path: str) -> tuple[bool, Optional[str]]:
        """
        验证文件类型和大小

        参数：
            file_path: 文件路径

        返回：
            (是否有效, 错误信息)
        """
        # 调用基类验证
        is_valid, error = super().validate_file(file_path)
        if not is_valid:
            return is_valid, error

        path = Path(file_path)

        # 检查文件扩展名
        if path.suffix.lower() not in self.ALLOWED_EXTENSIONS:
            return False, f"不支持的文件格式，仅支持: {', '.join(self.ALLOWED_EXTENSIONS)}"

        # 检查文件大小
        file_size = path.stat().st_size
        if file_size > self.MAX_FILE_SIZE:
            return False, f"文件大小超过限制（最大 32MB）"

        return True, None

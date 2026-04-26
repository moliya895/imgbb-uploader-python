"""
批量操作服务

提供批量删除、复制、移动的业务逻辑处理
"""

from typing import List, Dict
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models import Image, Album
from app.services.image_service import ImageService


class BatchService:
    """批量操作服务类"""
    
    MAX_BATCH_SIZE = 100  # 单次批量操作最大数量
    
    @staticmethod
    def batch_delete(db: Session, image_ids: List[int]) -> Dict:
        """
        批量删除图片
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            
        返回：
            操作结果字典 {success: [], failed: [], total: int}
            
        异常：
            ValueError: 如果图片数量超过限制
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        success = []
        failed = []
        
        for image_id in image_ids:
            try:
                result, delete_url = ImageService.delete_image(db, image_id)
                if result:
                    success.append(image_id)
                else:
                    failed.append({"id": image_id, "reason": "图片不存在"})
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }
    
    @staticmethod
    def batch_copy(db: Session, image_ids: List[int], target_album_id: int) -> Dict:
        """
        批量复制图片到目标相册
        
        注意：由于数据库中 file_path 字段具有全局唯一约束，
        此操作实际上是将图片移动到目标相册（而非创建副本）。
        如果需要真正的复制功能，需要重新上传图片以获得新的 URL 和路径。
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            target_album_id: 目标相册 ID
            
        返回：
            操作结果字典 {success: [], failed: [], total: int}
            
        异常：
            ValueError: 如果图片数量超过限制或目标相册不存在
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        # 验证目标相册是否存在
        target_album = db.query(Album).filter(Album.id == target_album_id).first()
        if not target_album:
            raise ValueError("目标相册不存在")
        
        success = []
        failed = []
        source_album_ids = set()
        
        for image_id in image_ids:
            try:
                # 获取原图片
                image = db.query(Image).filter(Image.id == image_id).first()
                if not image:
                    failed.append({"id": image_id, "reason": "图片不存在"})
                    continue
                
                # 如果图片已经在目标相册中，跳过
                if image.album_id == target_album_id:
                    failed.append({"id": image_id, "reason": "图片已在目标相册中"})
                    continue
                
                # 记录源相册 ID
                source_album_ids.add(image.album_id)
                
                # 移动图片到目标相册（由于唯一约束，无法创建副本）
                image.album_id = target_album_id
                success.append(image_id)
                
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 更新所有涉及的相册的 updated_at
        for album_id in source_album_ids:
            album = db.query(Album).filter(Album.id == album_id).first()
            if album:
                album.updated_at = func.now()
        
        target_album.updated_at = func.now()
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }
    
    @staticmethod
    def batch_move(db: Session, image_ids: List[int], target_album_id: int) -> Dict:
        """
        批量移动图片到目标相册
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            target_album_id: 目标相册 ID
            
        返回：
            操作结果字典 {success: [], failed: [], total: int}
            
        异常：
            ValueError: 如果图片数量超过限制或目标相册不存在
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        # 验证目标相册是否存在
        target_album = db.query(Album).filter(Album.id == target_album_id).first()
        if not target_album:
            raise ValueError("目标相册不存在")
        
        success = []
        failed = []
        source_album_ids = set()
        
        for image_id in image_ids:
            try:
                image = db.query(Image).filter(Image.id == image_id).first()
                if not image:
                    failed.append({"id": image_id, "reason": "图片不存在"})
                    continue
                
                # 记录源相册 ID
                source_album_ids.add(image.album_id)
                
                # 移动图片
                image.album_id = target_album_id
                success.append(image_id)
                
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 更新所有涉及的相册的 updated_at
        for album_id in source_album_ids:
            album = db.query(Album).filter(Album.id == album_id).first()
            if album:
                album.updated_at = func.now()
        
        target_album.updated_at = func.now()
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }

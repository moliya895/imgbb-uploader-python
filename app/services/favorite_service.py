"""
收藏服务

提供图片收藏的业务逻辑处理
"""

from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import func

import sys
sys.path.append('..')
from app.models import Image


class FavoriteService:
    """收藏服务类"""

    @staticmethod
    def add_favorite(db: Session, image_id: int) -> bool:
        """
        添加收藏

        参数：
            db: 数据库会话
            image_id: 图片 ID

        返回：
            是否成功
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        if not image:
            return False

        image.is_favorite = True
        image.favorited_at = func.now()
        db.commit()

        return True

    @staticmethod
    def remove_favorite(db: Session, image_id: int) -> bool:
        """
        移除收藏

        参数：
            db: 数据库会话
            image_id: 图片 ID

        返回：
            是否成功
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        if not image:
            return False

        image.is_favorite = False
        image.favorited_at = None
        db.commit()

        return True

    @staticmethod
    def get_favorites(
        db: Session,
        page: int = 1,
        page_size: int = 50
    ) -> tuple[List[Image], int]:
        """
        获取所有收藏的图片

        参数：
            db: 数据库会话
            page: 页码（从 1 开始）
            page_size: 每页数量

        返回：
            (图片列表, 总数)
        """
        query = db.query(Image).filter(Image.is_favorite == True)

        # 获取总数
        total = query.count()

        # 应用分页，按收藏时间倒序
        offset = (page - 1) * page_size
        images = query.order_by(Image.favorited_at.desc()).limit(page_size).offset(offset).all()

        return images, total

    @staticmethod
    def is_favorite(db: Session, image_id: int) -> bool:
        """
        检查图片是否已收藏

        参数：
            db: 数据库会话
            image_id: 图片 ID

        返回：
            是否已收藏
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        return image.is_favorite if image else False

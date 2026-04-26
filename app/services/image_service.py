"""
图片服务

提供图片的业务逻辑处理
"""

from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

import sys
sys.path.append('..')
from app.models import Image, Album


class ImageService:
    """图片服务类"""

    @staticmethod
    def get_images(
        db: Session,
        album_id: Optional[int] = None,
        search: Optional[str] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
        page: int = 1,
        page_size: int = 50
    ) -> tuple[List[Image], int]:
        """
        获取图片列表（支持多种过滤条件和分页）

        参数：
            db: 数据库会话
            album_id: 相册 ID（可选）
            search: 搜索关键词（可选）
            start_date: 开始日期（可选，格式：YYYY-MM-DD）
            end_date: 结束日期（可选，格式：YYYY-MM-DD）
            page: 页码（从 1 开始）
            page_size: 每页数量

        返回：
            (图片列表, 总数)
        """
        query = db.query(Image).join(Album)

        # 应用过滤条件
        if album_id:
            query = query.filter(Image.album_id == album_id)

        if search:
            query = query.filter(Image.file_name.like(f"%{search}%"))

        if start_date:
            query = query.filter(func.date(Image.uploaded_at) >= start_date)

        if end_date:
            query = query.filter(func.date(Image.uploaded_at) <= end_date)

        # 获取总数
        total = query.count()

        # 应用分页
        offset = (page - 1) * page_size
        # 按文件名排序，保持与本地文件顺序一致
        images = query.order_by(Image.file_name.asc()).limit(page_size).offset(offset).all()

        return images, total

    @staticmethod
    def get_image_by_id(db: Session, image_id: int) -> Optional[Image]:
        """
        根据 ID 获取图片

        参数：
            db: 数据库会话
            image_id: 图片 ID

        返回：
            图片对象，如果不存在返回 None
        """
        return db.query(Image).filter(Image.id == image_id).first()

    @staticmethod
    def delete_image(db: Session, image_id: int) -> tuple[bool, Optional[str]]:
        """
        删除图片记录

        参数：
            db: 数据库会话
            image_id: 图片 ID

        返回：
            (是否成功, 删除 URL)
        """
        image = ImageService.get_image_by_id(db, image_id)
        if not image:
            return False, None

        delete_url = image.delete_url
        album_id = image.album_id

        db.delete(image)
        db.flush()

        # 更新相册的 updated_at
        album = db.query(Album).filter(Album.id == album_id).first()
        if album:
            album.updated_at = func.now()

        return True, delete_url

    @staticmethod
    def add_image(
        db: Session,
        album_id: int,
        file_name: str,
        file_path: str,
        url: str,
        display_url: str,
        delete_url: str,
        size: int,
        upload_backend: str = "imgbb",
        telegram_file_id: Optional[str] = None,
        telegram_chat_id: Optional[str] = None
    ) -> Image:
        """
        添加图片记录

        参数：
            db: 数据库会话
            album_id: 相册 ID
            file_name: 文件名
            file_path: 文件路径
            url: 图片 URL
            display_url: 展示页面 URL
            delete_url: 删除 URL
            size: 文件大小（字节）
            upload_backend: 上传后端（默认 "imgbb"）
            telegram_file_id: Telegram 文件 ID（可选）
            telegram_chat_id: Telegram Chat ID（可选）

        返回：
            创建的图片对象
        """
        image = Image(
            album_id=album_id,
            file_name=file_name,
            file_path=file_path,
            url=url,
            display_url=display_url,
            delete_url=delete_url,
            size=size,
            upload_backend=upload_backend,
            telegram_file_id=telegram_file_id,
            telegram_chat_id=telegram_chat_id
        )

        db.add(image)
        db.flush()

        # 更新相册的 updated_at
        album = db.query(Album).filter(Album.id == album_id).first()
        if album:
            album.updated_at = func.now()

        return image

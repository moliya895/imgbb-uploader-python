"""
相册服务

提供相册的业务逻辑处理
"""

from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from sqlalchemy import func

import sys
sys.path.append('..')
from app.models import Album, Image


class AlbumService:
    """相册服务类"""

    @staticmethod
    def get_albums(
        db: Session,
        search: Optional[str] = None,
        page: int = 1,
        page_size: int = 50
    ) -> tuple[List[Album], int]:
        """
        获取相册列表（支持搜索和分页）

        参数：
            db: 数据库会话
            search: 搜索关键词（可选）
            page: 页码（从 1 开始）
            page_size: 每页数量

        返回：
            (相册列表, 总数)
        """
        query = db.query(Album)

        # 应用搜索过滤
        if search:
            query = query.filter(Album.name.like(f"%{search}%"))

        # 获取总数
        total = query.count()

        # 应用分页
        offset = (page - 1) * page_size
        albums = query.order_by(Album.updated_at.desc()).limit(page_size).offset(offset).all()

        return albums, total

    @staticmethod
    def get_album_by_id(db: Session, album_id: int) -> Optional[Album]:
        """
        根据 ID 获取相册

        参数：
            db: 数据库会话
            album_id: 相册 ID

        返回：
            相册对象，如果不存在返回 None
        """
        return db.query(Album).filter(Album.id == album_id).first()

    @staticmethod
    def get_album_by_name(db: Session, name: str) -> Optional[Album]:
        """
        根据名称获取相册

        参数：
            db: 数据库会话
            name: 相册名称

        返回：
            相册对象，如果不存在返回 None
        """
        return db.query(Album).filter(Album.name == name).first()

    @staticmethod
    def create_album(db: Session, name: str) -> Album:
        """
        创建新相册

        参数：
            db: 数据库会话
            name: 相册名称

        返回：
            创建的相册对象

        异常：
            IntegrityError: 相册名称已存在
        """
        album = Album(name=name)
        db.add(album)
        db.flush()
        return album

    @staticmethod
    def get_or_create_album(db: Session, name: str) -> Album:
        """
        获取或创建相册

        参数：
            db: 数据库会话
            name: 相册名称

        返回：
            相册对象
        """
        album = AlbumService.get_album_by_name(db, name)
        if album:
            return album

        return AlbumService.create_album(db, name)

    @staticmethod
    def delete_album(db: Session, album_id: int) -> tuple[bool, int]:
        """
        删除相册（级联删除图片）

        参数：
            db: 数据库会话
            album_id: 相册 ID

        返回：
            (是否成功, 删除的图片数量)
        """
        album = AlbumService.get_album_by_id(db, album_id)
        if not album:
            return False, 0

        image_count = len(album.images)
        db.delete(album)
        db.flush()

        return True, image_count

    @staticmethod
    def get_album_details(db: Session, album_id: int) -> Optional[Dict[str, Any]]:
        """
        获取相册详情（包含图片列表）

        参数：
            db: 数据库会话
            album_id: 相册 ID

        返回：
            相册详情字典，如果不存在返回 None
        """
        album = AlbumService.get_album_by_id(db, album_id)
        if not album:
            return None

        return {
            'id': album.id,
            'name': album.name,
            'created_at': album.created_at,
            'updated_at': album.updated_at,
            'image_count': len(album.images),
            'images': [
                {
                    'id': img.id,
                    'album_id': img.album_id,
                    'file_name': img.file_name,
                    'url': img.url,
                    'display_url': img.display_url,
                    'delete_url': img.delete_url,
                    'size': img.size,
                    'uploaded_at': img.uploaded_at
                }
                for img in album.images
            ]
        }

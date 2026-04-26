"""
数据库模型定义

使用 SQLAlchemy ORM 定义数据库表结构。
"""

from sqlalchemy import Column, Integer, String, BigInteger, DateTime, Boolean, ForeignKey, Index
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

Base = declarative_base()


class Album(Base):
    """相册模型"""

    __tablename__ = 'albums'

    # 字段定义
    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(255), nullable=False, unique=True, index=True)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)

    # 关系定义
    images = relationship('Image', back_populates='album', cascade='all, delete-orphan')

    def __repr__(self):
        return f"<Album(id={self.id}, name='{self.name}', image_count={len(self.images)})>"

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'image_count': len(self.images)
        }


class Image(Base):
    """图片模型"""

    __tablename__ = 'images'

    # 字段定义
    id = Column(Integer, primary_key=True, autoincrement=True)
    album_id = Column(Integer, ForeignKey('albums.id', ondelete='CASCADE'), nullable=False, index=True)
    file_name = Column(String(255), nullable=False, index=True)
    file_path = Column(String(1000), nullable=False)
    url = Column(String(500), nullable=False)
    display_url = Column(String(500), nullable=False)
    delete_url = Column(String(500), nullable=False)
    size = Column(BigInteger, nullable=False)
    uploaded_at = Column(DateTime, server_default=func.now(), nullable=False)
    
    # 收藏字段
    is_favorite = Column(Boolean, default=False, nullable=False)
    favorited_at = Column(DateTime, nullable=True)
    
    # 上传后端字段
    upload_backend = Column(String(50), default='imgbb', nullable=False, index=True)
    telegram_file_id = Column(String(255), nullable=True)
    telegram_chat_id = Column(String(255), nullable=True)

    # 关系定义
    album = relationship('Album', back_populates='images')

    def __repr__(self):
        return f"<Image(id={self.id}, file_name='{self.file_name}', album_id={self.album_id})>"

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'album_id': self.album_id,
            'album_name': self.album.name if self.album else None,
            'file_name': self.file_name,
            'file_path': self.file_path,
            'url': self.url,
            'display_url': self.display_url,
            'delete_url': self.delete_url,
            'size': self.size,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'is_favorite': self.is_favorite,
            'favorited_at': self.favorited_at.isoformat() if self.favorited_at else None,
            'upload_backend': self.upload_backend,
            'telegram_file_id': self.telegram_file_id,
            'telegram_chat_id': self.telegram_chat_id
        }


# 创建额外的索引
# 复合索引：相册ID + 文件名
Index('idx_images_album_file', Image.album_id, Image.file_name)

# 文件路径的前缀索引（MySQL 兼容）
# 使用前 255 个字符创建唯一索引，避免超过 MySQL 索引键长度限制
Index('idx_images_file_path', Image.file_path, unique=True, mysql_length=255)

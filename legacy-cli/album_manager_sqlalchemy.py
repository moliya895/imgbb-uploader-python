"""
ImgBB 相册管理器 (SQLAlchemy 版本)

使用 SQLAlchemy ORM 提供数据库管理功能，支持 SQLite、MySQL、PostgreSQL 等多种数据库。
"""

import logging
import os
from typing import Optional, List, Dict, Any
from pathlib import Path
from datetime import datetime

from sqlalchemy import create_engine, func, or_
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.exc import IntegrityError

from models import Base, Album, Image


class AlbumManager:
    """相册管理器，使用 SQLAlchemy ORM 管理相册和图片"""
    
    def __init__(self, database_url: str = "sqlite:///imgbb_albums.db", echo: bool = False):
        """
        初始化相册管理器
        
        参数：
            database_url: 数据库连接 URL
                - SQLite: "sqlite:///imgbb_albums.db"
                - MySQL: "mysql+pymysql://user:password@localhost:3306/imgbb_albums"
                - PostgreSQL: "postgresql://user:password@localhost:5432/imgbb_albums"
            echo: 是否打印 SQL 语句（调试用）
        """
        self.database_url = database_url
        self.engine = create_engine(database_url, echo=echo, pool_pre_ping=True)
        self.SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        self.session: Optional[Session] = None
        self.logger = logging.getLogger(__name__)
        
        # 确保 SQLite 数据库目录存在
        if database_url.startswith('sqlite:///'):
            db_path = database_url.replace('sqlite:///', '')
            db_dir = Path(db_path).parent
            if db_dir != Path('.'):
                db_dir.mkdir(parents=True, exist_ok=True)
    
    @classmethod
    def from_env(cls, echo: bool = False) -> 'AlbumManager':
        """
        从环境变量创建 AlbumManager 实例
        
        环境变量：
            DATABASE_URL: 完整的数据库连接 URL（优先）
            或者：
            DB_TYPE: 数据库类型（sqlite, mysql, postgresql）
            DB_PATH: SQLite 数据库路径
            DB_HOST: 数据库主机
            DB_PORT: 数据库端口
            DB_NAME: 数据库名称
            DB_USER: 数据库用户名
            DB_PASSWORD: 数据库密码
        
        参数：
            echo: 是否打印 SQL 语句
        
        返回：
            AlbumManager 实例
        """
        # 优先使用 DATABASE_URL
        database_url = os.getenv('DATABASE_URL')
        
        if not database_url:
            # 根据 DB_TYPE 构建 URL
            db_type = os.getenv('DB_TYPE', 'sqlite').lower()
            
            if db_type == 'sqlite':
                db_path = os.getenv('DB_PATH', 'imgbb_albums.db')
                database_url = f"sqlite:///{db_path}"
            
            elif db_type == 'mysql':
                host = os.getenv('DB_HOST', 'localhost')
                port = os.getenv('DB_PORT', '3306')
                database = os.getenv('DB_NAME', 'imgbb_albums')
                user = os.getenv('DB_USER', 'root')
                password = os.getenv('DB_PASSWORD', '')
                database_url = f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}?charset=utf8mb4"
            
            elif db_type == 'postgresql':
                host = os.getenv('DB_HOST', 'localhost')
                port = os.getenv('DB_PORT', '5432')
                database = os.getenv('DB_NAME', 'imgbb_albums')
                user = os.getenv('DB_USER', 'postgres')
                password = os.getenv('DB_PASSWORD', '')
                database_url = f"postgresql://{user}:{password}@{host}:{port}/{database}"
            
            else:
                raise ValueError(f"不支持的数据库类型: {db_type}")
        
        return cls(database_url=database_url, echo=echo)
    
    def __enter__(self):
        """上下文管理器入口，创建数据库会话"""
        self.session = self.SessionLocal()
        self.logger.info(f"数据库会话已创建: {self.database_url}")
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        """上下文管理器退出，关闭数据库会话"""
        if self.session:
            if exc_type is not None:
                self.session.rollback()
                self.logger.warning("数据库会话已回滚")
            else:
                self.session.commit()
            self.session.close()
            self.logger.info("数据库会话已关闭")
        return False
    
    def initialize_database(self) -> None:
        """
        初始化数据库，创建所有表
        
        如果表已存在，则不会重复创建。
        """
        try:
            Base.metadata.create_all(bind=self.engine)
            self.logger.info("数据库表创建成功")
        except Exception as e:
            self.logger.error(f"数据库初始化失败: {e}")
            raise
    
    def create_album(self, name: str) -> int:
        """
        创建新相册
        
        参数：
            name: 相册名称
        
        返回：
            相册 ID
        
        异常：
            RuntimeError: 数据库会话未建立
            IntegrityError: 相册名称已存在
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        try:
            album = Album(name=name)
            self.session.add(album)
            self.session.flush()  # 获取 ID
            self.logger.info(f"相册创建成功: {name} (ID: {album.id})")
            return album.id
        except IntegrityError as e:
            self.session.rollback()
            self.logger.error(f"相册创建失败，名称已存在: {name}")
            raise IntegrityError(f"相册名称已存在: {name}", params=None, orig=e.orig)
    
    def get_or_create_album(self, name: str) -> int:
        """
        获取或创建相册
        
        如果相册已存在，返回现有相册的 ID；否则创建新相册并返回 ID。
        
        参数：
            name: 相册名称
        
        返回：
            相册 ID
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        # 查询相册是否存在
        album = self.session.query(Album).filter(Album.name == name).first()
        
        if album:
            self.logger.info(f"相册已存在: {name} (ID: {album.id})")
            return album.id
        
        # 创建新相册
        album = Album(name=name)
        self.session.add(album)
        self.session.flush()
        self.logger.info(f"相册创建成功: {name} (ID: {album.id})")
        return album.id
    
    def list_albums(self, search: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        列出所有相册，支持模糊搜索
        
        参数：
            search: 可选的搜索关键词，用于模糊匹配相册名称
        
        返回：
            相册列表
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        query = self.session.query(Album)
        
        if search:
            query = query.filter(Album.name.like(f"%{search}%"))
        
        albums = query.order_by(Album.name).all()
        
        result = [album.to_dict() for album in albums]
        self.logger.info(f"查询到 {len(result)} 个相册")
        return result
    
    def get_album_details(self, album_name: str) -> Optional[Dict[str, Any]]:
        """
        获取相册详细信息，包含该相册的所有图片
        
        参数：
            album_name: 相册名称
        
        返回：
            相册详细信息字典，如果相册不存在返回 None
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        album = self.session.query(Album).filter(Album.name == album_name).first()
        
        if not album:
            self.logger.warning(f"相册不存在: {album_name}")
            return None
        
        result = album.to_dict()
        result['images'] = [image.to_dict() for image in album.images]
        
        self.logger.info(f"查询相册详情成功: {album_name}, 包含 {len(result['images'])} 张图片")
        return result
    
    def add_image(
        self,
        album_name: str,
        file_name: str,
        file_path: str,
        url: str,
        display_url: str,
        delete_url: str,
        size: int
    ) -> bool:
        """
        添加图片记录到数据库
        
        如果相册不存在，会自动创建相册。
        
        参数：
            album_name: 相册名称
            file_name: 文件名
            file_path: 本地文件路径
            url: ImgBB 图片 URL
            display_url: ImgBB 展示页面 URL
            delete_url: ImgBB 删除 URL
            size: 文件大小（字节）
        
        返回：
            True 表示添加成功，False 表示失败
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        try:
            # 获取或创建相册
            album_id = self.get_or_create_album(album_name)
            
            # 创建图片记录
            image = Image(
                album_id=album_id,
                file_name=file_name,
                file_path=file_path,
                url=url,
                display_url=display_url,
                delete_url=delete_url,
                size=size
            )
            
            self.session.add(image)
            self.session.flush()
            
            # 更新相册的 updated_at
            album = self.session.query(Album).filter(Album.id == album_id).first()
            if album:
                album.updated_at = func.now()
            
            self.logger.info(f"图片记录添加成功: {file_name} -> {album_name}")
            return True
            
        except IntegrityError as e:
            self.session.rollback()
            self.logger.error(f"图片记录添加失败，文件路径已存在: {file_path}")
            return False
        except Exception as e:
            self.session.rollback()
            self.logger.error(f"图片记录添加失败: {e}")
            return False
    
    def list_images(
        self,
        album_name: Optional[str] = None,
        search: Optional[str] = None,
        start_date: Optional[str] = None,
        end_date: Optional[str] = None,
        page: int = 1,
        page_size: int = 50
    ) -> List[Dict[str, Any]]:
        """
        列出图片，支持多种过滤条件和分页
        
        参数：
            album_name: 可选的相册名称过滤
            search: 可选的文件名搜索关键词（模糊匹配）
            start_date: 可选的开始日期（格式：YYYY-MM-DD）
            end_date: 可选的结束日期（格式：YYYY-MM-DD）
            page: 页码，从 1 开始
            page_size: 每页记录数
        
        返回：
            图片列表
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        query = self.session.query(Image).join(Album)
        
        # 应用过滤条件
        if album_name:
            query = query.filter(Album.name == album_name)
        
        if search:
            query = query.filter(Image.file_name.like(f"%{search}%"))
        
        if start_date:
            query = query.filter(func.date(Image.uploaded_at) >= start_date)
        
        if end_date:
            query = query.filter(func.date(Image.uploaded_at) <= end_date)
        
        # 排序和分页
        # 按文件名排序，保持与本地文件顺序一致
        query = query.order_by(Image.file_name.asc())
        offset = (page - 1) * page_size
        images = query.limit(page_size).offset(offset).all()
        
        result = [image.to_dict() for image in images]
        self.logger.info(f"查询到 {len(result)} 张图片 (第 {page} 页)")
        return result
    
    def delete_image(self, image_id: int) -> bool:
        """
        删除单个图片记录
        
        参数：
            image_id: 图片 ID
        
        返回：
            True 表示删除成功，False 表示图片不存在
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        image = self.session.query(Image).filter(Image.id == image_id).first()
        
        if not image:
            self.logger.warning(f"图片不存在: ID {image_id}")
            return False
        
        album_id = image.album_id
        file_name = image.file_name
        
        self.session.delete(image)
        self.session.flush()
        
        # 更新相册的 updated_at
        album = self.session.query(Album).filter(Album.id == album_id).first()
        if album:
            album.updated_at = func.now()
        
        self.logger.info(f"图片记录删除成功: {file_name} (ID: {image_id})")
        return True
    
    def delete_album(self, album_name: str) -> bool:
        """
        删除相册及其所有图片记录
        
        参数：
            album_name: 相册名称
        
        返回：
            True 表示删除成功，False 表示相册不存在
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        album = self.session.query(Album).filter(Album.name == album_name).first()
        
        if not album:
            self.logger.warning(f"相册不存在: {album_name}")
            return False
        
        image_count = len(album.images)
        album_id = album.id
        
        self.session.delete(album)
        self.session.flush()
        
        self.logger.info(f"相册删除成功: {album_name} (ID: {album_id}, 包含 {image_count} 张图片)")
        return True
    
    def clean_empty_albums(self) -> int:
        """
        清理空相册（没有图片的相册）
        
        返回：
            清理的相册数量
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        # 查询所有空相册
        empty_albums = self.session.query(Album).filter(~Album.images.any()).all()
        
        if not empty_albums:
            self.logger.info("没有找到空相册")
            return 0
        
        count = len(empty_albums)
        names = [album.name for album in empty_albums]
        
        for album in empty_albums:
            self.session.delete(album)
        
        self.session.flush()
        
        self.logger.info(f"清理了 {count} 个空相册: {', '.join(names)}")
        return count
    
    def get_statistics(self) -> Dict[str, Any]:
        """
        获取数据库统计信息
        
        返回：
            包含统计信息的字典
        """
        if not self.session:
            raise RuntimeError("数据库会话未建立，请使用上下文管理器")
        
        # 获取相册总数
        total_albums = self.session.query(func.count(Album.id)).scalar()
        
        # 获取图片总数
        total_images = self.session.query(func.count(Image.id)).scalar()
        
        # 获取空相册数量
        empty_albums = self.session.query(func.count(Album.id)).filter(~Album.images.any()).scalar()
        
        # 获取所有图片的总大小
        total_size = self.session.query(func.sum(Image.size)).scalar() or 0
        
        # 获取数据库文件大小（仅 SQLite）
        db_file_size = 0
        if self.database_url.startswith('sqlite:///'):
            try:
                db_path = Path(self.database_url.replace('sqlite:///', ''))
                if db_path.exists():
                    db_file_size = db_path.stat().st_size
            except Exception as e:
                self.logger.warning(f"无法获取数据库文件大小: {e}")
        
        # 获取图片数量最多的相册
        largest_album = None
        result = self.session.query(
            Album.name,
            func.count(Image.id).label('image_count')
        ).join(Image).group_by(Album.id).order_by(func.count(Image.id).desc()).first()
        
        if result and result.image_count > 0:
            largest_album = {
                'name': result.name,
                'image_count': result.image_count
            }
        
        # 获取最近上传的图片
        latest_upload = None
        latest_image = self.session.query(Image).join(Album).order_by(Image.uploaded_at.desc()).first()
        
        if latest_image:
            latest_upload = {
                'file_name': latest_image.file_name,
                'album_name': latest_image.album.name,
                'uploaded_at': latest_image.uploaded_at.isoformat()
            }
        
        statistics = {
            'total_albums': total_albums,
            'total_images': total_images,
            'empty_albums': empty_albums,
            'total_size': total_size,
            'db_file_size': db_file_size,
            'largest_album': largest_album,
            'latest_upload': latest_upload
        }
        
        self.logger.info(f"统计信息获取成功: {total_albums} 个相册, {total_images} 张图片")
        return statistics

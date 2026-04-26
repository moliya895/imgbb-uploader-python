"""
数据库配置模块

提供数据库连接和会话管理功能
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from typing import Generator


# 从环境变量获取数据库 URL，默认使用 SQLite
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///imgbb_albums.db"
)

# 创建数据库引擎
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # 自动检测连接是否有效
    echo=False  # 生产环境不打印 SQL
)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    获取数据库会话的依赖注入函数
    
    用法：
        @app.get("/items")
        def read_items(db: Session = Depends(get_db)):
            ...
    
    Yields:
        数据库会话对象
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """
    初始化数据库，创建所有表
    
    注意：需要先导入所有模型，确保 Base.metadata 包含所有表定义
    """
    from app.models import Base
    Base.metadata.create_all(bind=engine)

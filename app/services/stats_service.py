"""
统计服务

提供系统统计信息的业务逻辑处理
"""

from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta

import sys
sys.path.append('..')
from app.models import Album, Image


class StatsService:
    """统计服务类"""

    @staticmethod
    def get_statistics(db: Session) -> Dict[str, Any]:
        """
        获取系统统计信息

        参数：
            db: 数据库会话

        返回：
            统计信息字典
        """
        # 获取相册总数
        total_albums = db.query(func.count(Album.id)).scalar() or 0

        # 获取图片总数
        total_images = db.query(func.count(Image.id)).scalar() or 0

        # 获取图片总大小
        total_size = db.query(func.sum(Image.size)).scalar() or 0

        # 获取最近 7 天上传的图片数量
        seven_days_ago = datetime.now() - timedelta(days=7)
        recent_uploads = db.query(func.count(Image.id)).filter(
            Image.uploaded_at >= seven_days_ago
        ).scalar() or 0

        return {
            'total_albums': total_albums,
            'total_images': total_images,
            'total_size': int(total_size),
            'recent_uploads': recent_uploads
        }

"""
统计路由

提供系统统计信息的 API 端点
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import sys
sys.path.append('../..')
from app.database import get_db
from app.services.stats_service import StatsService


router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=dict)
async def get_stats(db: Session = Depends(get_db)):
    """
    获取系统统计信息

    包括：
    - 相册总数
    - 图片总数
    - 图片总大小
    - 最近上传数量（7天内）
    """
    stats = StatsService.get_statistics(db)

    return {
        "success": True,
        "data": stats
    }

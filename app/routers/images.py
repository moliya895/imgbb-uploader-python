"""
图片路由

提供图片管理的 API 端点
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional

import sys
sys.path.append('../..')
from app.database import get_db
from app.services.image_service import ImageService


router = APIRouter(prefix="/api/images", tags=["images"])


@router.get("", response_model=dict)
async def get_images(
    album_id: Optional[int] = Query(None, description="相册 ID"),
    search: Optional[str] = Query(None, description="搜索关键词"),
    start_date: Optional[str] = Query(None, description="开始日期（YYYY-MM-DD）"),
    end_date: Optional[str] = Query(None, description="结束日期（YYYY-MM-DD）"),
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(50, ge=1, le=1000, description="每页数量"),
    db: Session = Depends(get_db)
):
    """
    获取图片列表

    支持按相册筛选、搜索、日期范围过滤和分页
    """
    images, total = ImageService.get_images(
        db, album_id, search, start_date, end_date, page, page_size
    )

    return {
        "success": True,
        "data": [
            {
                "id": img.id,
                "album_id": img.album_id,
                "album_name": img.album.name if img.album else None,
                "file_name": img.file_name,
                "url": img.url,
                "display_url": img.display_url,
                "delete_url": img.delete_url,
                "size": img.size,
                "uploaded_at": img.uploaded_at.isoformat()
            }
            for img in images
        ],
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.delete("/{image_id}", response_model=dict)
async def delete_image(
    image_id: int,
    db: Session = Depends(get_db)
):
    """
    删除图片记录

    注意：仅删除数据库记录，不会删除 ImgBB 上的图片
    """
    success, delete_url = ImageService.delete_image(db, image_id)

    if not success:
        raise HTTPException(status_code=404, detail="图片不存在")

    db.commit()

    return {
        "success": True,
        "message": "图片删除成功",
        "delete_url": delete_url
    }

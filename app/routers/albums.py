"""
相册路由

提供相册管理的 API 端点
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import Optional

import sys
sys.path.append('../..')
from app.database import get_db
from app.schemas import AlbumCreate, AlbumResponse, AlbumDetail, SuccessResponse
from app.services.album_service import AlbumService


router = APIRouter(prefix="/api/albums", tags=["albums"])


@router.get("", response_model=dict)
async def get_albums(
    search: Optional[str] = Query(None, description="搜索关键词"),
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(50, ge=1, le=100, description="每页数量"),
    db: Session = Depends(get_db)
):
    """
    获取相册列表

    支持搜索和分页功能
    """
    albums, total = AlbumService.get_albums(db, search, page, page_size)

    return {
        "success": True,
        "data": [
            {
                "id": album.id,
                "name": album.name,
                "created_at": album.created_at.isoformat(),
                "updated_at": album.updated_at.isoformat(),
                "image_count": len(album.images)
            }
            for album in albums
        ],
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.get("/{album_id}", response_model=dict)
async def get_album(
    album_id: int,
    db: Session = Depends(get_db)
):
    """
    获取相册详情（包含图片列表）
    """
    album_details = AlbumService.get_album_details(db, album_id)

    if not album_details:
        raise HTTPException(status_code=404, detail="相册不存在")

    # 格式化日期时间
    album_details['created_at'] = album_details['created_at'].isoformat()
    album_details['updated_at'] = album_details['updated_at'].isoformat()

    for img in album_details['images']:
        img['uploaded_at'] = img['uploaded_at'].isoformat()

    return {
        "success": True,
        "data": album_details
    }


@router.post("", response_model=dict, status_code=201)
async def create_album(
    album: AlbumCreate,
    db: Session = Depends(get_db)
):
    """
    创建新相册
    """
    try:
        new_album = AlbumService.create_album(db, album.name)
        db.commit()

        return {
            "success": True,
            "data": {
                "id": new_album.id,
                "name": new_album.name,
                "created_at": new_album.created_at.isoformat(),
                "updated_at": new_album.updated_at.isoformat(),
                "image_count": 0
            }
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="相册名称已存在")


@router.delete("/{album_id}", response_model=dict)
async def delete_album(
    album_id: int,
    db: Session = Depends(get_db)
):
    """
    删除相册（级联删除图片记录）
    """
    success, image_count = AlbumService.delete_album(db, album_id)

    if not success:
        raise HTTPException(status_code=404, detail="相册不存在")

    db.commit()

    return {
        "success": True,
        "message": "相册删除成功",
        "deleted_images": image_count
    }

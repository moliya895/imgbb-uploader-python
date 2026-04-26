"""
收藏相关 API 路由

提供图片收藏功能的 API 端点
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

import sys
sys.path.append('../..')
from app.database import get_db
from app.services.favorite_service import FavoriteService


router = APIRouter(prefix="/api/images", tags=["favorites"])


@router.post("/{image_id}/favorite", response_model=dict)
async def add_favorite(
    image_id: int,
    db: Session = Depends(get_db)
):
    """
    添加收藏
    
    将指定图片添加到收藏列表
    
    参数：
        image_id: 图片 ID
        
    返回：
        操作结果
    """
    success = FavoriteService.add_favorite(db, image_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="图片不存在")
    
    return {
        "success": True,
        "message": "收藏成功"
    }


@router.delete("/{image_id}/favorite", response_model=dict)
async def remove_favorite(
    image_id: int,
    db: Session = Depends(get_db)
):
    """
    移除收藏
    
    将指定图片从收藏列表中移除
    
    参数：
        image_id: 图片 ID
        
    返回：
        操作结果
    """
    success = FavoriteService.remove_favorite(db, image_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="图片不存在")
    
    return {
        "success": True,
        "message": "取消收藏成功"
    }


@router.get("/favorites", response_model=dict)
async def get_favorites(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(50, ge=1, le=1000, description="每页数量"),
    db: Session = Depends(get_db)
):
    """
    获取所有收藏的图片
    
    返回用户收藏的所有图片列表，支持分页
    
    参数：
        page: 页码（从 1 开始）
        page_size: 每页数量
        
    返回：
        收藏的图片列表和分页信息
    """
    images, total = FavoriteService.get_favorites(db, page, page_size)
    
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
                "uploaded_at": img.uploaded_at.isoformat(),
                "is_favorite": img.is_favorite,
                "favorited_at": img.favorited_at.isoformat() if img.favorited_at else None
            }
            for img in images
        ],
        "total": total,
        "page": page,
        "page_size": page_size
    }

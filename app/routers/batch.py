"""
批量操作 API 路由
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from app.database import get_db
from app.services.batch_service import BatchService


router = APIRouter(prefix="/api/images/batch", tags=["batch"])


class BatchDeleteRequest(BaseModel):
    """批量删除请求模型"""
    image_ids: List[int]


class BatchCopyRequest(BaseModel):
    """批量复制请求模型"""
    image_ids: List[int]
    target_album_id: int


class BatchMoveRequest(BaseModel):
    """批量移动请求模型"""
    image_ids: List[int]
    target_album_id: int


@router.post("/delete", response_model=dict)
def batch_delete(request: BatchDeleteRequest, db: Session = Depends(get_db)):
    """
    批量删除图片
    
    参数：
        request: 批量删除请求，包含图片 ID 列表
        db: 数据库会话
        
    返回：
        操作结果 {success: [], failed: [], total: int}
        
    异常：
        400: 请求参数错误（如超过数量限制）
        500: 服务器内部错误
    """
    try:
        result = BatchService.batch_delete(db, request.image_ids)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"批量删除失败: {str(e)}")


@router.post("/copy", response_model=dict)
def batch_copy(request: BatchCopyRequest, db: Session = Depends(get_db)):
    """
    批量复制图片到目标相册
    
    参数：
        request: 批量复制请求，包含图片 ID 列表和目标相册 ID
        db: 数据库会话
        
    返回：
        操作结果 {success: [], failed: [], total: int}
        
    异常：
        400: 请求参数错误（如超过数量限制或目标相册不存在）
        500: 服务器内部错误
    """
    try:
        result = BatchService.batch_copy(db, request.image_ids, request.target_album_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"批量复制失败: {str(e)}")


@router.post("/move", response_model=dict)
def batch_move(request: BatchMoveRequest, db: Session = Depends(get_db)):
    """
    批量移动图片到目标相册
    
    参数：
        request: 批量移动请求，包含图片 ID 列表和目标相册 ID
        db: 数据库会话
        
    返回：
        操作结果 {success: [], failed: [], total: int}
        
    异常：
        400: 请求参数错误（如超过数量限制或目标相册不存在）
        500: 服务器内部错误
    """
    try:
        result = BatchService.batch_move(db, request.image_ids, request.target_album_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"批量移动失败: {str(e)}")

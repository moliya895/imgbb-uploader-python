"""
上传路由

提供图片上传的 API 端点
"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List
import tempfile
import os
from pathlib import Path

import sys
sys.path.append('../..')
from app.database import get_db
from app.utils.imgbb_client import get_imgbb_client
from app.services.upload_service import UploadService


router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("", response_model=dict)
async def upload_image(
    file: UploadFile = File(..., description="图片文件"),
    album_name: str = Form(..., description="目标相册名称"),
    expiration: int = Form(None, description="过期时间（秒）"),
    skip_duplicates: bool = Form(True, description="是否跳过重复图片"),
    db: Session = Depends(get_db)
):
    """
    上传单张图片到 ImgBB

    如果目标相册不存在，会自动创建
    """
    # 创建临时文件
    with tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix) as tmp_file:
        # 写入上传的文件内容
        content = await file.read()
        tmp_file.write(content)
        tmp_file_path = tmp_file.name

    try:
        # 获取 ImgBB 客户端
        client = get_imgbb_client()

        # 上传图片
        result = await UploadService.upload_single_image(
            db, client, tmp_file_path, album_name, expiration,
            original_filename=file.filename,
            skip_duplicates=skip_duplicates
        )

        if not result.get('success'):
            error = result.get('error', {})
            raise HTTPException(
                status_code=400,
                detail=error.get('message', '上传失败')
            )

        return result

    finally:
        # 删除临时文件
        if os.path.exists(tmp_file_path):
            os.unlink(tmp_file_path)


@router.post("/batch", response_model=dict)
async def upload_batch_images(
    files: List[UploadFile] = File(..., description="图片文件列表（最多 10 个）"),
    album_name: str = Form(..., description="目标相册名称"),
    skip_duplicates: bool = Form(True, description="是否跳过重复图片"),
    db: Session = Depends(get_db)
):
    """
    批量上传图片到 ImgBB

    最多同时上传 10 个文件
    """
    if len(files) > 10:
        raise HTTPException(status_code=400, detail="最多同时上传 10 个文件")

    # 创建临时文件列表
    tmp_file_paths = []
    original_filenames = []

    try:
        # 保存所有上传的文件到临时目录
        for file in files:
            with tempfile.NamedTemporaryFile(
                delete=False,
                suffix=Path(file.filename).suffix
            ) as tmp_file:
                content = await file.read()
                tmp_file.write(content)
                tmp_file_paths.append(tmp_file.name)
                original_filenames.append(file.filename)

        # 获取 ImgBB 客户端
        client = get_imgbb_client()

        # 批量上传
        result = await UploadService.upload_batch_images(
            db, client, tmp_file_paths, album_name,
            original_filenames=original_filenames,
            skip_duplicates=skip_duplicates
        )

        return result

    finally:
        # 删除所有临时文件
        for tmp_path in tmp_file_paths:
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)

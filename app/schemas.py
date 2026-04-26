"""
Pydantic 模型定义

用于 API 请求验证和响应序列化
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


# ==================== 相册模型 ====================

class AlbumCreate(BaseModel):
    """创建相册请求模型"""
    name: str = Field(..., min_length=1, max_length=255, description="相册名称")


class AlbumResponse(BaseModel):
    """相册响应模型"""
    id: int
    name: str
    created_at: datetime
    updated_at: datetime
    image_count: int

    class Config:
        from_attributes = True


class AlbumDetail(AlbumResponse):
    """相册详情响应模型（包含图片列表）"""
    images: List['ImageResponse'] = []


# ==================== 图片模型 ====================

class ImageResponse(BaseModel):
    """图片响应模型"""
    id: int
    album_id: int
    album_name: Optional[str] = None
    file_name: str
    url: str
    display_url: str
    delete_url: str
    size: int
    uploaded_at: datetime

    class Config:
        from_attributes = True


class ImageUpload(BaseModel):
    """图片上传请求模型"""
    album_name: str = Field(..., min_length=1, max_length=255, description="目标相册名称")
    expiration: Optional[int] = Field(None, ge=60, le=31536000, description="过期时间（秒）")


# ==================== 统计信息模型 ====================

class StatsResponse(BaseModel):
    """统计信息响应模型"""
    total_albums: int = Field(..., description="相册总数")
    total_images: int = Field(..., description="图片总数")
    total_size: int = Field(..., description="图片总大小（字节）")
    recent_uploads: int = Field(..., description="最近上传数量（7天内）")


# ==================== 健康检查模型 ====================

class HealthResponse(BaseModel):
    """健康检查响应模型"""
    status: str = Field(..., description="服务状态")
    version: str = Field(..., description="版本号")
    uptime: int = Field(..., description="运行时间（秒）")
    database: str = Field(..., description="数据库连接状态")


# ==================== 错误响应模型 ====================

class ErrorDetail(BaseModel):
    """错误详情模型"""
    code: str = Field(..., description="错误代码")
    message: str = Field(..., description="错误信息")
    details: Optional[dict] = Field(None, description="详细信息")


class ErrorResponse(BaseModel):
    """错误响应模型"""
    success: bool = False
    error: ErrorDetail


# ==================== 通用响应模型 ====================

class SuccessResponse(BaseModel):
    """成功响应模型"""
    success: bool = True
    message: str
    data: Optional[dict] = None


class PaginatedResponse(BaseModel):
    """分页响应模型"""
    success: bool = True
    data: List[dict]
    total: int
    page: int
    page_size: int


# ==================== 批量上传模型 ====================

class UploadResult(BaseModel):
    """单个文件上传结果"""
    file_name: str
    success: bool
    data: Optional[ImageResponse] = None
    error: Optional[str] = None


class BatchUploadResponse(BaseModel):
    """批量上传响应模型"""
    success: bool = True
    data: dict = Field(..., description="上传统计和结果")


# 更新前向引用
AlbumDetail.model_rebuild()

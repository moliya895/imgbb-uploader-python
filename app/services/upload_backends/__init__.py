"""
上传后端模块

提供多种图片上传后端的实现
"""

from .base_backend import BaseUploadBackend
from .imgbb_backend import ImgBBBackend
from .telegram_backend import TelegramBackend

__all__ = [
    'BaseUploadBackend',
    'ImgBBBackend',
    'TelegramBackend'
]

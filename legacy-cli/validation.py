"""
图片格式和参数验证工具
"""

import os
from typing import Tuple, Optional


# 支持的图片格式
SUPPORTED_FORMATS = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.tiff', '.tif'}

# 文件大小限制（32MB）
MAX_FILE_SIZE = 32 * 1024 * 1024  # 33554432 bytes

# 过期时间范围
MIN_EXPIRATION = 60  # 60秒（1分钟）
MAX_EXPIRATION = 15552000  # 15552000秒（180天）


def validate_image_format(file_path: str) -> Tuple[bool, Optional[str]]:
    """
    验证图片格式
    
    参数：
        file_path: 文件路径
    
    返回：
        (是否有效, 错误信息)
    """
    # 检查文件是否存在
    if not os.path.exists(file_path):
        return False, f"文件不存在: {file_path}"
    
    # 检查是否是文件
    if not os.path.isfile(file_path):
        return False, f"不是文件: {file_path}"
    
    # 检查文件扩展名
    ext = os.path.splitext(file_path)[1].lower()
    if ext not in SUPPORTED_FORMATS:
        return False, f"不支持的图片格式: {ext}。支持的格式: {', '.join(sorted(SUPPORTED_FORMATS))}"
    
    return True, None


def validate_file_size(file_path: str) -> Tuple[bool, Optional[str]]:
    """
    验证文件大小
    
    参数：
        file_path: 文件路径
    
    返回：
        (是否有效, 错误信息)
    """
    try:
        file_size = os.path.getsize(file_path)
        if file_size > MAX_FILE_SIZE:
            size_mb = file_size / (1024 * 1024)
            return False, f"文件大小超过限制: {size_mb:.2f}MB（最大 32MB）"
        
        if file_size == 0:
            return False, "文件为空"
        
        return True, None
    except Exception as e:
        return False, f"无法读取文件大小: {str(e)}"


def validate_expiration(expiration: Optional[int]) -> Tuple[bool, Optional[str]]:
    """
    验证过期时间
    
    参数：
        expiration: 过期时间（秒）
    
    返回：
        (是否有效, 错误信息)
    """
    if expiration is None:
        return True, None
    
    if not isinstance(expiration, int):
        return False, "过期时间必须是整数"
    
    if expiration < MIN_EXPIRATION or expiration > MAX_EXPIRATION:
        return False, f"过期时间必须在 {MIN_EXPIRATION} 到 {MAX_EXPIRATION} 秒之间"
    
    return True, None


def validate_base64(base64_data: str) -> Tuple[bool, Optional[str]]:
    """
    验证 base64 数据
    
    参数：
        base64_data: base64 字符串
    
    返回：
        (是否有效, 错误信息)
    """
    if not base64_data:
        return False, "base64 数据不能为空"
    
    if not isinstance(base64_data, str):
        return False, "base64 数据必须是字符串"
    
    # 简单检查 base64 格式
    import re
    if not re.match(r'^[A-Za-z0-9+/]*={0,2}$', base64_data):
        return False, "无效的 base64 格式"
    
    return True, None


def validate_url(url: str) -> Tuple[bool, Optional[str]]:
    """
    验证 URL
    
    参数：
        url: 图片 URL
    
    返回：
        (是否有效, 错误信息)
    """
    if not url:
        return False, "URL 不能为空"
    
    if not isinstance(url, str):
        return False, "URL 必须是字符串"
    
    # 检查 URL 格式
    if not url.startswith(('http://', 'https://')):
        return False, "URL 必须以 http:// 或 https:// 开头"
    
    return True, None


def validate_api_key(api_key: str) -> Tuple[bool, Optional[str]]:
    """
    验证 API Key
    
    参数：
        api_key: API 密钥
    
    返回：
        (是否有效, 错误信息)
    """
    if not api_key:
        return False, "API Key 不能为空"
    
    if not isinstance(api_key, str):
        return False, "API Key 必须是字符串"
    
    if len(api_key) < 10:
        return False, "API Key 格式无效（长度太短）"
    
    return True, None

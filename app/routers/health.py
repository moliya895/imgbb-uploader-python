"""
健康检查路由

提供服务健康状态检查的 API 端点
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
import time
import os

import sys
sys.path.append('../..')
from app.database import get_db


router = APIRouter(tags=["health"])

# 记录应用启动时间
START_TIME = time.time()


@router.get("/health", response_model=dict)
async def health_check(db: Session = Depends(get_db)):
    """
    健康检查

    检查服务运行状态和数据库连接
    """
    # 检查数据库连接
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"disconnected: {str(e)}"

    # 计算运行时间
    uptime = int(time.time() - START_TIME)

    # 如果数据库连接失败，返回 503
    if db_status != "connected":
        return {
            "status": "unhealthy",
            "version": "1.0.0",
            "uptime": uptime,
            "database": db_status
        }

    return {
        "status": "healthy",
        "version": "1.0.0",
        "uptime": uptime,
        "database": db_status
    }


@router.get("/api/config/check", response_model=dict)
async def check_config():
    """
    检查配置

    返回当前服务器使用的配置信息（脱敏）
    """
    # 获取 API Key
    api_key = os.getenv("IMGBB_API_KEY", "")
    
    # 脱敏处理：只显示前 10 个字符和后 4 个字符
    if api_key:
        if len(api_key) > 14:
            masked_key = f"{api_key[:10]}...{api_key[-4:]}"
        else:
            masked_key = f"{api_key[:4]}...{api_key[-2:]}"
    else:
        masked_key = "未配置"
    
    # 获取数据库配置
    db_type = os.getenv("DB_TYPE", "sqlite")
    db_host = os.getenv("DB_HOST", "localhost")
    db_name = os.getenv("DB_NAME", "imgbb_albums")
    
    # 获取 CORS 配置
    cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:8000")
    
    return {
        "success": True,
        "data": {
            "imgbb_api_key": masked_key,
            "imgbb_api_key_length": len(api_key) if api_key else 0,
            "database": {
                "type": db_type,
                "host": db_host,
                "name": db_name
            },
            "cors_origins": cors_origins.split(","),
            "server_time": time.time(),
            "uptime": int(time.time() - START_TIME)
        }
    }

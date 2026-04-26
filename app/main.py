"""
FastAPI ImgBB Gallery Web 应用主入口

提供动态 Web API 服务
"""

import logging
import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from dotenv import load_dotenv

import sys
sys.path.append('..')

# 加载环境变量
load_dotenv()

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/app.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时执行
    logger.info("FastAPI 应用启动")

    # 初始化数据库
    try:
        from app.database import init_db
        init_db()
        logger.info("数据库初始化成功")
    except Exception as e:
        logger.error(f"数据库初始化失败: {e}")

    yield

    # 关闭时执行
    logger.info("FastAPI 应用关闭")


# 创建 FastAPI 应用
app = FastAPI(
    title="ImgBB Gallery API",
    description="ImgBB 图片相册管理系统 API",
    version="1.0.0",
    lifespan=lifespan
)


# 配置 CORS 中间件
origins = os.getenv("CORS_ORIGINS", "http://localhost:8000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 全局异常处理器
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """全局异常处理"""
    logger.error(f"未处理的异常: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "服务器内部错误"
            }
        }
    )


# 注册路由
from app.routers import albums, images, upload, stats, health, favorites, batch, settings, config

app.include_router(albums.router)
app.include_router(images.router)
app.include_router(upload.router)
app.include_router(stats.router)
app.include_router(health.router)
app.include_router(favorites.router)
app.include_router(batch.router)
app.include_router(settings.router)
app.include_router(config.router)


# 挂载静态文件目录
app.mount("/static", StaticFiles(directory="static"), name="static")


# 根路径
@app.get("/")
async def root():
    """根路径，返回 API 信息"""
    return {
        "name": "ImgBB Gallery API",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

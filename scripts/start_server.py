#!/usr/bin/env python3
"""
FastAPI 应用启动脚本

快速启动开发服务器
"""

import sys
import os

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    import uvicorn
    
    print("=" * 50)
    print("启动 FastAPI ImgBB Gallery 服务器")
    print("=" * 50)
    print("\n访问地址:")
    print("  - 主页: http://localhost:8000/static/index.html")
    print("  - API 文档: http://localhost:8000/docs")
    print("  - ReDoc: http://localhost:8000/redoc")
    print("\n按 Ctrl+C 停止服务器\n")
    print("=" * 50)
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )

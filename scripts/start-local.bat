@echo off
chcp 65001 >nul
echo ========================================
echo   ImgBB Gallery - 本地启动脚本
echo ========================================
echo.

REM 检查 Python 是否安装
python --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Python，请先安装 Python 3.8+
    pause
    exit /b 1
)

echo [1/5] 检查 Python 版本...
python --version

REM 检查虚拟环境
if not exist "venv" (
    echo.
    echo [2/5] 创建虚拟环境...
    python -m venv venv
    if errorlevel 1 (
        echo [错误] 创建虚拟环境失败
        pause
        exit /b 1
    )
    echo [成功] 虚拟环境创建完成
) else (
    echo.
    echo [2/5] 虚拟环境已存在
)

REM 激活虚拟环境
echo.
echo [3/5] 激活虚拟环境...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo [错误] 激活虚拟环境失败
    pause
    exit /b 1
)

REM 安装依赖
echo.
echo [4/5] 安装/更新依赖...
pip install -r requirements.txt
if errorlevel 1 (
    echo [错误] 安装依赖失败
    pause
    exit /b 1
)

REM 检查 .env 文件
if not exist ".env" (
    echo.
    echo [警告] .env 文件不存在，从 .env.example 复制...
    if exist ".env.example" (
        copy .env.example .env
    ) else (
        echo [错误] .env.example 也不存在，请手动创建 .env 文件
        pause
        exit /b 1
    )
)

REM 创建日志目录
if not exist "logs" mkdir logs

REM 启动应用
echo.
echo [5/5] 启动 FastAPI 应用...
echo.
echo ========================================
echo   应用正在启动...
echo   访问地址:
echo   - 相册页面: http://localhost:8000/static/gallery.html
echo   - 上传页面: http://localhost:8000/static/upload-folder.html
echo   - API 文档: http://localhost:8000/docs
echo ========================================
echo.
echo 按 Ctrl+C 停止服务
echo.

uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

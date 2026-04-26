@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB 上传工具 - 代理模式启动
echo ========================================
echo.

REM 检查 .env 文件
if not exist .env (
    echo ❌ 错误：.env 文件不存在
    echo 请先运行 setup-proxy.bat 配置代理
    pause
    exit /b 1
)

REM 读取代理配置
for /f "tokens=1,2 delims==" %%a in ('findstr /r "^HTTP_PROXY=" .env') do set HTTP_PROXY=%%b
for /f "tokens=1,2 delims==" %%a in ('findstr /r "^HTTPS_PROXY=" .env') do set HTTPS_PROXY=%%b

echo 当前配置：
echo   HTTP_PROXY: %HTTP_PROXY%
echo   HTTPS_PROXY: %HTTPS_PROXY%
echo.

if "%HTTP_PROXY%"=="" (
    echo ⚠️  警告：未配置代理
    echo 如果 ImgBB 封禁了你的 IP，上传将会失败
    echo.
    set /p CONTINUE="是否继续？(y/n): "
    if /i not "%CONTINUE%"=="y" (
        echo 请先运行 setup-proxy.bat 配置代理
        pause
        exit /b 1
    )
)

echo ========================================
echo 启动应用...
echo ========================================
echo.

REM 检查 Python
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 错误：未安装 Python
    echo 请先安装 Python 3.8 或更高版本
    pause
    exit /b 1
)

REM 检查虚拟环境
if not exist venv (
    echo 创建虚拟环境...
    python -m venv venv
)

REM 激活虚拟环境
echo 激活虚拟环境...
call venv\Scripts\activate.bat

REM 安装依赖
echo 检查依赖...
pip install -q -r requirements.txt

REM 设置环境变量（确保代理生效）
set HTTP_PROXY=%HTTP_PROXY%
set HTTPS_PROXY=%HTTPS_PROXY%
set http_proxy=%HTTP_PROXY%
set https_proxy=%HTTPS_PROXY%

echo.
echo ========================================
echo ✅ 应用启动成功！
echo ========================================
echo.
echo 访问地址：
echo   - 相册页面: http://localhost:8000/static/gallery.html
echo   - 上传页面: http://localhost:8000/static/upload-folder.html
echo   - 系统设置: http://localhost:8000/static/settings.html
echo   - API 文档: http://localhost:8000/docs
echo.
echo 代理状态：
echo   - HTTP:  %HTTP_PROXY%
echo   - HTTPS: %HTTPS_PROXY%
echo.
echo 按 Ctrl+C 停止服务
echo ========================================
echo.

REM 启动应用
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB Gallery - 增强版启动
echo ========================================
echo.
echo 功能特性：
echo   ✅ 图片指纹清除（自动改变哈希值）
echo   ✅ 随机延迟（1-3秒，避免机器人检测）
echo   ✅ 浏览器伪装（模拟真实浏览器）
echo   ✅ 代理支持（绕过 IP 封禁）
echo.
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

REM 安装/更新依赖
echo.
echo 检查依赖...
pip install -q Pillow>=10.0.0
pip install -q -r requirements.txt

REM 检查 .env 文件
if not exist .env (
    echo.
    echo ⚠️  警告：.env 文件不存在
    echo 正在从 .env.example 创建...
    copy .env.example .env >nul
    echo.
    echo ⚠️  请编辑 .env 文件，配置以下内容：
    echo   1. IMGBB_API_KEY（必需）
    echo   2. HTTP_PROXY 和 HTTPS_PROXY（推荐）
    echo.
    echo 或访问 http://localhost:8000/static/settings.html 配置
    echo.
    pause
)

REM 读取代理配置
for /f "tokens=1,2 delims==" %%a in ('findstr /r "^HTTP_PROXY=" .env 2^>nul') do set HTTP_PROXY=%%b
for /f "tokens=1,2 delims==" %%a in ('findstr /r "^HTTPS_PROXY=" .env 2^>nul') do set HTTPS_PROXY=%%b

echo.
echo ========================================
echo 当前配置
echo ========================================
if defined HTTP_PROXY (
    echo 代理状态: ✅ 已配置
    echo   HTTP:  %HTTP_PROXY%
    echo   HTTPS: %HTTPS_PROXY%
) else (
    echo 代理状态: ⚠️  未配置
    echo   如果 ImgBB 封禁了你的 IP，请配置代理
    echo   运行 setup-proxy.bat 或访问设置页面
)
echo.

REM 设置环境变量
if defined HTTP_PROXY (
    set http_proxy=%HTTP_PROXY%
    set https_proxy=%HTTPS_PROXY%
)

echo ========================================
echo 启动应用
echo ========================================
echo.
echo 访问地址：
echo   - 相册页面: http://localhost:8000/static/gallery.html
echo   - 上传页面: http://localhost:8000/static/upload-folder.html
echo   - 系统设置: http://localhost:8000/static/settings.html
echo   - API 文档: http://localhost:8000/docs
echo.
echo 增强功能：
echo   ✅ 自动清除图片指纹
echo   ✅ 自动添加随机延迟
echo   ✅ 浏览器伪装
if defined HTTP_PROXY (
    echo   ✅ 代理已启用
) else (
    echo   ⚠️  代理未配置
)
echo.
echo 按 Ctrl+C 停止服务
echo ========================================
echo.

REM 启动应用
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

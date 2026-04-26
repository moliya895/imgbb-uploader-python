@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB Gallery - 快速设置向导
echo ========================================
echo.

echo 【步骤 1/4】检查 Python 环境
echo ----------------------------------------
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未安装 Python
    echo.
    echo 请先安装 Python 3.8 或更高版本
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
) else (
    python --version
    echo ✅ Python 已安装
)
echo.

echo 【步骤 2/4】安装依赖
echo ----------------------------------------
if not exist venv (
    echo 创建虚拟环境...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo 安装依赖包...
pip install -q --upgrade pip
pip install -q Pillow>=10.0.0
pip install -q -r requirements.txt
echo ✅ 依赖安装完成
echo.

echo 【步骤 3/4】配置代理
echo ----------------------------------------
echo.
echo 是否需要配置代理？
echo   - 如果 ImgBB 封禁了你的 IP，选择 Y
echo   - 如果使用手机热点，可以选择 N
echo.
set /p USE_PROXY="配置代理？(Y/N): "

if /i "%USE_PROXY%"=="Y" (
    echo.
    echo 常见代理软件端口：
    echo   - Clash:       7890
    echo   - V2Ray:       10809
    echo   - Shadowsocks: 1080
    echo.
    
    set /p PROXY_HOST="代理地址 (默认: 127.0.0.1): "
    if "%PROXY_HOST%"=="" set PROXY_HOST=127.0.0.1
    
    set /p PROXY_PORT="代理端口 (默认: 7890): "
    if "%PROXY_PORT%"=="" set PROXY_PORT=7890
    
    set PROXY_URL=http://%PROXY_HOST%:%PROXY_PORT%
    
    echo.
    echo 代理配置：
    echo   HTTP_PROXY=%PROXY_URL%
    echo   HTTPS_PROXY=%PROXY_URL%
    echo.
    
    REM 更新 .env 文件
    if not exist .env (
        copy .env.example .env >nul
    )
    
    powershell -Command "$content = Get-Content .env; $content = $content -replace '^HTTP_PROXY=.*', 'HTTP_PROXY=%PROXY_URL%'; $content = $content -replace '^HTTPS_PROXY=.*', 'HTTPS_PROXY=%PROXY_URL%'; if ($content -notmatch 'HTTP_PROXY=') { $content += \"`nHTTP_PROXY=%PROXY_URL%\" }; if ($content -notmatch 'HTTPS_PROXY=') { $content += \"`nHTTPS_PROXY=%PROXY_URL%\" }; $content | Set-Content .env"
    
    echo ✅ 代理配置完成
) else (
    echo ⏭️  跳过代理配置
)
echo.

echo 【步骤 4/4】配置 API Key
echo ----------------------------------------
echo.
echo 请访问 https://api.imgbb.com/ 获取 API Key
echo.
set /p API_KEY="请输入 ImgBB API Key (或按回车跳过): "

if not "%API_KEY%"=="" (
    if not exist .env (
        copy .env.example .env >nul
    )
    
    powershell -Command "$content = Get-Content .env; $content = $content -replace '^IMGBB_API_KEY=.*', 'IMGBB_API_KEY=%API_KEY%'; if ($content -notmatch 'IMGBB_API_KEY=') { $content += \"`nIMGBB_API_KEY=%API_KEY%\" }; $content | Set-Content .env"
    
    echo ✅ API Key 配置完成
) else (
    echo ⏭️  跳过 API Key 配置
    echo    稍后可访问 http://localhost:8000/static/settings.html 配置
)
echo.

echo ========================================
echo ✅ 设置完成！
echo ========================================
echo.
echo 下一步：
echo   1. 确保代理软件正在运行（如果配置了代理）
echo   2. 运行 start-enhanced.bat 启动应用
echo   3. 访问 http://localhost:8000/static/gallery.html
echo.
echo 测试代理：
echo   python diagnose-proxy.py
echo.
echo 查看完整指南：
echo   ULTIMATE_UNBAN_GUIDE.md
echo.
pause

@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB 代理配置工具
echo ========================================
echo.

echo 如果你遇到 "You have been forbidden to use this website" 错误
echo 说明 ImgBB 封禁了你的 IP，需要配置代理来绕过限制
echo.

echo 常见代理软件端口：
echo   - Clash:       7890
echo   - V2Ray:       10809
echo   - Shadowsocks: 1080
echo.

set /p USE_PROXY="是否需要配置代理？(y/n): "
if /i not "%USE_PROXY%"=="y" (
    echo 跳过代理配置
    goto :END
)

echo.
set /p PROXY_HOST="请输入代理地址 (默认: 127.0.0.1): "
if "%PROXY_HOST%"=="" set PROXY_HOST=127.0.0.1

set /p PROXY_PORT="请输入代理端口 (默认: 7890): "
if "%PROXY_PORT%"=="" set PROXY_PORT=7890

set PROXY_URL=http://%PROXY_HOST%:%PROXY_PORT%

echo.
echo 代理配置：
echo   HTTP_PROXY=%PROXY_URL%
echo   HTTPS_PROXY=%PROXY_URL%
echo.

set /p CONFIRM="确认配置？(y/n): "
if /i not "%CONFIRM%"=="y" (
    echo 取消配置
    goto :END
)

echo.
echo 正在更新 .env 文件...

REM 检查 .env 文件是否存在
if not exist .env (
    echo 创建 .env 文件...
    copy .env.example .env >nul
)

REM 使用 PowerShell 更新 .env 文件
powershell -Command "$content = Get-Content .env; $content = $content -replace '^HTTP_PROXY=.*', 'HTTP_PROXY=%PROXY_URL%'; $content = $content -replace '^HTTPS_PROXY=.*', 'HTTPS_PROXY=%PROXY_URL%'; if ($content -notmatch 'HTTP_PROXY=') { $content += \"`nHTTP_PROXY=%PROXY_URL%\" }; if ($content -notmatch 'HTTPS_PROXY=') { $content += \"`nHTTPS_PROXY=%PROXY_URL%\" }; $content | Set-Content .env"

echo ✅ 代理配置完成！
echo.
echo 下一步：
echo   1. 确保代理软件正在运行
echo   2. 运行 start-local.bat 启动应用
echo   3. 或运行 python test_proxy.py 测试代理
echo.

:END
pause

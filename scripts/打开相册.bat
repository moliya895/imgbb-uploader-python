@echo off
chcp 65001 >nul
echo ========================================
echo 打开 ImgBB 相册
echo ========================================
echo.

REM 检查 Docker 服务是否运行
docker-compose ps | findstr "Up" >nul 2>&1
if errorlevel 1 (
    echo [提示] Docker 服务未运行
    echo.
    echo 是否启动 Docker 服务？
    echo   [1] 是，启动服务（推荐）
    echo   [2] 否，打开本地 HTML 文件
    echo   [3] 取消
    echo.
    choice /c 123 /n /m "请选择 [1-3]: "
    
    if errorlevel 3 exit /b 0
    if errorlevel 2 goto :open_html
    if errorlevel 1 goto :start_docker
)

echo [✓] Docker 服务正在运行
echo.
echo 打开 Web 界面...
start http://localhost:8000/static/index.html
echo.
echo [✓] 已在浏览器中打开相册
echo.
echo 其他访问地址：
echo   API 文档: http://localhost:8000/docs
echo   健康检查: http://localhost:8000/health
echo.
pause
exit /b 0

:start_docker
echo.
echo [1/2] 启动 Docker 服务...
call docker-setup-china.bat
if errorlevel 1 (
    echo.
    echo [错误] Docker 服务启动失败
    pause
    exit /b 1
)
echo.
echo [2/2] 打开 Web 界面...
start http://localhost:8000/static/index.html
echo [✓] 已在浏览器中打开相册
pause
exit /b 0

:open_html
echo.
if exist albums.html (
    echo [✓] 找到本地 HTML 文件
    echo 打开 albums.html...
    start albums.html
    echo [✓] 已打开本地相册
) else (
    echo [错误] 未找到 albums.html 文件
    echo.
    echo 生成 HTML 文件：
    echo   python legacy-cli/cli.py generate-html --enhanced
    echo.
    echo 或启动 Docker 服务：
    echo   docker-setup-china.bat
)
pause
exit /b 0

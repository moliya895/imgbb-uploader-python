@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB Gallery Docker 一键部署（国内优化）
echo ========================================
echo.

REM 临时禁用代理
set HTTP_PROXY=
set HTTPS_PROXY=
set NO_PROXY=

REM 检查 Docker 是否运行
docker info >nul 2>&1
if errorlevel 1 (
    echo [错误] Docker 未运行，请先启动 Docker Desktop
    echo.
    echo 启动步骤：
    echo   1. 打开 Docker Desktop
    echo   2. 等待 Docker 完全启动（任务栏图标不再转动）
    echo   3. 重新运行此脚本
    pause
    exit /b 1
)

echo [✓] Docker 运行正常
echo.

REM 检查 .env 文件
if not exist .env (
    echo [1/6] 创建配置文件...
    if exist .env.mysql (
        copy .env.mysql .env >nul
        echo [✓] 已从 .env.mysql 创建 .env
    ) else if exist .env.example (
        copy .env.example .env >nul
        echo [✓] 已从 .env.example 创建 .env
        echo [提示] 请确保 .env 中的配置正确
    ) else (
        echo [错误] 未找到配置模板文件
        pause
        exit /b 1
    )
    echo.
) else (
    echo [1/6] 配置文件已存在
    echo.
)

echo [2/6] 拉取 Python 3.11-slim 镜像...
docker pull registry.cn-hangzhou.aliyuncs.com/library/python:3.11-slim
if errorlevel 1 (
    echo [警告] 阿里云镜像源失败，尝试 DockerProxy...
    docker pull dockerproxy.com/library/python:3.11-slim
    if errorlevel 1 (
        echo [错误] Python 镜像拉取失败
        echo.
        echo 解决方案：
        echo   1. 检查网络连接
        echo   2. 打开 Docker Desktop → Settings → Resources → Proxies
        echo   3. 取消勾选 "Manual proxy configuration"
        echo   4. 点击 "Apply & Restart"
        echo   5. 重新运行此脚本
        echo.
        echo 详细说明：fix-docker-proxy.md
        pause
        exit /b 1
    )
    docker tag dockerproxy.com/library/python:3.11-slim python:3.11-slim
) else (
    docker tag registry.cn-hangzhou.aliyuncs.com/library/python:3.11-slim python:3.11-slim
)
echo [✓] Python 镜像准备完成
echo.

echo [3/6] 拉取 MySQL 8.0 镜像...
docker pull registry.cn-hangzhou.aliyuncs.com/library/mysql:8.0
if errorlevel 1 (
    echo [警告] 阿里云镜像源失败，尝试 DockerProxy...
    docker pull dockerproxy.com/library/mysql:8.0
    if errorlevel 1 (
        echo [错误] MySQL 镜像拉取失败
        pause
        exit /b 1
    )
    docker tag dockerproxy.com/library/mysql:8.0 mysql:8.0
) else (
    docker tag registry.cn-hangzhou.aliyuncs.com/library/mysql:8.0 mysql:8.0
)
echo [✓] MySQL 镜像准备完成
echo.

echo [4/6] 构建并启动服务...
docker-compose up -d --build
if errorlevel 1 (
    echo [错误] 服务启动失败
    echo.
    echo 查看日志：
    docker-compose logs
    pause
    exit /b 1
)
echo [✓] 服务启动成功
echo.

echo [5/6] 等待数据库启动（30 秒）...
timeout /t 30 /nobreak >nul
echo [✓] 数据库已就绪
echo.

echo [6/6] 初始化数据库...
docker-compose exec -T app python init_db.py
if errorlevel 1 (
    echo [警告] 数据库初始化失败，可能已经初始化过
    echo 如果是首次运行，请检查数据库连接
) else (
    echo [✓] 数据库初始化成功
)
echo.

echo ========================================
echo 部署完成！
echo ========================================
echo.
echo 访问地址：
echo   Web 界面: http://localhost:8000/static/index.html
echo   API 文档: http://localhost:8000/docs
echo   健康检查: http://localhost:8000/health
echo.
echo 常用命令：
echo   查看日志: docker-compose logs -f
echo   停止服务: docker-compose stop
echo   重启服务: docker-compose restart
echo   完全删除: docker-compose down -v
echo.
echo 按任意键打开 Web 界面...
pause >nul
start http://localhost:8000/static/index.html

exit /b 0

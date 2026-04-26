@echo off
chcp 65001 >nul
echo ========================================
echo   ImgBB 相册管理系统 - Docker 停止
echo ========================================
echo.

echo 正在停止 Docker 容器...
docker-compose down

echo.
echo ✅ 已停止所有容器
echo.
pause

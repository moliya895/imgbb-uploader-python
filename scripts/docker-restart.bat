@echo off
chcp 65001 >nul
echo ========================================
echo   ImgBB 相册管理系统 - Docker 重启
echo ========================================
echo.

echo 正在重启 Docker 容器...
docker-compose restart

echo.
echo ✅ 重启完成
echo.
echo 访问地址：
echo   - Web 界面: http://localhost:8000/static/gallery.html
echo   - API 文档: http://localhost:8000/docs
echo.
pause

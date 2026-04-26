@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB Gallery - Docker 启动（增强版）
echo ========================================
echo.
echo 功能特性：
echo   ✅ 图片指纹清除
echo   ✅ 随机延迟
echo   ✅ 浏览器伪装
echo   ⚠️  代理支持（需要额外配置）
echo.
echo ========================================
echo.

echo 步骤 1: 重新构建 Docker 镜像（包含 Pillow）...
docker-compose build --no-cache

echo.
echo 步骤 2: 启动容器...
docker-compose up -d

echo.
echo 步骤 3: 等待应用启动 (10 秒)...
timeout /t 10 /nobreak >nul

echo.
echo 步骤 4: 检查日志...
docker-compose logs --tail=30 app

echo.
echo 步骤 5: 测试连接...
curl -s http://localhost:8000/health

echo.
echo.
echo ========================================
echo 如果看到 "status: healthy"，说明应用正在运行！
echo ========================================
echo.
echo 访问地址：
echo   - 相册页面: http://localhost:8000/static/gallery.html
echo   - 上传页面: http://localhost:8000/static/upload-folder.html
echo   - 系统设置: http://localhost:8000/static/settings.html
echo   - API 文档: http://localhost:8000/docs
echo.
echo 如果数据库表不存在，运行：
echo   docker-compose exec app python scripts/init_db.py
echo.
echo ⚠️  注意：Docker 模式的限制
echo   - 代理配置较复杂
echo   - 推荐使用本地启动：start-enhanced.bat
echo.
echo ========================================
pause

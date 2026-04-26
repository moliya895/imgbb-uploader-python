@echo off
chcp 65001 >nul
echo === Testing Docker Service ===
echo.

echo Step 1: Check container status
docker ps --filter "name=imgbb-gallery-app"
echo.

echo Step 2: Check container logs
docker logs imgbb-gallery-app --tail 20
echo.

echo Step 3: Test API root
curl -s http://localhost:8000/
echo.

echo Step 4: Test health endpoint
curl -s http://localhost:8000/health
echo.

echo Step 5: Test static file
curl -I http://localhost:8000/static/gallery.html
echo.

echo ========================================
echo If you see responses above, the service is working!
echo.
echo Access URLs:
echo   - Gallery: http://localhost:8000/static/gallery.html
echo   - API Docs: http://localhost:8000/docs
echo ========================================
pause

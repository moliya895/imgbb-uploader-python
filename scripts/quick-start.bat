@echo off
echo Starting ImgBB Gallery with host MySQL...
echo.

echo Step 1: Starting container...
docker-compose up -d

echo.
echo Step 2: Waiting for application to start (10 seconds)...
timeout /t 0 /nobreak >nul

echo.
echo Step 3: Checking logs...
docker-compose logs --tail=20 app

echo.
echo Step 4: Testing connection...
curl -s http://localhost:8000/health

echo.
echo.
echo ========================================
echo If you see "status: healthy" above, the app is running!
echo.
echo Access URLs:
echo   - Gallery: http://localhost:8000/static/gallery.html
echo   - Home:    http://localhost:8000/static/index.html
echo   - API:     http://localhost:8000/docs
echo.
echo If database tables don't exist, run:
echo   docker-compose exec app python scripts/init_db.py
echo ========================================
pause

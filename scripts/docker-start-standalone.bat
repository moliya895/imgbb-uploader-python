@echo off
chcp 65001 >nul
echo ========================================
echo   ImgBB Album Manager - Standalone Docker
echo   (Includes MySQL on port 3307)
echo ========================================
echo.

echo [1/5] Checking Docker...
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker is not running
    echo Please start Docker Desktop first
    pause
    exit /b 1
)
echo [OK] Docker is running

echo.
echo [2/5] Checking environment configuration...
if not exist ".env" (
    echo [WARNING] .env file not found
    echo Creating .env from template...
    copy .env.example .env >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Failed to create .env file
        pause
        exit /b 1
    )
    echo.
    echo Please edit .env file and configure:
    echo   1. IMGBB_API_KEY=your_imgbb_api_key
    echo   2. DB_PASSWORD=set_mysql_password
    echo   3. DB_NAME=imgbb_albums
    echo   4. DB_USER=root
    echo.
    echo Opening .env file for editing...
    timeout /t 2 /nobreak >nul
    notepad .env
    echo.
    echo After configuration, please run this script again
    pause
    exit /b 0
)
echo [OK] Environment configuration exists

echo.
echo [3/5] Stopping old containers (if any)...
docker-compose -f docker-compose.standalone.yml down >nul 2>&1
echo [OK] Cleaned up old containers

echo.
echo [4/5] Starting Docker containers (MySQL + App)...
echo Note: MySQL will run on port 3307 (to avoid conflicts)
docker-compose -f docker-compose.standalone.yml up -d --build

if errorlevel 1 (
    echo [ERROR] Failed to start containers
    echo Please check the error messages above
    pause
    exit /b 1
)

echo.
echo [5/5] Waiting for services to start...
echo Waiting for MySQL database to start (about 15 seconds)...
timeout /t 15 /nobreak >nul

echo Initializing database...
docker-compose -f docker-compose.standalone.yml exec -T app python scripts/init_db.py

echo.
echo ========================================
echo   Startup Complete!
echo ========================================
echo.
echo Access URLs:
echo   - Gallery:  http://localhost:8000/static/gallery.html
echo   - Home:     http://localhost:8000/static/index.html
echo   - API Docs: http://localhost:8000/docs
echo.
echo Management Commands:
echo   - View all logs:  docker-compose -f docker-compose.standalone.yml logs -f
echo   - View app logs:  docker-compose -f docker-compose.standalone.yml logs -f app
echo   - View db logs:   docker-compose -f docker-compose.standalone.yml logs -f db
echo   - Stop service:   docker-compose -f docker-compose.standalone.yml down
echo   - Restart:        docker-compose -f docker-compose.standalone.yml restart
echo   - Enter app:      docker-compose -f docker-compose.standalone.yml exec app bash
echo   - Enter MySQL:    docker-compose -f docker-compose.standalone.yml exec db mysql -u root -p
echo.
echo Database Info:
echo   - Standalone MySQL runs on port 3307 (host access)
echo   - Internal port is 3306 (container)
echo   - Data stored in Docker volume (persists after stop)
echo   - Delete all data: docker-compose -f docker-compose.standalone.yml down -v
echo.
pause

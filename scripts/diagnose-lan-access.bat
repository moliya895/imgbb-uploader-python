@echo off
REM 诊断局域网访问问题
REM 无需管理员权限

echo.
echo ========================================
echo   局域网访问诊断工具
echo ========================================
echo.

echo [1/6] 检查本机 IP 地址...
echo.
ipconfig | findstr "IPv4"
echo.

echo [2/6] 检查 Docker 容器状态...
docker ps --filter "name=imgbb-gallery-app" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo.

echo [3/6] 检查端口监听...
netstat -ano | findstr ":8000.*LISTENING"
echo.

echo [4/6] 检查防火墙规则...
netsh advfirewall firewall show rule name="ImgBB Gallery - Port 8000" | findstr "Enabled Direction Profiles LocalPort Action"
echo.

echo [5/6] 测试本地访问...
curl -s http://localhost:8000/health
echo.
echo.

echo [6/6] 测试局域网 IP 访问...
curl -s http://192.168.1.131:8000/health
echo.
echo.

echo ========================================
echo   诊断完成
echo ========================================
echo.
echo 如果以上测试都通过，但手机仍无法访问，请检查：
echo   1. 手机和电脑是否连接到同一个 WiFi
echo   2. 路由器是否启用了 AP 隔离（客户端隔离）
echo   3. 手机是否使用了 VPN
echo   4. 电脑的网络配置文件是否为"专用"而非"公用"
echo.

pause

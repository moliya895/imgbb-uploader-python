@echo off
REM 允许局域网访问 Docker 应用的防火墙规则
REM 需要管理员权限运行

echo.
echo ========================================
echo   配置防火墙规则
echo ========================================
echo.

REM 删除旧规则（如果存在）
netsh advfirewall firewall delete rule name="ImgBB Gallery - Port 8000" >nul 2>&1

REM 添加新规则
netsh advfirewall firewall add rule name="ImgBB Gallery - Port 8000" dir=in action=allow protocol=TCP localport=8000 profile=private,domain description="允许局域网访问 ImgBB Gallery 应用"

if %errorlevel% equ 0 (
    echo.
    echo [成功] 防火墙规则添加成功！
    echo.
    echo 现在可以通过以下地址访问应用：
    echo   本机访问: http://localhost:8000/static/gallery.html
    echo   局域网访问: http://192.168.1.131:8000/static/gallery.html
    echo.
    echo 提示：确保其他设备与本机在同一局域网内
) else (
    echo.
    echo [失败] 防火墙规则添加失败
    echo.
    echo 请以管理员身份运行此脚本：
    echo   1. 右键点击此文件
    echo   2. 选择"以管理员身份运行"
    echo.
    echo 或者手动添加规则：
    echo   1. 打开 Windows Defender 防火墙
    echo   2. 点击"高级设置"
    echo   3. 点击"入站规则" -^> "新建规则"
    echo   4. 选择"端口" -^> TCP -^> 特定本地端口 8000
    echo   5. 选择"允许连接"
    echo   6. 应用于"专用"和"域"配置文件
    echo   7. 命名为 "ImgBB Gallery - Port 8000"
)

echo.
pause

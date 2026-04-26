@echo off
REM 临时关闭防火墙进行测试
REM 需要管理员权限
REM 警告：仅用于排查问题，测试后立即重新启用！

echo.
echo ========================================
echo   临时关闭防火墙（仅用于测试）
echo ========================================
echo.
echo 警告：这会降低系统安全性！
echo 仅用于排查网络问题，测试后立即重新启用！
echo.

set /p confirm="确认要临时关闭防火墙吗？(Y/N): "
if /i not "%confirm%"=="Y" (
    echo 已取消
    pause
    exit /b
)

echo.
echo 正在关闭防火墙...
netsh advfirewall set allprofiles state off

if %errorlevel% equ 0 (
    echo.
    echo ✓ 防火墙已关闭
    echo.
    echo 现在请在手机上测试访问：
    echo   http://192.168.1.131:8000/static/gallery.html
    echo.
    echo 测试完成后，按任意键重新启用防火墙...
    pause >nul
    
    echo.
    echo 正在重新启用防火墙...
    netsh advfirewall set allprofiles state on
    
    if %errorlevel% equ 0 (
        echo ✓ 防火墙已重新启用
    ) else (
        echo ✗ 防火墙重新启用失败，请手动启用！
    )
) else (
    echo ✗ 操作失败，请以管理员身份运行此脚本
)

echo.
pause

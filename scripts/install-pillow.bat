@echo off
echo 安装 Pillow 图片处理库...
echo.

REM 激活虚拟环境
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
)

REM 安装 Pillow
pip install Pillow>=10.0.0

echo.
echo ✅ Pillow 安装完成！
echo.
echo 现在可以运行 start-enhanced.bat 启动应用
pause

@echo off
chcp 65001 >nul
echo ========================================
echo ImgBB Gallery - VM 快速部署
echo ========================================
echo.
echo 此脚本适用于虚拟机（VM）环境
echo.
echo ========================================
echo.

echo 【步骤 1/5】检查 Python 环境
echo ----------------------------------------
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未安装 Python
    echo.
    echo 请先安装 Python 3.8 或更高版本
    echo 下载地址: https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
) else (
    python --version
    echo ✅ Python 已安装
)
echo.

echo 【步骤 2/5】创建虚拟环境
echo ----------------------------------------
if not exist venv (
    echo 创建虚拟环境...
    python -m venv venv
    echo ✅ 虚拟环境创建完成
) else (
    echo ✅ 虚拟环境已存在
)
echo.

echo 【步骤 3/5】安装依赖
echo ----------------------------------------
call venv\Scripts\activate.bat
echo 升级 pip...
python -m pip install --upgrade pip -q
echo 安装项目依赖...
pip install -q -r requirements.txt
echo ✅ 依赖安装完成
echo.

echo 【步骤 4/5】配置环境
echo ----------------------------------------
if not exist .env (
    echo 创建 .env 配置文件...
    copy .env.example .env >nul
    echo ✅ .env 文件已创建
    echo.
    echo ⚠️  请配置以下内容：
    echo   1. IMGBB_API_KEY（必需）
    echo   2. HTTP_PROXY 和 HTTPS_PROXY（如果需要代理）
    echo.
    set /p EDIT_ENV="是否现在编辑 .env 文件？(Y/N): "
    if /i "%EDIT_ENV%"=="Y" (
        notepad .env
    )
) else (
    echo ✅ .env 文件已存在
)
echo.

echo 【步骤 5/5】网络配置检查
echo ----------------------------------------
echo.
echo 当前 VM IP 地址：
ipconfig | findstr /i "IPv4"
echo.
echo 从宿主机访问此应用，请使用：
echo   http://<VM的IP地址>:8000/static/gallery.html
echo.
echo 如果无法访问，请检查：
echo   1. VM 网络模式（推荐使用桥接模式）
echo   2. 防火墙设置
echo   3. 应用是否监听 0.0.0.0
echo.

echo ========================================
echo ✅ VM 部署配置完成！
echo ========================================
echo.
echo 下一步：
echo   1. 确保已配置 .env 文件
echo   2. 运行 start-enhanced.bat 启动应用
echo   3. 从宿主机浏览器访问应用
echo.
echo 启动命令：
echo   start-enhanced.bat
echo.
echo 查看完整指南：
echo   VM_DEPLOYMENT_GUIDE.md
echo.
pause

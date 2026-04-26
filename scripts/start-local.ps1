# ImgBB 相册管理系统 - 本地启动脚本 (PowerShell)
# 支持自动检测和激活 conda 环境

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ImgBB 相册管理系统 - 本地启动" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查 .env 文件
if (-not (Test-Path ".env")) {
    Write-Host "[错误] 未找到 .env 文件" -ForegroundColor Red
    Write-Host ""
    Write-Host "请先复制 .env.example 为 .env 并配置：" -ForegroundColor Yellow
    Write-Host "  1. 复制文件：Copy-Item .env.example .env" -ForegroundColor Yellow
    Write-Host "  2. 编辑 .env 文件，填入 IMGBB_API_KEY 和数据库配置" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "按回车键退出"
    exit 1
}

Write-Host "[1/4] 检查环境..." -ForegroundColor Green
Write-Host ""

# 尝试激活 conda 环境（如果存在）
$condaPath = "D:\Users\hame\miniconda3\Scripts\conda.exe"
if (Test-Path $condaPath) {
    Write-Host "[提示] 检测到 Miniconda 环境" -ForegroundColor Yellow
    Write-Host "正在激活 base 环境..." -ForegroundColor Yellow
    
    # 初始化 conda
    & $condaPath "shell.powershell" "hook" | Out-String | Invoke-Expression
    
    # 激活 base 环境
    conda activate base
    
    Write-Host "[成功] Conda 环境已激活" -ForegroundColor Green
    Write-Host ""
}

# 检查 Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "[成功] Python 版本: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "[错误] 未找到 Python" -ForegroundColor Red
    Write-Host "请先安装 Python 3.8 或更高版本" -ForegroundColor Yellow
    Read-Host "按回车键退出"
    exit 1
}

Write-Host ""
Write-Host "[2/4] 检查依赖..." -ForegroundColor Green
Write-Host ""

# 检查 FastAPI 是否安装
$fastApiInstalled = python -c "import fastapi" 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[提示] 正在安装依赖..." -ForegroundColor Yellow
    pip install -r requirements.txt
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[错误] 依赖安装失败" -ForegroundColor Red
        Read-Host "按回车键退出"
        exit 1
    }
    Write-Host "[成功] 依赖安装完成" -ForegroundColor Green
} else {
    Write-Host "[成功] 依赖已安装" -ForegroundColor Green
}

Write-Host ""
Write-Host "[3/4] 检查数据库..." -ForegroundColor Green
Write-Host ""

# 检查数据库是否已初始化
if (-not (Test-Path "imgbb_albums.db")) {
    Write-Host "[提示] 数据库未初始化，正在初始化..." -ForegroundColor Yellow
    python scripts/init_db.py

    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[警告] 数据库初始化失败，但将继续启动" -ForegroundColor Yellow
    } else {
        Write-Host "[成功] 数据库初始化完成" -ForegroundColor Green
    }
} else {
    Write-Host "[成功] 数据库已存在" -ForegroundColor Green
}

Write-Host ""
Write-Host "[4/4] 启动应用..." -ForegroundColor Green
Write-Host ""
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host "  应用启动中，请稍候..." -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host ""
Write-Host "访问地址：" -ForegroundColor Yellow
Write-Host "  Web 界面: http://localhost:8000/static/index.html" -ForegroundColor White
Write-Host "  API 文档: http://localhost:8000/docs" -ForegroundColor White
Write-Host "  健康检查: http://localhost:8000/health" -ForegroundColor White
Write-Host ""
Write-Host "按 Ctrl+C 停止服务" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Cyan
Write-Host ""

# 启动应用
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

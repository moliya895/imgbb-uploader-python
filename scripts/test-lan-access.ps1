# 测试局域网访问配置
# 无需管理员权限

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ImgBB Gallery 局域网访问测试" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. 获取本机 IP 地址
Write-Host "[1/5] 获取本机 IP 地址..." -ForegroundColor Yellow
$ipAddresses = ipconfig | Select-String "IPv4" | ForEach-Object { 
    $_.ToString().Split(':')[1].Trim() 
} | Where-Object { $_ -match "^192\.168\." }

if ($ipAddresses.Count -eq 0) {
    Write-Host "  ✗ 未找到局域网 IP 地址（192.168.x.x）" -ForegroundColor Red
    exit 1
}

$localIP = $ipAddresses[0]
Write-Host "  ✓ 本机 IP: $localIP" -ForegroundColor Green
Write-Host ""

# 2. 检查 Docker 容器状态
Write-Host "[2/5] 检查 Docker 容器状态..." -ForegroundColor Yellow
$containerStatus = docker ps --filter "name=imgbb-gallery-app" --format "{{.Status}}"

if ($containerStatus -match "Up") {
    Write-Host "  ✓ 容器正在运行: $containerStatus" -ForegroundColor Green
} else {
    Write-Host "  ✗ 容器未运行，请先启动容器：docker compose up -d" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 3. 检查端口监听
Write-Host "[3/5] 检查端口监听..." -ForegroundColor Yellow
$portCheck = netstat -ano | Select-String ":8000.*LISTENING"

if ($portCheck) {
    Write-Host "  ✓ 端口 8000 正在监听" -ForegroundColor Green
} else {
    Write-Host "  ✗ 端口 8000 未监听" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 4. 测试本地连接
Write-Host "[4/5] 测试本地连接..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "  ✓ 本地访问正常" -ForegroundColor Green
    }
} catch {
    Write-Host "  ✗ 本地访问失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Write-Host ""

# 5. 测试局域网 IP 连接
Write-Host "[5/5] 测试局域网 IP 连接..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://${localIP}:8000/health" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "  ✓ 局域网 IP 访问正常" -ForegroundColor Green
    }
} catch {
    Write-Host "  ✗ 局域网 IP 访问失败: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "  可能的原因：" -ForegroundColor Yellow
    Write-Host "  1. 防火墙未配置，请运行：.\scripts\allow-lan-access.ps1（需要管理员权限）" -ForegroundColor Gray
    Write-Host "  2. CORS 配置未包含此 IP，请检查 .env 文件" -ForegroundColor Gray
    exit 1
}
Write-Host ""

# 显示访问地址
Write-Host "========================================" -ForegroundColor Green
Write-Host "  ✓ 所有测试通过！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "访问地址：" -ForegroundColor Cyan
Write-Host ""
Write-Host "  本机访问：" -ForegroundColor Yellow
Write-Host "    http://localhost:8000/static/gallery.html" -ForegroundColor White
Write-Host ""
Write-Host "  局域网访问（手机、平板、其他电脑）：" -ForegroundColor Yellow
Write-Host "    http://${localIP}:8000/static/gallery.html" -ForegroundColor White
Write-Host ""
Write-Host "  API 文档：" -ForegroundColor Yellow
Write-Host "    http://${localIP}:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "提示：" -ForegroundColor Gray
Write-Host "  - 确保其他设备与本机连接到同一个 WiFi" -ForegroundColor Gray
Write-Host "  - 如果无法访问，请以管理员身份运行 allow-lan-access.ps1" -ForegroundColor Gray
Write-Host ""

# 生成二维码（可选）
Write-Host "是否生成二维码以便手机扫描？(Y/N): " -NoNewline -ForegroundColor Cyan
$generateQR = Read-Host

if ($generateQR -eq "Y" -or $generateQR -eq "y") {
    $url = "http://${localIP}:8000/static/gallery.html"
    $qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=$([System.Uri]::EscapeDataString($url))"
    
    Write-Host ""
    Write-Host "二维码 URL（在浏览器中打开）：" -ForegroundColor Yellow
    Write-Host $qrUrl -ForegroundColor White
    Write-Host ""
    
    # 尝试在默认浏览器中打开
    Start-Process $qrUrl
}

Write-Host ""
Read-Host "按 Enter 键退出"

# Docker 网络问题诊断和修复脚本
Write-Host "=== Docker 网络问题诊断 ===" -ForegroundColor Green

# 1. 检查容器状态
Write-Host "`n1. 检查容器状态" -ForegroundColor Yellow
$containerStatus = docker ps --filter "name=imgbb-gallery-app" --format "{{.Status}}"
Write-Host "容器状态: $containerStatus" -ForegroundColor Cyan

# 2. 获取容器 IP
Write-Host "`n2. 获取容器 IP 地址" -ForegroundColor Yellow
$containerIP = docker inspect imgbb-gallery-app --format "{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}" 2>$null
if ($containerIP) {
    Write-Host "容器 IP: $containerIP" -ForegroundColor Cyan
    
    # 尝试直接访问容器 IP
    Write-Host "`n3. 尝试直接访问容器 IP ($containerIP:8000)" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "http://${containerIP}:8000/" -Method Get -TimeoutSec 5
        Write-Host "✓ 可以通过容器 IP 访问" -ForegroundColor Green
        Write-Host "响应: $($response | ConvertTo-Json)" -ForegroundColor Cyan
    } catch {
        Write-Host "✗ 无法通过容器 IP 访问" -ForegroundColor Red
        Write-Host "错误: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# 4. 检查端口映射
Write-Host "`n4. 检查端口映射" -ForegroundColor Yellow
$portMapping = docker port imgbb-gallery-app 8000
Write-Host "端口映射: $portMapping" -ForegroundColor Cyan

# 5. 检查 Windows 防火墙
Write-Host "`n5. 检查 Windows 防火墙规则" -ForegroundColor Yellow
$firewallRules = Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*Docker*" -or $_.DisplayName -like "*WSL*"}
if ($firewallRules) {
    Write-Host "找到 Docker 相关防火墙规则:" -ForegroundColor Cyan
    $firewallRules | Select-Object DisplayName, Enabled, Direction | Format-Table
} else {
    Write-Host "未找到 Docker 相关防火墙规则" -ForegroundColor Yellow
}

# 6. 诊断结果和建议
Write-Host "`n=== 诊断结果和修复建议 ===" -ForegroundColor Green

Write-Host "`n可能的原因:" -ForegroundColor Yellow
Write-Host "1. Docker Desktop 使用 WSL2 后端，网络隔离导致 localhost 无法访问" -ForegroundColor White
Write-Host "2. Windows 防火墙阻止了端口 8000" -ForegroundColor White
Write-Host "3. Docker Desktop 的端口转发配置问题" -ForegroundColor White

Write-Host "`n修复方案:" -ForegroundColor Yellow
Write-Host "`n方案 1: 重启 Docker Desktop" -ForegroundColor Cyan
Write-Host "  - 右键点击系统托盘的 Docker 图标" -ForegroundColor White
Write-Host "  - 选择 'Restart Docker Desktop'" -ForegroundColor White
Write-Host "  - 等待重启完成后重新运行容器" -ForegroundColor White

Write-Host "`n方案 2: 使用 host 网络模式" -ForegroundColor Cyan
Write-Host "  - 修改 docker-compose.yml，取消注释 'network_mode: host'" -ForegroundColor White
Write-Host "  - 运行: docker-compose down && docker-compose up -d" -ForegroundColor White

Write-Host "`n方案 3: 重新创建容器" -ForegroundColor Cyan
Write-Host "  - 运行以下命令:" -ForegroundColor White
Write-Host "    docker-compose down" -ForegroundColor Gray
Write-Host "    docker-compose up -d --force-recreate" -ForegroundColor Gray

Write-Host "`n方案 4: 检查 Docker Desktop 设置" -ForegroundColor Cyan
Write-Host "  - 打开 Docker Desktop" -ForegroundColor White
Write-Host "  - 进入 Settings -> Resources -> WSL Integration" -ForegroundColor White
Write-Host "  - 确保启用了 WSL 集成" -ForegroundColor White

Write-Host "`n方案 5: 添加防火墙规则" -ForegroundColor Cyan
Write-Host "  - 以管理员身份运行 PowerShell" -ForegroundColor White
Write-Host "  - 执行: New-NetFirewallRule -DisplayName 'Docker Port 8000' -Direction Inbound -LocalPort 8000 -Protocol TCP -Action Allow" -ForegroundColor Gray

Write-Host "`n=== 快速修复命令 ===" -ForegroundColor Green
Write-Host "`n执行以下命令尝试修复:" -ForegroundColor Yellow
Write-Host "docker-compose down" -ForegroundColor Cyan
Write-Host "docker-compose up -d --force-recreate" -ForegroundColor Cyan
Write-Host "`n然后重新测试: powershell -ExecutionPolicy Bypass -File test-docker-access.ps1" -ForegroundColor Cyan

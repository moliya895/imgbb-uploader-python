# 快速修复 Docker 网络问题
Write-Host "=== 快速修复 Docker 网络问题 ===" -ForegroundColor Green

Write-Host "`n步骤 1: 停止并删除现有容器" -ForegroundColor Yellow
docker-compose down
Start-Sleep -Seconds 2

Write-Host "`n步骤 2: 重新创建并启动容器" -ForegroundColor Yellow
docker-compose up -d --force-recreate

Write-Host "`n步骤 3: 等待容器启动 (10秒)" -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "`n步骤 4: 检查容器状态" -ForegroundColor Yellow
docker ps --filter "name=imgbb-gallery-app"

Write-Host "`n步骤 5: 查看容器日志" -ForegroundColor Yellow
docker logs imgbb-gallery-app --tail 20

Write-Host "`n步骤 6: 测试访问" -ForegroundColor Yellow
Write-Host "等待 5 秒后开始测试..." -ForegroundColor Cyan
Start-Sleep -Seconds 5

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/" -Method Get -TimeoutSec 10
    Write-Host "`n✓ 成功！现在可以访问服务了" -ForegroundColor Green
    Write-Host "响应: $($response | ConvertTo-Json)" -ForegroundColor Cyan
    Write-Host "`n请在浏览器中访问:" -ForegroundColor Yellow
    Write-Host "  - http://localhost:8000/docs" -ForegroundColor Cyan
    Write-Host "  - http://localhost:8000/static/gallery.html" -ForegroundColor Cyan
} catch {
    Write-Host "`n✗ 仍然无法访问" -ForegroundColor Red
    Write-Host "错误: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "`n请尝试以下操作:" -ForegroundColor Yellow
    Write-Host "1. 重启 Docker Desktop" -ForegroundColor White
    Write-Host "2. 运行: powershell -ExecutionPolicy Bypass -File fix-docker-network.ps1" -ForegroundColor White
}

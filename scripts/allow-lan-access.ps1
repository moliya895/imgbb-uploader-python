# 允许局域网访问 Docker 应用的防火墙规则
# 需要管理员权限运行

Write-Host "正在配置防火墙规则以允许局域网访问..." -ForegroundColor Green

# 删除旧规则（如果存在）
netsh advfirewall firewall delete rule name="ImgBB Gallery - Port 8000" 2>$null

# 添加新规则（使用单行命令避免反引号问题）
$result = netsh advfirewall firewall add rule name="ImgBB Gallery - Port 8000" dir=in action=allow protocol=TCP localport=8000 profile=private,domain description="允许局域网访问 ImgBB Gallery 应用"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ 防火墙规则添加成功！" -ForegroundColor Green
    Write-Host ""
    Write-Host "现在可以通过以下地址访问应用：" -ForegroundColor Cyan
    Write-Host "  本机访问: http://localhost:8000/static/gallery.html" -ForegroundColor Yellow
    Write-Host "  局域网访问: http://192.168.1.131:8000/static/gallery.html" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "提示：确保其他设备与本机在同一局域网内" -ForegroundColor Gray
} else {
    Write-Host ""
    Write-Host "✗ 防火墙规则添加失败，请以管理员身份运行此脚本" -ForegroundColor Red
    Write-Host ""
    Write-Host "手动添加规则的步骤：" -ForegroundColor Yellow
    Write-Host "1. 打开 Windows Defender 防火墙" -ForegroundColor Gray
    Write-Host "2. 点击'高级设置'" -ForegroundColor Gray
    Write-Host "3. 点击'入站规则' -> '新建规则'" -ForegroundColor Gray
    Write-Host "4. 选择'端口' -> TCP -> 特定本地端口 8000" -ForegroundColor Gray
    Write-Host "5. 选择'允许连接'" -ForegroundColor Gray
    Write-Host "6. 应用于'专用'和'域'配置文件" -ForegroundColor Gray
    Write-Host "7. 命名为 'ImgBB Gallery - Port 8000'" -ForegroundColor Gray
}

Write-Host ""
Read-Host "按 Enter 键退出"

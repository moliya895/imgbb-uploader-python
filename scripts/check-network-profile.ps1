# 检查和修改网络配置文件
# 需要管理员权限

Write-Host "检查网络配置文件..." -ForegroundColor Cyan
Write-Host ""

# 获取所有网络连接
$networks = Get-NetConnectionProfile

foreach ($network in $networks) {
    Write-Host "网络名称: $($network.Name)" -ForegroundColor Yellow
    Write-Host "  接口: $($network.InterfaceAlias)" -ForegroundColor Gray
    Write-Host "  配置文件: $($network.NetworkCategory)" -ForegroundColor $(if ($network.NetworkCategory -eq "Public") { "Red" } else { "Green" })
    Write-Host ""
    
    if ($network.NetworkCategory -eq "Public") {
        Write-Host "  ⚠ 警告：此网络配置为'公用'，防火墙规则可能不生效" -ForegroundColor Red
        Write-Host "  建议修改为'专用'网络" -ForegroundColor Yellow
        Write-Host ""
        
        $change = Read-Host "  是否将此网络改为'专用'？(Y/N)"
        if ($change -eq "Y" -or $change -eq "y") {
            try {
                Set-NetConnectionProfile -InterfaceAlias $network.InterfaceAlias -NetworkCategory Private
                Write-Host "  ✓ 已修改为'专用'网络" -ForegroundColor Green
            } catch {
                Write-Host "  ✗ 修改失败：$($_.Exception.Message)" -ForegroundColor Red
                Write-Host "  请以管理员身份运行此脚本" -ForegroundColor Yellow
            }
        }
        Write-Host ""
    }
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "提示：" -ForegroundColor Yellow
Write-Host "  - '专用'网络：家庭或办公室网络，允许设备间通信" -ForegroundColor Gray
Write-Host "  - '公用'网络：公共场所网络，限制设备间通信" -ForegroundColor Gray
Write-Host ""

Read-Host "按 Enter 键退出"

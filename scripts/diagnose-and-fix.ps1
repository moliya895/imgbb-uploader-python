# Docker 部署诊断和修复脚本
Write-Host "=== ImgBB Gallery Docker 部署诊断 ===" -ForegroundColor Green

# 1. 检查 MySQL 是否在运行
Write-Host "`n步骤 1: 检查宿主机 MySQL 状态" -ForegroundColor Yellow
$mysqlProcess = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if ($mysqlProcess) {
    Write-Host "✓ MySQL 正在运行 (PID: $($mysqlProcess.Id))" -ForegroundColor Green
} else {
    Write-Host "✗ MySQL 未运行" -ForegroundColor Red
    Write-Host "  请先启动 MySQL 服务" -ForegroundColor Yellow
}

# 2. 检查 MySQL 端口
Write-Host "`n步骤 2: 检查 MySQL 端口 3306" -ForegroundColor Yellow
$mysqlPort = netstat -ano | findstr ":3306.*LISTENING"
if ($mysqlPort) {
    Write-Host "✓ MySQL 端口 3306 正在监听" -ForegroundColor Green
} else {
    Write-Host "✗ MySQL 端口 3306 未监听" -ForegroundColor Red
}

# 3. 检查 .env 配置
Write-Host "`n步骤 3: 检查 .env 配置" -ForegroundColor Yellow
if (Test-Path ".env") {
    $envContent = Get-Content ".env" | Select-String "DATABASE_URL"
    Write-Host "当前配置: $envContent" -ForegroundColor Cyan
    
    if ($envContent -match "localhost") {
        Write-Host "⚠ 警告: DATABASE_URL 使用了 localhost" -ForegroundColor Yellow
        Write-Host "  在 Docker 容器内，localhost 指向容器本身，无法访问宿主机 MySQL" -ForegroundColor Yellow
        Write-Host "  需要使用 host.docker.internal 或 172.17.0.1" -ForegroundColor Yellow
    }
} else {
    Write-Host "✗ .env 文件不存在" -ForegroundColor Red
}

# 4. 检查容器状态
Write-Host "`n步骤 4: 检查容器状态" -ForegroundColor Yellow
$container = docker ps --filter "name=imgbb-gallery-app" --format "{{.Status}}"
if ($container) {
    Write-Host "✓ 容器正在运行: $container" -ForegroundColor Green
} else {
    Write-Host "✗ 容器未运行" -ForegroundColor Red
}

# 5. 查看容器日志（最后 30 行）
Write-Host "`n步骤 5: 查看容器日志" -ForegroundColor Yellow
docker logs imgbb-gallery-app --tail 30

# 6. 测试从容器访问宿主机 MySQL
Write-Host "`n步骤 6: 测试容器到宿主机的网络连接" -ForegroundColor Yellow
Write-Host "测试 172.17.0.1:3306 (Docker 默认网关)" -ForegroundColor Cyan
docker exec imgbb-gallery-app sh -c "nc -zv 172.17.0.1 3306 2>&1 || echo 'nc not available, trying telnet...'; (echo quit | telnet 172.17.0.1 3306 2>&1) || echo 'Connection test failed'" 2>$null

# 7. 诊断结果
Write-Host "`n=== 诊断结果 ===" -ForegroundColor Green

Write-Host "`n问题分析:" -ForegroundColor Yellow
Write-Host "1. 容器内的应用无法通过 localhost 访问宿主机的 MySQL" -ForegroundColor White
Write-Host "2. 需要使用 Docker 网关地址或 host.docker.internal" -ForegroundColor White

Write-Host "`n修复方案:" -ForegroundColor Yellow
Write-Host "`n方案 A: 修改 .env 文件（推荐）" -ForegroundColor Cyan
Write-Host "  将 DATABASE_URL 中的 localhost 改为 host.docker.internal" -ForegroundColor White
Write-Host "  DATABASE_URL=mysql+pymysql://root:ruoyi123@host.docker.internal:3306/imgbb_albums?charset=utf8mb4" -ForegroundColor Gray

Write-Host "`n方案 B: 使用 docker-compose.yml 的环境变量（当前配置）" -ForegroundColor Cyan
Write-Host "  docker-compose.yml 已配置使用 172.17.0.1" -ForegroundColor White
Write-Host "  但 .env 文件的 DATABASE_URL 会覆盖它" -ForegroundColor White
Write-Host "  解决方法：从 .env 中删除 DATABASE_URL 行" -ForegroundColor Gray

Write-Host "`n方案 C: 使用 host 网络模式" -ForegroundColor Cyan
Write-Host "  在 docker-compose.yml 中启用 network_mode: host" -ForegroundColor White
Write-Host "  这样容器可以直接使用 localhost 访问宿主机服务" -ForegroundColor White

Write-Host "`n=== 推荐操作 ===" -ForegroundColor Green
Write-Host "`n选择以下一种方法:" -ForegroundColor Yellow

Write-Host "`n方法 1: 修改 .env 文件" -ForegroundColor Cyan
Write-Host "  1. 打开 .env 文件" -ForegroundColor White
Write-Host "  2. 将这行:" -ForegroundColor White
Write-Host "     DATABASE_URL=mysql+pymysql://root:ruoyi123@localhost:3306/imgbb_albums?charset=utf8mb4" -ForegroundColor Gray
Write-Host "     改为:" -ForegroundColor White
Write-Host "     DATABASE_URL=mysql+pymysql://root:ruoyi123@host.docker.internal:3306/imgbb_albums?charset=utf8mb4" -ForegroundColor Gray
Write-Host "  3. 运行: docker-compose restart" -ForegroundColor White

Write-Host "`n方法 2: 删除 .env 中的 DATABASE_URL（让 docker-compose.yml 控制）" -ForegroundColor Cyan
Write-Host "  1. 打开 .env 文件" -ForegroundColor White
Write-Host "  2. 删除或注释掉 DATABASE_URL 这一行" -ForegroundColor White
Write-Host "  3. 运行: docker-compose restart" -ForegroundColor White

Write-Host "`n执行修复后，运行测试:" -ForegroundColor Yellow
Write-Host "  powershell -ExecutionPolicy Bypass -File test-docker-access.ps1" -ForegroundColor Cyan

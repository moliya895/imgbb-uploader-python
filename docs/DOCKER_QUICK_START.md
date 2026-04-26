# Docker 快速启动指南

## 🎯 为什么选择 Docker？

使用 Docker 部署的优势：
- ✅ **无需安装 MySQL**：Docker 自动创建 MySQL 容器
- ✅ **环境隔离**：不影响本地环境
- ✅ **一键启动**：自动化部署流程
- ✅ **数据持久化**：停止容器不会丢失数据
- ✅ **易于管理**：统一的管理命令

## 🚀 最简单的启动方式

### Windows 用户

```bash
# 双击运行或在命令行执行
scripts\docker-start-standalone.bat
```

### Linux/Mac 用户

```bash
# 1. 配置环境变量
cp .env.example .env
nano .env  # 填入 IMGBB_API_KEY 和 DB_PASSWORD

# 2. 一键启动
docker-compose up -d && sleep 15 && docker-compose exec app python scripts/init_db.py
```

## 📋 详细步骤

### 1. 前置要求

- **Docker Desktop** 已安装并运行
  - Windows: https://www.docker.com/products/docker-desktop
  - Mac: https://www.docker.com/products/docker-desktop
  - Linux: `sudo apt-get install docker.io docker-compose`

### 2. 配置环境变量

创建 `.env` 文件：

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

编辑 `.env` 文件，**必须配置**：

```env
# ImgBB API 密钥（必填）
IMGBB_API_KEY=你的密钥

# MySQL 数据库配置（必填）
DB_NAME=imgbb_albums
DB_USER=root
DB_PASSWORD=设置一个强密码

# 其他配置（可选）
LOG_LEVEL=info
CORS_ORIGINS=http://localhost:8000
```

### 3. 启动服务

```bash
# 启动所有容器（MySQL + 应用）
docker-compose up -d
```

这个命令会：
- 下载 MySQL 8.0 镜像（首次运行）
- 构建应用镜像
- 创建并启动 MySQL 容器
- 创建并启动应用容器
- 创建数据卷用于持久化存储

### 4. 等待 MySQL 启动

```bash
# Windows
timeout /t 15

# Linux/Mac
sleep 15
```

或者查看日志确认 MySQL 已就绪：

```bash
docker-compose logs db
# 看到 "ready for connections" 表示启动成功
```

### 5. 初始化数据库

```bash
docker-compose exec app python scripts/init_db.py
```

### 6. 访问应用

打开浏览器访问：
- **主页面**: http://localhost:8000/static/index.html
- **相册页面**: http://localhost:8000/static/gallery.html
- **API 文档**: http://localhost:8000/docs

## 🛠️ 常用管理命令

### 查看服务状态

```bash
# 查看所有容器状态
docker-compose ps

# 查看资源使用情况
docker stats
```

### 查看日志

```bash
# 查看所有日志（实时）
docker-compose logs -f

# 只查看应用日志
docker-compose logs -f app

# 只查看数据库日志
docker-compose logs -f db

# 查看最近 100 行日志
docker-compose logs --tail=100
```

### 停止和重启

```bash
# 停止服务（保留数据）
docker-compose stop

# 启动已停止的服务
docker-compose start

# 重启服务
docker-compose restart

# 停止并删除容器（保留数据卷）
docker-compose down

# 停止并删除所有内容（包括数据）
docker-compose down -v
```

### 进入容器

```bash
# 进入应用容器
docker-compose exec app bash

# 进入数据库容器
docker-compose exec db bash

# 连接到 MySQL
docker-compose exec db mysql -u root -p
# 输入密码后可以执行 SQL 命令
```

### 更新应用

```bash
# 1. 拉取最新代码
git pull

# 2. 重新构建并启动
docker-compose up -d --build

# 3. 查看日志确认启动成功
docker-compose logs -f app
```

## 💾 数据管理

### 数据持久化

数据存储在 Docker 卷中：

```bash
# 查看数据卷
docker volume ls | grep mysql-data

# 查看数据卷详情
docker volume inspect imgbb-uploader-python_mysql-data
```

### 备份数据库

```bash
# 导出数据库
docker-compose exec db mysqldump -u root -p imgbb_albums > backup.sql

# 或使用环境变量（无需输入密码）
docker-compose exec db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" imgbb_albums' > backup.sql
```

### 恢复数据库

```bash
# 导入数据库
docker-compose exec -T db mysql -u root -p imgbb_albums < backup.sql
```

### 清理数据

```bash
# 只删除容器（保留数据）
docker-compose down

# 删除容器和数据
docker-compose down -v

# 删除所有未使用的 Docker 资源
docker system prune -a
```

## 🔧 故障排查

### 问题 1：Docker 未运行

**错误信息**：
```
Cannot connect to the Docker daemon
```

**解决方案**：
- Windows/Mac: 启动 Docker Desktop
- Linux: `sudo systemctl start docker`

### 问题 2：端口被占用

**错误信息**：
```
Bind for 0.0.0.0:8000 failed: port is already allocated
```

**解决方案**：

```bash
# 查看占用端口的进程
netstat -ano | findstr :8000  # Windows
lsof -i :8000                 # Linux/Mac

# 修改端口（编辑 docker-compose.yml）
ports:
  - "9000:8000"  # 改用 9000 端口
```

### 问题 3：数据库连接失败

**错误信息**：
```
Can't connect to MySQL server
```

**解决方案**：

```bash
# 1. 检查数据库容器状态
docker-compose ps db

# 2. 查看数据库日志
docker-compose logs db

# 3. 等待数据库完全启动（约 15 秒）
docker-compose logs db | grep "ready for connections"

# 4. 重启数据库容器
docker-compose restart db
```

### 问题 4：应用无法启动

**解决方案**：

```bash
# 1. 查看应用日志
docker-compose logs app

# 2. 检查环境变量
docker-compose exec app env | grep DB

# 3. 重新构建镜像
docker-compose build --no-cache
docker-compose up -d
```

### 问题 5：数据丢失

**原因**：执行了 `docker-compose down -v`

**预防措施**：
- 定期备份数据库
- 使用 `docker-compose down`（不带 `-v`）停止服务
- 重要数据额外备份到宿主机

## 📊 性能优化

### 1. 调整 MySQL 配置

创建 `mysql.cnf`：

```ini
[mysqld]
# 连接数
max_connections=200

# 缓冲池大小（根据可用内存调整）
innodb_buffer_pool_size=512M

# 日志文件大小
innodb_log_file_size=128M

# 查询缓存
query_cache_size=64M
query_cache_type=1
```

在 `docker-compose.yml` 中挂载：

```yaml
db:
  volumes:
    - mysql-data:/var/lib/mysql
    - ./mysql.cnf:/etc/mysql/conf.d/custom.cnf
```

### 2. 限制容器资源

编辑 `docker-compose.yml`：

```yaml
app:
  deploy:
    resources:
      limits:
        cpus: '1.0'
        memory: 1G
      reservations:
        cpus: '0.5'
        memory: 512M

db:
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 2G
      reservations:
        cpus: '1.0'
        memory: 1G
```

### 3. 启用日志轮转

```yaml
app:
  logging:
    driver: "json-file"
    options:
      max-size: "10m"
      max-file: "3"
```

## 🌐 生产环境部署

### 使用 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    client_max_body_size 50M;
}
```

### 配置 HTTPS

```bash
# 使用 Let's Encrypt
sudo certbot --nginx -d your-domain.com
```

### 设置自动启动

```bash
# 创建 systemd 服务
sudo nano /etc/systemd/system/imgbb-gallery.service
```

```ini
[Unit]
Description=ImgBB Gallery
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/path/to/imgbb-uploader-python
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down

[Install]
WantedBy=multi-user.target
```

```bash
# 启用服务
sudo systemctl enable imgbb-gallery
sudo systemctl start imgbb-gallery
```

## 📝 总结

### 启动流程

```bash
# 1. 配置环境变量
cp .env.example .env && nano .env

# 2. 启动服务
docker-compose up -d

# 3. 等待 MySQL 启动
sleep 15

# 4. 初始化数据库
docker-compose exec app python scripts/init_db.py

# 5. 访问应用
# http://localhost:8000/static/index.html
```

### 常用命令速查

| 操作 | 命令 |
|------|------|
| 启动服务 | `docker-compose up -d` |
| 停止服务 | `docker-compose down` |
| 查看日志 | `docker-compose logs -f` |
| 重启服务 | `docker-compose restart` |
| 查看状态 | `docker-compose ps` |
| 进入容器 | `docker-compose exec app bash` |
| 备份数据库 | `docker-compose exec db mysqldump -u root -p imgbb_albums > backup.sql` |
| 更新应用 | `docker-compose up -d --build` |

### 注意事项

- ✅ 首次启动需要等待 MySQL 完全启动（约 15 秒）
- ✅ 停止服务使用 `docker-compose down`（不带 `-v`）以保留数据
- ✅ 定期备份数据库
- ✅ 生产环境建议使用 Nginx 反向代理和 HTTPS
- ✅ 监控容器资源使用情况

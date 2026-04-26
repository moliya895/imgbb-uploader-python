# 部署文档

本文档介绍如何在开发环境和生产环境中部署 FastAPI ImgBB Gallery 应用。

## 目录

- [开发环境部署](#开发环境部署)
- [生产环境部署](#生产环境部署)
- [Nginx 反向代理配置](#nginx-反向代理配置)
- [HTTPS 配置](#https-配置)
- [常见问题](#常见问题)

## 开发环境部署

### 方式 1: 直接运行

#### 1. 安装依赖

```bash
pip install -r requirements.txt
```

#### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
IMGBB_API_KEY=your_api_key_here
DATABASE_URL=sqlite:///imgbb_albums.db
CORS_ORIGINS=http://localhost:8000
LOG_LEVEL=info
```

#### 3. 初始化数据库

```bash
python init_db.py
```

#### 4. 启动服务器

```bash
python start_server.py
```

或使用 uvicorn：

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 5. 访问应用

- 主页: http://localhost:8000/static/index.html
- API 文档: http://localhost:8000/docs

### 方式 2: Docker Compose

#### 1. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
IMGBB_API_KEY=your_api_key_here
MYSQL_ROOT_PASSWORD=root_password
MYSQL_PASSWORD=imgbb_password
CORS_ORIGINS=http://localhost:8000
LOG_LEVEL=info
```

#### 2. 启动服务

```bash
docker-compose up -d
```

#### 3. 初始化数据库

```bash
docker-compose exec app python init_db.py
```

#### 4. 查看日志

```bash
docker-compose logs -f app
```

#### 5. 停止服务

```bash
docker-compose down
```

## 生产环境部署

### 使用 Docker Compose（推荐）

#### 1. 准备服务器

- 操作系统: Ubuntu 20.04+ / CentOS 8+
- 内存: 至少 2GB
- 磁盘: 至少 20GB
- 安装 Docker 和 Docker Compose

#### 2. 克隆项目

```bash
git clone <repository-url>
cd imgbb-gallery-web
```

#### 3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件（生产环境配置）：

```env
# ImgBB API
IMGBB_API_KEY=your_production_api_key

# MySQL 配置
MYSQL_ROOT_PASSWORD=strong_root_password_here
MYSQL_PASSWORD=strong_user_password_here

# CORS 配置（替换为你的域名）
CORS_ORIGINS=https://yourdomain.com

# 日志级别
LOG_LEVEL=warning
```

#### 4. 启动生产环境服务

```bash
docker-compose -f docker-compose.prod.yml up -d
```

#### 5. 初始化数据库

```bash
docker-compose -f docker-compose.prod.yml exec app python init_db.py
```

#### 6. 验证服务

```bash
# 检查容器状态
docker-compose -f docker-compose.prod.yml ps

# 检查健康状态
curl http://localhost:8000/health
```

#### 7. 查看日志

```bash
docker-compose -f docker-compose.prod.yml logs -f app
```

## Nginx 反向代理配置

### 安装 Nginx

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nginx

# CentOS/RHEL
sudo yum install nginx
```

### 配置 Nginx

创建配置文件 `/etc/nginx/sites-available/imgbb-gallery`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # 日志
    access_log /var/log/nginx/imgbb-gallery-access.log;
    error_log /var/log/nginx/imgbb-gallery-error.log;

    # 客户端最大上传大小
    client_max_body_size 50M;

    # 代理到 FastAPI 应用
    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket 支持（如果需要）
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

        # 超时设置
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # 静态文件缓存
    location /static/ {
        proxy_pass http://localhost:8000/static/;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }
}
```

### 启用配置

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/imgbb-gallery /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

## HTTPS 配置

### 使用 Let's Encrypt（免费 SSL 证书）

#### 1. 安装 Certbot

```bash
# Ubuntu/Debian
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install certbot python3-certbot-nginx
```

#### 2. 获取 SSL 证书

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

按照提示完成配置。

#### 3. 自动续期

Certbot 会自动配置定时任务续期证书。验证：

```bash
sudo certbot renew --dry-run
```

#### 4. 更新后的 Nginx 配置

Certbot 会自动更新配置，添加 HTTPS 支持：

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL 证书
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # 其他配置同上...
}

# HTTP 重定向到 HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

## 数据备份

### 备份 MySQL 数据库

```bash
# 手动备份
docker-compose exec db mysqldump -u root -p imgbb_gallery > backup_$(date +%Y%m%d).sql

# 定时备份（添加到 crontab）
0 2 * * * cd /path/to/project && docker-compose exec -T db mysqldump -u root -pYOUR_PASSWORD imgbb_gallery > backups/backup_$(date +\%Y\%m\%d).sql
```

### 恢复数据库

```bash
docker-compose exec -T db mysql -u root -p imgbb_gallery < backup_20240101.sql
```

## 监控和维护

### 查看应用日志

```bash
# 实时日志
docker-compose logs -f app

# 最近 100 行
docker-compose logs --tail=100 app
```

### 查看数据库日志

```bash
docker-compose logs -f db
```

### 重启服务

```bash
# 重启应用
docker-compose restart app

# 重启数据库
docker-compose restart db

# 重启所有服务
docker-compose restart
```

### 更新应用

```bash
# 拉取最新代码
git pull

# 重新构建并启动
docker-compose -f docker-compose.prod.yml up -d --build
```

## 常见问题

### 1. 端口被占用

如果 8000 或 3306 端口被占用，修改 `docker-compose.yml` 中的端口映射：

```yaml
ports:
  - "8001:8000"  # 将 8000 改为 8001
```

### 2. 数据库连接失败

检查 MySQL 容器是否正常运行：

```bash
docker-compose ps
docker-compose logs db
```

### 3. 图片上传失败

检查 ImgBB API 密钥是否正确配置：

```bash
docker-compose exec app env | grep IMGBB_API_KEY
```

### 4. CORS 错误

确保 `CORS_ORIGINS` 包含前端域名：

```env
CORS_ORIGINS=https://yourdomain.com,http://localhost:8000
```

### 5. 磁盘空间不足

清理 Docker 未使用的资源：

```bash
docker system prune -a
```

## 性能优化

### 1. 数据库优化

编辑 `docker-compose.yml`，添加 MySQL 配置：

```yaml
db:
  command: --default-authentication-plugin=mysql_native_password --max_connections=200
```

### 2. 应用优化

增加 Uvicorn 工作进程数：

```yaml
app:
  command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### 3. Nginx 缓存

添加缓存配置到 Nginx：

```nginx
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=1g inactive=60m;

location /api/ {
    proxy_cache my_cache;
    proxy_cache_valid 200 5m;
    # ...
}
```

## 安全建议

1. **使用强密码**: 为 MySQL root 和用户设置强密码
2. **限制数据库访问**: 不要将 MySQL 端口暴露到公网
3. **定期更新**: 保持 Docker 镜像和系统包最新
4. **配置防火墙**: 只开放必要的端口（80, 443）
5. **启用 HTTPS**: 使用 SSL/TLS 加密通信
6. **备份数据**: 定期备份数据库和日志
7. **监控日志**: 定期检查应用和 Nginx 日志

## 总结

本文档介绍了 FastAPI ImgBB Gallery 应用的完整部署流程，包括开发环境、生产环境、Nginx 配置和 HTTPS 设置。按照步骤操作即可成功部署应用。

# Docker 使用指南

## 📋 配置说明

本项目使用 Docker 容器化部署 FastAPI 应用，**数据库使用本地 MySQL（3306 端口）**。

### 架构

```
┌─────────────────────────────────────┐
│  Docker 容器                         │
│  ┌───────────────────────────────┐  │
│  │  FastAPI 应用 (端口 8000)     │  │
│  │  - 热重载开发模式              │  │
│  │  - 代码 Volume 挂载            │  │
│  └───────────────────────────────┘  │
│              ↓                       │
└──────────────┼───────────────────────┘
               ↓
    ┌──────────────────────┐
    │  本地 MySQL (3306)   │
    │  - 宿主机运行         │
    │  - 不在容器内         │
    └──────────────────────┘
```

## 🚀 快速开始

### 前置条件

1. ✅ Docker Desktop 已安装并运行
2. ✅ 本地 MySQL 已运行在 3306 端口
3. ✅ 数据库 `imgbb_albums` 已创建

### 一键启动

```bash
# Windows
scripts\docker-start.bat

# Linux/Mac
docker-compose up -d --build
```

### 访问应用

- **Web 界面**: http://localhost:8000/static/gallery.html
- **API 文档**: http://localhost:8000/docs
- **健康检查**: http://localhost:8000/health

## 🔧 开发模式特性

### 热重载（Hot Reload）

修改代码后**无需重新构建镜像**：

#### 前端修改（立即生效）
```bash
# 修改 static/gallery.html
# 刷新浏览器即可看到变化
```

#### 后端修改（自动重启）
```bash
# 修改 app/main.py 或其他 Python 文件
# uvicorn 会自动检测并重启（1-2秒）
```

#### 脚本修改（立即生效）
```bash
# 修改 scripts/ 目录下的文件
# 直接在容器内执行即可
```

### Volume 挂载说明

```yaml
volumes:
  - ./logs:/app/logs              # 日志文件
  - ./static:/app/static          # 前端文件（热更新）
  - ./app:/app/app                # 后端代码（热更新）
  - ./scripts:/app/scripts        # 脚本文件
```

## 📝 常用命令

### 启动和停止

```bash
# 启动（首次或重新构建）
docker-compose up -d --build

# 启动（不重新构建）
docker-compose up -d

# 停止
docker-compose down

# 重启
docker-compose restart
```

### 查看日志

```bash
# 查看所有日志
docker-compose logs -f

# 查看应用日志
docker-compose logs -f app

# 查看最近 100 行
docker-compose logs --tail=100 app
```

### 进入容器

```bash
# 进入应用容器
docker exec -it imgbb-gallery-app bash

# 在容器内执行命令
docker exec imgbb-gallery-app python scripts/init_db.py
```

### 清理和重置

```bash
# 停止并删除容器
docker-compose down

# 删除容器和镜像
docker-compose down --rmi all

# 完全清理（包括 volumes）
docker-compose down -v
```

## 🔄 更新流程

### 场景 1：修改前端代码

```bash
# 1. 修改 static/gallery.html
# 2. 刷新浏览器
# ✅ 无需任何操作
```

### 场景 2：修改后端代码

```bash
# 1. 修改 app/main.py
# 2. 等待 1-2 秒（uvicorn 自动重启）
# ✅ 无需任何操作
```

### 场景 3：修改依赖（requirements.txt）

```bash
# 需要重新构建镜像
docker-compose up -d --build
```

### 场景 4：修改 Dockerfile 或 docker-compose.yml

```bash
# 需要重新构建镜像
docker-compose down
docker-compose up -d --build
```

## ⚙️ 配置文件说明

### docker-compose.yml

```yaml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: imgbb-gallery-app
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=${DATABASE_URL}        # 从 .env 读取
      - IMGBB_API_KEY=${IMGBB_API_KEY}
    volumes:
      - ./app:/app/app                      # 代码热更新
      - ./static:/app/static
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    network_mode: "host"                    # 使用宿主机网络访问本地 MySQL
```

### .env 配置

```env
# ImgBB API Key
IMGBB_API_KEY=your_api_key_here

# 数据库配置
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=imgbb_albums
DB_USER=root
DB_PASSWORD=your_password

# Docker 数据库连接字符串
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/imgbb_albums?charset=utf8mb4

# CORS 配置
CORS_ORIGINS=http://localhost:8000

# 日志级别
LOG_LEVEL=info
```

## 🐛 故障排查

### 问题 1：容器无法连接 MySQL

**症状**：
```
sqlalchemy.exc.OperationalError: (pymysql.err.OperationalError) (2003, "Can't connect to MySQL server")
```

**解决方案**：
```bash
# 1. 检查 MySQL 是否运行
netstat -ano | findstr ":3306"

# 2. 检查 .env 中的数据库配置
# 3. 确认 network_mode: "host" 已配置
```

### 问题 2：代码修改不生效

**症状**：修改代码后没有变化

**解决方案**：
```bash
# 1. 检查 volumes 是否正确挂载
docker-compose config

# 2. 检查 uvicorn 是否开启 --reload
docker-compose logs app | grep reload

# 3. 重启容器
docker-compose restart
```

### 问题 3：端口 8000 被占用

**症状**：
```
Error starting userland proxy: listen tcp4 0.0.0.0:8000: bind: address already in use
```

**解决方案**：
```bash
# Windows
netstat -ano | findstr ":8000"
taskkill /PID <进程ID> /F

# Linux/Mac
lsof -i :8000
kill -9 <进程ID>
```

### 问题 4：Docker 构建失败

**症状**：构建镜像时出错

**解决方案**：
```bash
# 1. 清理 Docker 缓存
docker system prune -a

# 2. 重新构建
docker-compose build --no-cache

# 3. 检查 Dockerfile 语法
```

## 📊 性能监控

### 查看容器资源使用

```bash
# 实时监控
docker stats imgbb-gallery-app

# 查看容器详情
docker inspect imgbb-gallery-app
```

### 查看日志文件大小

```bash
# Windows
dir logs

# Linux/Mac
du -sh logs/*
```

## 🔒 安全建议

1. **不要提交 .env 文件到 Git**
   ```bash
   # .gitignore 中已包含
   .env
   ```

2. **使用强密码**
   ```env
   DB_PASSWORD=使用复杂密码
   ```

3. **限制 CORS 来源**
   ```env
   CORS_ORIGINS=http://localhost:8000,https://yourdomain.com
   ```

## 📚 相关文档

- [Docker 官方文档](https://docs.docker.com/)
- [FastAPI 部署指南](https://fastapi.tiangolo.com/deployment/)
- [MySQL Docker 镜像](https://hub.docker.com/_/mysql)

## 💡 最佳实践

1. ✅ 开发环境使用 Volume 挂载（热更新）
2. ✅ 定期清理 Docker 缓存和未使用的镜像
3. ✅ 使用 `.env` 文件管理环境变量
4. ✅ 定期备份数据库
5. ✅ 查看日志排查问题

## 🎯 总结

- **开发模式**：代码热更新，无需重新构建
- **本地 MySQL**：使用宿主机 MySQL，不在容器内
- **快速迭代**：修改代码立即生效
- **简单管理**：一键启动/停止/重启

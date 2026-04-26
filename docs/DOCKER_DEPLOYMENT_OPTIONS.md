# Docker 部署方案选择指南

## 📋 部署方案对比

本项目提供两种 Docker 部署方案，根据你的环境选择合适的方案。

| 方案 | 适用场景 | MySQL 位置 | 端口占用 | 启动脚本 |
|------|---------|-----------|---------|---------|
| **方案 1：复用现有 MySQL** | 已有 MySQL 容器运行在 3306 | 宿主机 localhost:3306 | 只占用 8000 | `docker-start.bat` |
| **方案 2：独立 MySQL** | 需要独立的 MySQL 实例 | Docker 容器 (映射到 3307) | 占用 3307 和 8000 | `docker-start-standalone.bat` |

---

## 🎯 方案 1：复用现有 MySQL（推荐）

### 适用场景

- ✅ 你已经有 MySQL 容器运行在 3306 端口
- ✅ 想要共享现有的 MySQL 实例
- ✅ 节省资源，避免运行多个 MySQL 容器

### 配置文件

- **Docker Compose**: `docker-compose.yml`
- **启动脚本**: `scripts/docker-start.bat`

### 前置要求

1. **MySQL 容器正在运行**

```bash
# 检查 MySQL 容器
docker ps | findstr mysql

# 检查 3306 端口
netstat -ano | findstr :3306
```

2. **MySQL 中已创建数据库**

```bash
# 进入你的 MySQL 容器
docker exec -it <你的mysql容器名> mysql -u root -p

# 创建数据库
CREATE DATABASE IF NOT EXISTS imgbb_albums CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 配置步骤

1. **编辑 `.env` 文件**

```env
# ImgBB API 密钥
IMGBB_API_KEY=你的密钥

# 数据库连接（连接到宿主机的 MySQL）
DATABASE_URL=mysql+pymysql://root:你的密码@localhost:3306/imgbb_albums?charset=utf8mb4

# 或者使用分离配置
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=imgbb_albums
DB_USER=root
DB_PASSWORD=你的密码
```

2. **启动应用**

```bash
# Windows
scripts\docker-start.bat

# 或手动启动
docker-compose up -d
```

3. **初始化数据库表**

```bash
docker-compose exec app python scripts/init_db.py
```

### 工作原理

```
┌─────────────────────────────────────┐
│         宿主机 (Host)                │
│                                     │
│  ┌──────────────┐  ┌─────────────┐ │
│  │ MySQL 容器   │  │ 应用容器     │ │
│  │ (3306)      │◄─┤ (host网络)  │ │
│  └──────────────┘  └─────────────┘ │
│                                     │
└─────────────────────────────────────┘
```

- 应用容器使用 `network_mode: "host"`
- 直接访问宿主机的 `localhost:3306`
- 无需创建 Docker 网络

### 优点

- ✅ 共享现有 MySQL，节省资源
- ✅ 统一管理数据库
- ✅ 配置简单

### 缺点

- ❌ 依赖外部 MySQL 容器
- ❌ 需要手动创建数据库

---

## 🔧 方案 2：独立 MySQL 容器

### 适用场景

- ✅ 需要完全独立的部署
- ✅ 不想影响现有 MySQL
- ✅ 测试或开发环境

### 配置文件

- **Docker Compose**: `docker-compose.standalone.yml`
- **启动脚本**: `scripts/docker-start-standalone.bat`

### 配置步骤

1. **编辑 `.env` 文件**

```env
# ImgBB API 密钥
IMGBB_API_KEY=你的密钥

# 数据库配置（独立 MySQL）
DB_NAME=imgbb_albums
DB_USER=root
DB_PASSWORD=设置一个强密码
```

2. **启动应用**

```bash
# Windows
scripts\docker-start-standalone.bat

# 或手动启动
docker-compose -f docker-compose.standalone.yml up -d
```

3. **自动初始化**

启动脚本会自动初始化数据库，无需手动操作。

### 工作原理

```
┌─────────────────────────────────────┐
│         宿主机 (Host)                │
│                                     │
│  ┌──────────────┐  ┌─────────────┐ │
│  │ MySQL 容器   │  │ 应用容器     │ │
│  │ (3307→3306) │◄─┤ (bridge网络)│ │
│  └──────────────┘  └─────────────┘ │
│         ▲                           │
│         │ Docker 内部网络           │
└─────────┼───────────────────────────┘
          │
    宿主机可通过 3307 访问
```

- 创建独立的 MySQL 容器
- MySQL 映射到 3307 端口（避免冲突）
- 应用和数据库在同一 Docker 网络中通信
- 数据存储在 Docker 卷中

### 优点

- ✅ 完全独立，不影响现有服务
- ✅ 一键启动，自动初始化
- ✅ 数据持久化

### 缺点

- ❌ 占用额外资源（多一个 MySQL 容器）
- ❌ 需要管理额外的容器

---

## 🚀 快速决策指南

### 我应该选择哪个方案？

**选择方案 1（复用 MySQL）如果：**
- 你已经有 MySQL 容器在运行
- 你想节省系统资源
- 你熟悉 MySQL 管理

**选择方案 2（独立 MySQL）如果：**
- 你想要完全独立的部署
- 你不想配置现有 MySQL
- 你需要快速测试

---

## 📝 常见问题

### Q1: 如何从方案 1 切换到方案 2？

```bash
# 1. 停止方案 1
docker-compose down

# 2. 启动方案 2
scripts\docker-start-standalone.bat
```

### Q2: 如何从方案 2 切换到方案 1？

```bash
# 1. 停止方案 2
docker-compose -f docker-compose.standalone.yml down

# 2. 确保宿主机 MySQL 运行
docker ps | findstr mysql

# 3. 在 MySQL 中创建数据库
docker exec -it <mysql容器> mysql -u root -p
CREATE DATABASE imgbb_albums;

# 4. 启动方案 1
scripts\docker-start.bat
```

### Q3: 两个方案可以同时运行吗？

可以，但需要修改应用端口：

```yaml
# 方案 1 使用 8000
# 方案 2 修改为 8001
app:
  ports:
    - "8001:8000"
```

### Q4: 如何访问独立 MySQL（方案 2）？

```bash
# 从宿主机访问（3307 端口）
mysql -h 127.0.0.1 -P 3307 -u root -p

# 或使用 Docker
docker-compose -f docker-compose.standalone.yml exec db mysql -u root -p
```

### Q5: 数据会丢失吗？

**方案 1**：数据存储在宿主机 MySQL 中，不会丢失

**方案 2**：数据存储在 Docker 卷中，除非执行：
```bash
docker-compose -f docker-compose.standalone.yml down -v  # -v 会删除数据卷
```

---

## 🔄 迁移数据

### 从方案 1 迁移到方案 2

```bash
# 1. 导出数据（方案 1）
docker exec <你的mysql容器> mysqldump -u root -p imgbb_albums > backup.sql

# 2. 启动方案 2
scripts\docker-start-standalone.bat

# 3. 导入数据
docker-compose -f docker-compose.standalone.yml exec -T db mysql -u root -p imgbb_albums < backup.sql
```

### 从方案 2 迁移到方案 1

```bash
# 1. 导出数据（方案 2）
docker-compose -f docker-compose.standalone.yml exec db mysqldump -u root -p imgbb_albums > backup.sql

# 2. 导入到宿主机 MySQL
docker exec -i <你的mysql容器> mysql -u root -p imgbb_albums < backup.sql

# 3. 启动方案 1
scripts\docker-start.bat
```

---

## 📊 性能对比

| 指标 | 方案 1（复用） | 方案 2（独立） |
|------|--------------|--------------|
| 内存占用 | ~200MB | ~700MB |
| 启动时间 | ~5秒 | ~20秒 |
| 磁盘占用 | 共享 | +500MB |
| 网络延迟 | 极低（host网络） | 低（bridge网络） |

---

## 🎯 推荐配置

### 开发环境

**推荐方案 2（独立 MySQL）**
- 快速启动，无需配置
- 完全隔离，不影响其他项目
- 方便测试和重置

### 生产环境

**推荐方案 1（复用 MySQL）**
- 统一管理数据库
- 节省资源
- 便于备份和监控

---

## 📞 获取帮助

如果遇到问题：

1. 查看日志：
   ```bash
   # 方案 1
   docker-compose logs -f app
   
   # 方案 2
   docker-compose -f docker-compose.standalone.yml logs -f
   ```

2. 检查容器状态：
   ```bash
   docker ps -a
   ```

3. 查看详细文档：
   - [Docker 快速启动](./DOCKER_QUICK_START.md)
   - [Docker 使用指南](./DOCKER_GUIDE.md)

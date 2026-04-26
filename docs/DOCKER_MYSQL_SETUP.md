# Docker + 本地 MySQL 配置指南

## 问题说明

Docker 容器需要连接到宿主机的 MySQL 数据库，但是 `host.docker.internal` 在不同系统上的支持情况不同：

- ✅ **Windows (Docker Desktop)**: 支持 `host.docker.internal`
- ✅ **macOS (Docker Desktop)**: 支持 `host.docker.internal`
- ❌ **Linux**: 不支持 `host.docker.internal`（需要使用其他方法）

## 解决方案

### 方案 1：Windows/Mac 用户（推荐）

使用 `host.docker.internal`（已配置）：

```yaml
environment:
  - DATABASE_URL=mysql+pymysql://root:password@host.docker.internal:3306/imgbb_albums?charset=utf8mb4

extra_hosts:
  - "host.docker.internal:host-gateway"
```

**启动步骤**：

```bash
# 1. 确保本地 MySQL 正在运行
# Windows: 检查服务
services.msc

# 2. 确保 MySQL 允许远程连接
# 编辑 my.ini 或 my.cnf，确保：
bind-address = 0.0.0.0

# 3. 重启 MySQL 服务

# 4. 启动 Docker 容器
docker-compose down
docker-compose up -d --build

# 5. 查看日志
docker logs -f imgbb-gallery-app
```

### 方案 2：Linux 用户

使用宿主机的 Docker 网桥 IP（通常是 `172.17.0.1`）：

**修改 `docker-compose.yml`**：

```yaml
environment:
  # 使用 Docker 网桥 IP
  - DATABASE_URL=mysql+pymysql://root:password@172.17.0.1:3306/imgbb_albums?charset=utf8mb4
```

**或者使用宿主机的实际 IP**：

```bash
# 1. 查找宿主机 IP
ip addr show docker0 | grep inet

# 2. 修改 docker-compose.yml
environment:
  - DATABASE_URL=mysql+pymysql://root:password@<宿主机IP>:3306/imgbb_albums?charset=utf8mb4
```

### 方案 3：使用 network_mode: host（Linux 推荐）

**修改 `docker-compose.yml`**：

```yaml
services:
  app:
    # ... 其他配置 ...
    network_mode: "host"  # 使用宿主机网络
    environment:
      # 直接使用 localhost
      - DATABASE_URL=mysql+pymysql://root:password@localhost:3306/imgbb_albums?charset=utf8mb4
```

**注意**：使用 `network_mode: host` 时，`ports` 配置会被忽略。

## MySQL 配置检查

### 1. 检查 MySQL 是否运行

```bash
# Windows
netstat -ano | findstr :3306

# Linux/Mac
netstat -tuln | grep 3306
```

### 2. 检查 MySQL 绑定地址

```bash
# 查看 MySQL 配置
mysql -u root -p -e "SHOW VARIABLES LIKE 'bind_address';"

# 应该显示：
# +---------------+---------+
# | Variable_name | Value   |
# +---------------+---------+
# | bind_address  | 0.0.0.0 |
# +---------------+---------+
```

如果显示 `127.0.0.1`，需要修改配置：

**Windows**: `C:\ProgramData\MySQL\MySQL Server 8.0\my.ini`
**Linux**: `/etc/mysql/my.cnf` 或 `/etc/my.cnf`
**Mac**: `/usr/local/etc/my.cnf`

```ini
[mysqld]
bind-address = 0.0.0.0
```

然后重启 MySQL。

### 3. 检查防火墙

```bash
# Windows: 允许 3306 端口
netsh advfirewall firewall add rule name="MySQL" dir=in action=allow protocol=TCP localport=3306

# Linux: 允许 3306 端口
sudo ufw allow 3306/tcp
```

### 4. 测试连接

从容器内测试连接：

```bash
# 进入容器
docker exec -it imgbb-gallery-app bash

# 测试 MySQL 连接
python -c "
import pymysql
try:
    conn = pymysql.connect(
        host='host.docker.internal',  # 或 172.17.0.1
        user='root',
        password='ruoyi123',
        database='imgbb_albums'
    )
    print('✅ MySQL 连接成功！')
    conn.close()
except Exception as e:
    print(f'❌ MySQL 连接失败: {e}')
"
```

## 完整启动流程

### 1. 准备工作

```bash
# 1. 确保 .env 文件配置正确
cat .env

# 应该包含：
# DB_USER=root
# DB_PASSWORD=ruoyi123
# DB_NAME=imgbb_albums
# IMGBB_API_KEY=your_api_key

# 2. 确保 MySQL 数据库存在
mysql -u root -p
CREATE DATABASE IF NOT EXISTS imgbb_albums CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 2. 启动容器

```bash
# 停止旧容器
docker-compose down

# 重新构建并启动
docker-compose up -d --build

# 查看日志
docker logs -f imgbb-gallery-app
```

### 3. 验证

```bash
# 1. 检查容器状态
docker ps

# 2. 测试健康检查
curl http://localhost:8000/api/health

# 3. 测试 API
curl http://localhost:8000/api/stats

# 4. 访问前端
# 浏览器打开: http://localhost:8000/static/gallery.html
```

## 常见错误和解决方案

### 错误 1: Network is unreachable

```
OSError: [Errno 101] Network is unreachable
```

**原因**: Linux 系统不支持 `host.docker.internal`

**解决方案**: 使用方案 2 或方案 3

### 错误 2: Connection refused

```
pymysql.err.OperationalError: (2003, "Can't connect to MySQL server")
```

**原因**: MySQL 未运行或未监听 0.0.0.0

**解决方案**: 
1. 启动 MySQL
2. 修改 `bind-address = 0.0.0.0`
3. 重启 MySQL

### 错误 3: Access denied

```
pymysql.err.OperationalError: (1045, "Access denied for user 'root'@'...'")
```

**原因**: 用户名或密码错误

**解决方案**: 检查 `.env` 文件中的 `DB_USER` 和 `DB_PASSWORD`

### 错误 4: Unknown database

```
pymysql.err.OperationalError: (1049, "Unknown database 'imgbb_albums'")
```

**原因**: 数据库不存在

**解决方案**: 
```bash
mysql -u root -p
CREATE DATABASE imgbb_albums CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 卷映射说明

当前配置的卷映射：

```yaml
volumes:
  - ./logs:/app/logs          # 日志文件 → 本地 logs 目录
  - ./static:/app/static      # 静态文件 → 本地 static 目录
  - ./app:/app/app            # 后端代码 → 本地 app 目录
  - ./scripts:/app/scripts    # 脚本文件 → 本地 scripts 目录
  - ./data:/app/data          # 数据文件 → 本地 data 目录
```

**好处**：
- ✅ 代码修改立即生效（热更新）
- ✅ 日志文件在本地可查看
- ✅ 数据持久化在本地
- ✅ 容器删除后数据不丢失

## 推荐配置（根据系统选择）

### Windows/Mac 用户

使用当前配置（`host.docker.internal`）即可。

### Linux 用户

修改 `docker-compose.yml`：

```yaml
services:
  app:
    # ... 其他配置保持不变 ...
    network_mode: "host"
    environment:
      - DATABASE_URL=mysql+pymysql://${DB_USER}:${DB_PASSWORD}@localhost:3306/${DB_NAME}?charset=utf8mb4
      # 其他环境变量...
```

然后：

```bash
docker-compose down
docker-compose up -d --build
```

## 总结

1. **Windows/Mac**: 使用 `host.docker.internal` ✅
2. **Linux**: 使用 `network_mode: host` 或 `172.17.0.1` ✅
3. **卷映射**: 已配置，数据持久化到本地 ✅
4. **热更新**: 代码修改自动生效 ✅

---

**创建日期**: 2024-01-XX  
**版本**: 1.0.0

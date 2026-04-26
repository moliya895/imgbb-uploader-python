# Docker 容器连接宿主机 MySQL 指南

## 问题描述

Docker 容器内的应用无法连接到宿主机的 MySQL 数据库，错误信息：
```
Can't connect to MySQL server on 'host.docker.internal' ([Errno 101] Network is unreachable)
```

## 解决方案

### 方案 1：使用 Docker 网关 IP（推荐）

Docker 默认网关 IP 是 `172.17.0.1`，容器可以通过这个 IP 访问宿主机服务。

**docker-compose.yml 配置：**
```yaml
environment:
  - DATABASE_URL=mysql+pymysql://${DB_USER}:${DB_PASSWORD}@172.17.0.1:3306/${DB_NAME}?charset=utf8mb4
```

### 方案 2：配置 MySQL 监听所有网络接口

1. **编辑 MySQL 配置文件**（通常在 `/etc/mysql/mysql.conf.d/mysqld.cnf` 或 `/etc/my.cnf`）：

```ini
[mysqld]
bind-address = 0.0.0.0
```

2. **重启 MySQL 服务**：
```bash
sudo systemctl restart mysql
```

3. **创建允许远程连接的用户**：
```sql
-- 创建允许从 Docker 网络连接的用户
CREATE USER 'root'@'172.17.0.%' IDENTIFIED BY 'ruoyi123';
GRANT ALL PRIVILEGES ON imgbb_albums.* TO 'root'@'172.17.0.%';
FLUSH PRIVILEGES;

-- 或者允许从任何 IP 连接（不推荐用于生产环境）
CREATE USER 'root'@'%' IDENTIFIED BY 'ruoyi123';
GRANT ALL PRIVILEGES ON imgbb_albums.* TO 'root'@'%';
FLUSH PRIVILEGES;
```

### 方案 3：使用 host 网络模式

让容器直接使用宿主机的网络栈：

**docker-compose.yml 配置：**
```yaml
services:
  app:
    network_mode: "host"
    environment:
      - DATABASE_URL=mysql+pymysql://${DB_USER}:${DB_PASSWORD}@localhost:3306/${DB_NAME}?charset=utf8mb4
```

**注意**：使用 `network_mode: "host"` 时，`ports` 配置会被忽略。

### 方案 4：在 Docker Compose 中运行 MySQL

如果不想依赖宿主机的 MySQL，可以在 Docker Compose 中添加 MySQL 服务：

```yaml
services:
  mysql:
    image: mysql:8.0
    container_name: imgbb-mysql
    environment:
      MYSQL_ROOT_PASSWORD: ruoyi123
      MYSQL_DATABASE: imgbb_albums
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

  app:
    depends_on:
      - mysql
    environment:
      - DATABASE_URL=mysql+pymysql://${DB_USER}:${DB_PASSWORD}@mysql:3306/${DB_NAME}?charset=utf8mb4

volumes:
  mysql_data:
```

## 验证连接

### 1. 检查 MySQL 是否监听正确的端口

```bash
# 在宿主机上执行
sudo netstat -tlnp | grep 3306
```

应该看到类似输出：
```
tcp        0      0 0.0.0.0:3306            0.0.0.0:*               LISTEN      1234/mysqld
```

如果显示 `127.0.0.1:3306`，说明 MySQL 只监听本地回环接口，需要修改配置。

### 2. 从容器内测试连接

```bash
# 进入容器
docker exec -it imgbb-gallery-app bash

# 测试 MySQL 连接
apt-get update && apt-get install -y mysql-client
mysql -h 172.17.0.1 -u root -p
```

### 3. 检查防火墙

确保防火墙允许 Docker 网络访问 MySQL：

```bash
# Ubuntu/Debian
sudo ufw allow from 172.17.0.0/16 to any port 3306

# CentOS/RHEL
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="172.17.0.0/16" port protocol="tcp" port="3306" accept'
sudo firewall-cmd --reload
```

## 推荐配置

**当前项目使用方案 1（Docker 网关 IP）**，这是最简单且兼容性最好的方案。

如果遇到问题，按以下顺序排查：
1. 检查 MySQL 是否监听 `0.0.0.0:3306`
2. 检查 MySQL 用户权限是否允许远程连接
3. 检查防火墙规则
4. 尝试从容器内手动连接 MySQL

## 常见错误

### 错误 1：Network is unreachable
- **原因**：`host.docker.internal` 在 Linux 上不可用
- **解决**：使用 `172.17.0.1` 或 `host` 网络模式

### 错误 2：Access denied for user
- **原因**：MySQL 用户没有远程连接权限
- **解决**：执行 `GRANT ALL PRIVILEGES ON *.* TO 'root'@'172.17.0.%'`

### 错误 3：Can't connect to MySQL server
- **原因**：MySQL 只监听 `127.0.0.1`
- **解决**：修改 `bind-address = 0.0.0.0` 并重启 MySQL

## 参考资料

- [Docker 网络文档](https://docs.docker.com/network/)
- [MySQL 远程连接配置](https://dev.mysql.com/doc/refman/8.0/en/server-system-variables.html#sysvar_bind_address)

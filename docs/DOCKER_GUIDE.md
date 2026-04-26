# Docker 部署指南

## 🚀 快速启动

```bash
start-docker-enhanced.bat
```

这个脚本会：
1. ✅ 重新构建 Docker 镜像（包含 Pillow）
2. ✅ 启动容器
3. ✅ 检查应用状态

---

## 📋 手动步骤

### 1. 重新构建镜像

```bash
docker-compose build --no-cache
```

### 2. 启动容器

```bash
docker-compose up -d
```

### 3. 查看日志

```bash
docker-compose logs -f app
```

### 4. 停止容器

```bash
docker-compose down
```

---

## ⚠️ Docker 模式的限制

### 限制 1：代理配置复杂

Docker 容器内访问宿主机代理需要特殊配置：

**方法 1：使用 host.docker.internal**

编辑 `.env`：
```env
HTTP_PROXY=http://host.docker.internal:7890
HTTPS_PROXY=http://host.docker.internal:7890
```

**方法 2：使用宿主机 IP**

```env
HTTP_PROXY=http://192.168.1.100:7890
HTTPS_PROXY=http://192.168.1.100:7890
```

### 限制 2：性能开销

Docker 容器会有一定的性能开销，特别是在处理图片时。

### 限制 3：调试困难

容器内的错误调试比本地运行更困难。

---

## 💡 推荐方案

**强烈推荐使用本地启动而不是 Docker**：

```bash
start-enhanced.bat
```

**原因**：
- ✅ 代理配置简单
- ✅ 性能更好
- ✅ 调试方便
- ✅ 功能完整

---

## 🔧 Docker 代理配置

如果你坚持使用 Docker，以下是完整的代理配置方法：

### 步骤 1：确认代理软件监听所有接口

Clash 配置：
```yaml
mixed-port: 7890
allow-lan: true
bind-address: "*"
```

### 步骤 2：获取宿主机 IP

Windows:
```bash
ipconfig
```

查找 "以太网适配器" 或 "无线局域网适配器" 的 IPv4 地址。

### 步骤 3：配置环境变量

编辑 `.env`：
```env
# 使用宿主机 IP
HTTP_PROXY=http://192.168.1.100:7890
HTTPS_PROXY=http://192.168.1.100:7890

# 或使用 host.docker.internal（Windows/Mac）
# HTTP_PROXY=http://host.docker.internal:7890
# HTTPS_PROXY=http://host.docker.internal:7890
```

### 步骤 4：重新启动容器

```bash
docker-compose down
docker-compose up -d
```

---

## 🧪 测试

### 测试 1：检查容器状态

```bash
docker-compose ps
```

### 测试 2：查看日志

```bash
docker-compose logs --tail=50 app
```

### 测试 3：进入容器测试

```bash
# 进入容器
docker-compose exec app bash

# 测试代理
curl -x http://host.docker.internal:7890 https://api.ipify.org

# 测试 Python 导入
python -c "from PIL import Image; print('Pillow OK')"

# 退出容器
exit
```

---

## 📊 对比：Docker vs 本地

| 特性 | Docker | 本地启动 |
|------|--------|---------|
| 代理配置 | ⚠️ 复杂 | ✅ 简单 |
| 图片去指纹 | ✅ 支持 | ✅ 支持 |
| 随机延迟 | ✅ 支持 | ✅ 支持 |
| 性能 | ⚠️ 较慢 | ✅ 快 |
| 调试 | ⚠️ 困难 | ✅ 容易 |
| 推荐度 | ⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 🆘 常见问题

### Q1: ModuleNotFoundError: No module named 'PIL'

**原因**：Docker 镜像未包含 Pillow

**解决方法**：
```bash
# 重新构建镜像
docker-compose build --no-cache
docker-compose up -d
```

### Q2: 代理不生效

**原因**：容器无法访问宿主机代理

**解决方法**：
1. 确认代理软件允许局域网访问
2. 使用宿主机 IP 而不是 127.0.0.1
3. 或使用 `host.docker.internal`

### Q3: 上传仍然失败

**原因**：可能是代理配置问题

**解决方法**：
```bash
# 进入容器测试
docker-compose exec app bash

# 测试代理
curl -x $HTTP_PROXY https://api.ipify.org

# 如果失败，改用本地启动
exit
docker-compose down
start-enhanced.bat
```

---

## ✅ 成功标志

当你看到以下日志时，说明一切正常：

```
INFO:     Started server process [1]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

并且访问 http://localhost:8000/health 返回：
```json
{"status": "healthy"}
```

---

## 💡 最终建议

如果你遇到任何 Docker 相关的问题，**强烈建议切换到本地启动**：

```bash
# 停止 Docker
docker-compose down

# 使用本地启动
start-enhanced.bat
```

本地启动包含所有增强功能，而且更容易配置和调试！

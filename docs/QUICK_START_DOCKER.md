# Docker 快速开始

## 3 步启动应用

### 🚀 方式 1：一键部署（推荐，国内用户）

```bash
docker-setup-china.bat
```

这个脚本会自动：
- ✅ 从国内镜像源拉取镜像（阿里云 + DockerProxy 双源）
- ✅ 禁用代理避免连接问题
- ✅ 构建并启动所有服务
- ✅ 初始化数据库
- ✅ 打开 Web 界面

### 📋 方式 2：分步执行

#### 步骤 1: 配置环境变量

```bash
# 复制配置模板
cp .env.mysql .env

# 或手动编辑
# - MYSQL_ROOT_PASSWORD: 数据库 root 密码
# - MYSQL_PASSWORD: 数据库用户密码
# - IMGBB_API_KEY: ImgBB API 密钥
```

#### 步骤 2: 拉取镜像（国内用户必需）

```bash
docker-pull-images.bat
```

#### 步骤 3: 启动服务

```bash
docker-start-no-proxy.bat
```

## 访问应用

- **Web 界面**: http://localhost:8000/static/index.html
- **API 文档**: http://localhost:8000/docs

## 常用命令

```bash
# 查看日志
docker-compose logs -f

# 停止服务
docker-compose stop

# 重启服务
docker-compose restart

# 完全删除（包括数据）
docker-compose down -v
```

## 遇到问题？

### 代理错误（dial tcp 127.0.0.1:7890）

**快速解决：**
1. 打开 Docker Desktop → Settings → Resources → Proxies
2. 取消勾选 "Manual proxy configuration"
3. 点击 "Apply & Restart"
4. 重新运行 `docker-start-no-proxy.bat`

**详细方案：** 查看 [fix-docker-proxy.md](./fix-docker-proxy.md)

### 镜像拉取失败

运行镜像拉取脚本：
```bash
docker-pull-images.bat
```

### 其他问题

查看详细文档：[DOCKER_GUIDE.md](./DOCKER_GUIDE.md)

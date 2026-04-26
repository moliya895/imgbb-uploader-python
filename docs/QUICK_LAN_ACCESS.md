# 🚀 局域网访问快速参考

## 📱 访问地址

### 本机
```
http://localhost:8000/static/gallery.html
```

### 手机/平板/其他电脑
```
http://192.168.1.131:8000/static/gallery.html
```

---

## ⚡ 快速配置（3 步）

### 1️⃣ 配置防火墙
```powershell
# 以管理员身份运行
.\scripts\allow-lan-access.ps1
```

### 2️⃣ 测试连接
```powershell
.\scripts\test-lan-access.ps1
```

### 3️⃣ 访问应用
在手机浏览器输入：`http://192.168.1.131:8000/static/gallery.html`

---

## ✅ 检查清单

- [ ] Docker 容器运行中
- [ ] 防火墙规则已添加
- [ ] 设备在同一 WiFi
- [ ] 使用正确的 IP 地址

---

## 🔧 常用命令

```powershell
# 查看本机 IP
ipconfig | findstr "IPv4"

# 检查容器状态
docker ps

# 测试连接
curl http://192.168.1.131:8000/health

# 重启容器
docker compose restart
```

---

## 📚 详细文档

- [完整配置指南](docs/LAN_ACCESS_GUIDE.md)
- [配置总结](docs/LAN_ACCESS_SUMMARY.md)
- [故障排查](docs/MYSQL_DOCKER_CONNECTION.md)

---

**提示**：首次配置需要管理员权限，之后可以直接访问！

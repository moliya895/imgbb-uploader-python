# 🚀 VM 快速开始

## Windows VM

### 1. 运行部署脚本
```bash
vm-setup.bat
```

### 2. 启动应用
```bash
start-enhanced.bat
```

### 3. 访问应用
在宿主机浏览器中访问：
```
http://<VM的IP地址>:8000/static/gallery.html
```

---

## Linux VM (Ubuntu/Debian)

### 1. 运行部署脚本
```bash
chmod +x vm-setup.sh
./vm-setup.sh
```

### 2. 启动应用
```bash
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. 访问应用
在宿主机浏览器中访问：
```
http://<VM的IP地址>:8000/static/gallery.html
```

---

## 🔍 查看 VM IP 地址

### Windows
```bash
ipconfig
```

### Linux
```bash
ip addr show
# 或
hostname -I
```

---

## 🔧 网络配置

### 推荐：桥接模式

1. 虚拟机设置 → 网络 → 桥接模式
2. VM 会获得局域网 IP（如 192.168.1.100）
3. 直接访问：`http://192.168.1.100:8000`

### 备选：NAT + 端口转发

1. 虚拟机设置 → 网络 → NAT
2. 配置端口转发：主机 8000 → 虚拟机 8000
3. 访问：`http://localhost:8000`

---

## 🎯 完整功能

VM 中运行的应用包含所有增强功能：
- ✅ 图片指纹清除
- ✅ 随机延迟
- ✅ 浏览器伪装
- ✅ 代理支持

---

## 💡 最佳实践

### 1. 使用全新 VM
- 创建全新的虚拟机
- 不要从旧 VM 克隆

### 2. 配置代理
```bash
# 在 .env 中配置
HTTP_PROXY=http://192.168.1.1:7890
HTTPS_PROXY=http://192.168.1.1:7890
```
（192.168.1.1 是宿主机 IP）

### 3. 注册新账号
- 在 VM 的浏览器中注册
- 使用新的邮箱
- 获取新的 API Key

---

## 🆘 常见问题

### Q: 宿主机无法访问 VM

**解决方法**：
1. 检查 VM 网络模式（使用桥接）
2. 检查防火墙
3. 确认应用监听 `0.0.0.0`

### Q: VM 无法访问外网

**解决方法**：
1. 检查 VM 网络设置
2. 确认宿主机网络正常
3. 重启 VM

---

## 📖 详细文档

查看完整指南：`VM_DEPLOYMENT_GUIDE.md`

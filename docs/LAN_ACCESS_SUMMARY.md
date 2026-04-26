# 局域网访问配置总结

## 📱 快速开始

### 1. 配置防火墙（必需）

**以管理员身份运行 PowerShell**，然后执行：

```powershell
cd D:\xiangmu\git\imgbb-uploader-python
.\scripts\allow-lan-access.ps1
```

### 2. 测试连接

```powershell
.\scripts\test-lan-access.ps1
```

### 3. 访问地址

**本机访问：**
```
http://localhost:8000/static/gallery.html
```

**局域网访问（手机、平板、其他电脑）：**
```
http://192.168.1.131:8000/static/gallery.html
```

## ✅ 已完成的配置

### 1. Docker Compose 配置
- ✅ 修改数据库连接地址为 `172.17.0.1`（Docker 网关）
- ✅ 配置 CORS 允许局域网访问
- ✅ 容器已重启并正常运行

### 2. 环境变量配置
- ✅ 更新 `.env` 文件中的 CORS 配置
- ✅ 添加局域网 IP 到允许列表

### 3. 创建的脚本和文档
- ✅ `scripts/allow-lan-access.ps1` - 配置防火墙规则
- ✅ `scripts/test-lan-access.ps1` - 测试局域网访问
- ✅ `docs/LAN_ACCESS_GUIDE.md` - 详细配置指南
- ✅ `docs/MYSQL_DOCKER_CONNECTION.md` - MySQL 连接故障排查

### 4. 验证结果
- ✅ 数据库连接成功
- ✅ 应用健康检查通过
- ✅ 本机访问正常
- ✅ 局域网 IP 访问正常

## 🔧 配置详情

### CORS 配置
```env
CORS_ORIGINS=http://localhost:8000,http://192.168.1.131:8000
```

### 数据库连接
```yaml
DATABASE_URL=mysql+pymysql://root:ruoyi123@172.17.0.1:3306/imgbb_albums?charset=utf8mb4
```

### 防火墙规则
```
规则名称: ImgBB Gallery - Port 8000
协议: TCP
端口: 8000
方向: 入站
操作: 允许
配置文件: 专用、域
```

## 📋 使用检查清单

在其他设备访问前，确认：

- [ ] Docker 容器正在运行（`docker ps`）
- [ ] 防火墙规则已添加（运行 `allow-lan-access.ps1`）
- [ ] 本机测试通过（运行 `test-lan-access.ps1`）
- [ ] 其他设备与本机在同一 WiFi
- [ ] 使用正确的 IP 地址（192.168.1.131）

## 🎯 访问方式

### 方式 1：直接输入地址
在其他设备的浏览器中输入：
```
http://192.168.1.131:8000/static/gallery.html
```

### 方式 2：扫描二维码
运行测试脚本时选择生成二维码：
```powershell
.\scripts\test-lan-access.ps1
# 选择 Y 生成二维码
```

### 方式 3：添加书签
在手机浏览器中添加书签，方便下次访问。

## 🔍 故障排查

### 问题：无法访问

**检查步骤：**

1. **确认容器运行**
   ```powershell
   docker ps | findstr imgbb-gallery-app
   ```

2. **确认防火墙规则**
   ```powershell
   netsh advfirewall firewall show rule name="ImgBB Gallery - Port 8000"
   ```

3. **测试本机访问**
   ```powershell
   curl http://192.168.1.131:8000/health
   ```

4. **检查设备网络**
   - 确保手机和电脑连接到同一个 WiFi
   - 检查路由器是否启用了 AP 隔离

### 问题：IP 地址变化

如果路由器重新分配了 IP 地址：

1. **查看新 IP**
   ```powershell
   ipconfig | findstr "IPv4"
   ```

2. **更新 .env 配置**
   ```env
   CORS_ORIGINS=http://localhost:8000,http://新IP:8000
   ```

3. **重启容器**
   ```powershell
   docker compose restart
   ```

## 📚 相关文档

- [局域网访问详细指南](LAN_ACCESS_GUIDE.md) - 完整配置说明
- [MySQL 连接故障排查](MYSQL_DOCKER_CONNECTION.md) - 数据库连接问题
- [Docker 部署指南](DOCKER_GUIDE.md) - Docker 部署说明

## 🎉 成功标志

当你看到以下输出时，说明配置成功：

```
========================================
  ✓ 所有测试通过！
========================================

访问地址：

  本机访问：
    http://localhost:8000/static/gallery.html

  局域网访问（手机、平板、其他电脑）：
    http://192.168.1.131:8000/static/gallery.html
```

## 💡 提示

- 首次访问可能需要几秒钟加载
- 建议在手机上添加到主屏幕，像 App 一样使用
- 如果图片加载慢，检查网络连接质量
- 支持多设备同时访问

## 🔒 安全建议

- 仅在家庭或办公室等可信网络中启用局域网访问
- 不要在公共 WiFi 中使用
- 定期更新应用和依赖库
- 如果不需要局域网访问，可以删除防火墙规则

---

**配置完成时间**：2026-04-25  
**本机 IP**：192.168.1.131  
**应用端口**：8000  
**状态**：✅ 正常运行

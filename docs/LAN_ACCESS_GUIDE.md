# 局域网访问指南

## 概述

本指南说明如何让局域网内的其他设备（手机、平板、其他电脑）访问 ImgBB Gallery 应用。

## 前提条件

- 应用已通过 Docker 运行
- 所有设备连接到同一个局域网（WiFi 或有线网络）
- 本机 IP 地址：`192.168.1.131`

## 访问地址

### 本机访问
```
http://localhost:8000/static/gallery.html
```

### 局域网其他设备访问
```
http://192.168.1.131:8000/static/gallery.html
```

## 配置步骤

### 1. 配置防火墙（必需）

**方法 1：使用 PowerShell 脚本（推荐）**

以**管理员身份**运行 PowerShell，然后执行：

```powershell
cd D:\xiangmu\git\imgbb-uploader-python
.\scripts\allow-lan-access.ps1
```

**方法 2：手动配置**

1. 打开 **Windows Defender 防火墙**
2. 点击 **高级设置**
3. 选择 **入站规则** → **新建规则**
4. 选择 **端口** → 下一步
5. 选择 **TCP**，特定本地端口输入 `8000` → 下一步
6. 选择 **允许连接** → 下一步
7. 勾选 **专用** 和 **域** → 下一步
8. 名称输入 `ImgBB Gallery - Port 8000` → 完成

### 2. 验证配置

**检查防火墙规则：**
```powershell
netsh advfirewall firewall show rule name="ImgBB Gallery - Port 8000"
```

**检查端口监听：**
```powershell
netstat -ano | findstr :8000
```

应该看到类似输出：
```
TCP    0.0.0.0:8000           0.0.0.0:0              LISTENING       12345
```

### 3. 测试连接

**在本机测试：**
```powershell
curl http://192.168.1.131:8000/health
```

应该返回：
```json
{"status":"healthy","version":"1.0.0","uptime":123,"database":"connected"}
```

**在其他设备测试：**

1. 打开浏览器
2. 访问 `http://192.168.1.131:8000/static/gallery.html`
3. 应该能看到相册页面

## 常见问题

### 问题 1：无法访问

**症状**：其他设备访问时显示"无法连接"或超时

**解决方案**：

1. **检查防火墙规则**
   ```powershell
   netsh advfirewall firewall show rule name="ImgBB Gallery - Port 8000"
   ```

2. **临时关闭防火墙测试**（仅用于排查问题）
   ```powershell
   # 关闭防火墙（管理员权限）
   netsh advfirewall set allprofiles state off
   
   # 测试后记得重新开启
   netsh advfirewall set allprofiles state on
   ```

3. **检查 Docker 容器是否运行**
   ```powershell
   docker ps | findstr imgbb-gallery-app
   ```

4. **检查端口绑定**
   ```powershell
   docker port imgbb-gallery-app
   ```
   应该显示：`8000/tcp -> 0.0.0.0:8000`

### 问题 2：CORS 错误

**症状**：浏览器控制台显示 CORS 相关错误

**解决方案**：

1. 检查 `.env` 文件中的 CORS 配置：
   ```env
   CORS_ORIGINS=http://localhost:8000,http://192.168.1.131:8000
   ```

2. 重启 Docker 容器：
   ```powershell
   docker compose restart
   ```

### 问题 3：IP 地址变化

**症状**：之前能访问，现在不能了

**原因**：路由器可能重新分配了 IP 地址

**解决方案**：

1. **查看当前 IP 地址**
   ```powershell
   ipconfig | findstr "IPv4"
   ```

2. **更新配置文件**
   
   编辑 `.env` 文件，更新 `CORS_ORIGINS`：
   ```env
   CORS_ORIGINS=http://localhost:8000,http://新IP地址:8000
   ```

3. **重启容器**
   ```powershell
   docker compose restart
   ```

4. **（可选）设置静态 IP**
   
   在路由器管理界面中，为本机 MAC 地址绑定固定 IP。

### 问题 4：手机无法访问

**检查清单**：

- [ ] 手机和电脑连接到同一个 WiFi
- [ ] 防火墙规则已添加
- [ ] Docker 容器正在运行
- [ ] 使用正确的 IP 地址（不是 localhost）
- [ ] 路由器没有启用 AP 隔离（某些公共 WiFi 会隔离设备）

## 安全建议

### 1. 仅在专用网络启用

防火墙规则仅应用于 **专用** 和 **域** 网络，不应用于 **公用** 网络。

### 2. 使用强密码

如果应用有登录功能，确保使用强密码。

### 3. 定期更新

保持应用和依赖库的最新版本。

### 4. 限制访问范围

如果只需要特定设备访问，可以配置更严格的防火墙规则：

```powershell
# 仅允许特定 IP 访问
netsh advfirewall firewall add rule `
    name="ImgBB Gallery - Specific IP" `
    dir=in `
    action=allow `
    protocol=TCP `
    localport=8000 `
    remoteip=192.168.1.100 `
    profile=private
```

## 高级配置

### 使用域名访问

如果你有内网 DNS 服务器，可以配置域名解析：

1. 在 DNS 服务器添加 A 记录：
   ```
   gallery.local -> 192.168.1.131
   ```

2. 更新 CORS 配置：
   ```env
   CORS_ORIGINS=http://localhost:8000,http://192.168.1.131:8000,http://gallery.local:8000
   ```

3. 访问地址：
   ```
   http://gallery.local:8000/static/gallery.html
   ```

### 使用 HTTPS

如果需要 HTTPS 访问，可以配置 Nginx 反向代理：

1. 安装 Nginx
2. 生成自签名证书
3. 配置反向代理到 `localhost:8000`
4. 更新防火墙规则允许 443 端口

## 快速参考

### 常用命令

```powershell
# 查看本机 IP
ipconfig | findstr "IPv4"

# 检查容器状态
docker ps

# 查看容器日志
docker logs imgbb-gallery-app --tail 50

# 重启容器
docker compose restart

# 测试连接
curl http://192.168.1.131:8000/health

# 查看防火墙规则
netsh advfirewall firewall show rule name="ImgBB Gallery - Port 8000"
```

### 访问地址模板

```
本机：http://localhost:8000/static/gallery.html
局域网：http://[本机IP]:8000/static/gallery.html
健康检查：http://[本机IP]:8000/health
API 文档：http://[本机IP]:8000/docs
```

## 故障排查流程

```
1. 检查 Docker 容器是否运行
   ↓ 是
2. 检查端口是否监听 0.0.0.0:8000
   ↓ 是
3. 检查防火墙规则是否存在
   ↓ 是
4. 检查设备是否在同一局域网
   ↓ 是
5. 检查 CORS 配置是否包含当前 IP
   ↓ 是
6. 检查路由器是否启用 AP 隔离
   ↓ 否
7. 应该可以正常访问了！
```

## 联系支持

如果以上方法都无法解决问题，请检查：

1. Docker 容器日志：`docker logs imgbb-gallery-app`
2. 应用日志：`logs/app.log`
3. 浏览器控制台错误信息

## 更新记录

- 2026-04-25：初始版本，支持局域网访问配置

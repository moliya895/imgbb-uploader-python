# 代理配置指南

## 问题背景

如果你遇到以下错误：
```
You have been forbidden to use this website
```

这表示 ImgBB 封禁了你的 IP 地址或机器码。即使创建新账户，也无法绕过这个限制。

## 解决方案：配置代理

通过配置 HTTP/HTTPS 代理，可以绕过 ImgBB 的 IP 封禁。

## 配置方式

### 方式 1：通过网页设置（推荐）

1. 访问设置页面：`http://localhost:8000/static/settings.html`
2. 在"HTTP 代理"和"HTTPS 代理"输入框中填写代理地址
3. 点击"保存设置"

### 方式 2：直接编辑 .env 文件

在项目根目录的 `.env` 文件中添加：

```env
# 代理配置
HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890
```

## 代理地址格式

### 基本格式
```
http://host:port
```

示例：
```
HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890
```

### 带认证的代理
```
http://username:password@host:port
```

示例：
```
HTTP_PROXY=http://user:pass@proxy.example.com:8080
HTTPS_PROXY=http://user:pass@proxy.example.com:8080
```

## 常见代理软件配置

### Clash
- 默认 HTTP 代理端口：`7890`
- 配置示例：
  ```env
  HTTP_PROXY=http://127.0.0.1:7890
  HTTPS_PROXY=http://127.0.0.1:7890
  ```

### V2Ray
- 默认 HTTP 代理端口：`10809`
- 配置示例：
  ```env
  HTTP_PROXY=http://127.0.0.1:10809
  HTTPS_PROXY=http://127.0.0.1:10809
  ```

### Shadowsocks
- 需要配合 HTTP 代理工具（如 Privoxy）
- 配置示例：
  ```env
  HTTP_PROXY=http://127.0.0.1:1080
  HTTPS_PROXY=http://127.0.0.1:1080
  ```

## 验证代理是否生效

1. 配置代理后，重启应用：
   ```bash
   # 如果使用 start-local.bat
   # 关闭当前窗口，重新运行 start-local.bat
   
   # 如果使用 Docker
   docker-compose restart
   ```

2. 尝试上传图片，检查是否成功

3. 查看日志，确认没有 "forbidden" 错误

## 注意事项

1. **代理必须支持 HTTPS**：ImgBB API 使用 HTTPS 协议
2. **代理必须可用**：确保代理软件正在运行
3. **端口号正确**：检查代理软件的实际监听端口
4. **重启应用**：修改配置后需要重启应用才能生效

## 故障排查

### 问题 1：配置代理后仍然被封禁

**可能原因**：
- 代理软件未运行
- 端口号配置错误
- 代理不支持 HTTPS

**解决方法**：
1. 确认代理软件正在运行
2. 检查代理端口号是否正确
3. 尝试使用其他代理服务器

### 问题 2：上传速度变慢

**可能原因**：
- 代理服务器速度较慢
- 代理服务器距离较远

**解决方法**：
1. 选择速度更快的代理节点
2. 使用国外代理服务器（ImgBB 服务器在国外）

### 问题 3：连接超时

**可能原因**：
- 代理服务器不稳定
- 网络连接问题

**解决方法**：
1. 更换代理节点
2. 检查网络连接
3. 增加超时时间（在代码中修改 `timeout` 参数）

## 安全建议

1. **不要使用免费公共代理**：可能不安全，速度慢
2. **使用可信的代理服务**：避免泄露上传的图片
3. **定期更换代理**：避免代理 IP 也被封禁
4. **保护代理凭证**：不要将 `.env` 文件提交到 Git

## 相关文件

- `app/utils/imgbb_client.py` - ImgBB 客户端（包含代理支持）
- `app/routers/settings.py` - 设置 API 路由
- `static/settings.html` - 设置页面
- `.env` - 环境配置文件
- `.env.example` - 配置示例文件

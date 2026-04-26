# ImgBB API Key 配置指南

## 方式 1：在网页上配置（推荐）

### 步骤：

1. **启动应用**
   ```batch
   start-local.bat
   ```

2. **打开相册页面**
   - 访问：http://localhost:8000/static/gallery.html

3. **进入设置**
   - 点击右上角的"设置"按钮（齿轮图标）
   - 点击"系统设置 (API Key)"按钮

4. **配置 API Key**
   - 在设置页面输入你的 ImgBB API Key
   - 点击"保存设置"

5. **获取 API Key**
   - 如果还没有 API Key，访问：https://api.imgbb.com/
   - 免费注册并获取 API Key

### 优点：
- ✅ 无需编辑配置文件
- ✅ 界面友好，操作简单
- ✅ 实时生效，无需重启
- ✅ 支持随时更换 API Key

---

## 方式 2：在 .env 文件中配置

### 步骤：

1. **编辑 .env 文件**
   ```env
   IMGBB_API_KEY=你的API_KEY
   ```

2. **重启应用**
   ```batch
   # 如果使用本地运行
   按 Ctrl+C 停止，然后重新运行 start-local.bat
   
   # 如果使用 Docker
   docker-compose restart
   ```

### 优点：
- ✅ 适合自动化部署
- ✅ 配置持久化

---

## API Key 获取方法

1. 访问 ImgBB API 官网：https://api.imgbb.com/
2. 点击"Get API Key"
3. 使用 Google、Facebook 或邮箱注册
4. 复制生成的 API Key

**注意**：
- 免费账户每月有上传限制
- 请妥善保管你的 API Key
- 不要将 API Key 分享给他人

---

## 常见问题

### Q: 为什么上传失败提示 "You have been forbidden to use this website"？
A: 这是因为 API Key 无效或未配置。请按照上述步骤配置正确的 API Key。

### Q: 修改 API Key 后需要重启应用吗？
A: 
- **网页配置**：不需要重启，立即生效
- **.env 配置**：需要重启应用

### Q: 可以使用多个 API Key 吗？
A: 目前只支持配置一个 API Key。如果需要切换，可以在设置页面更新。

### Q: API Key 会被泄露吗？
A: API Key 存储在服务器端的 .env 文件中，前端只能看到脱敏后的版本（如：12345678****abcd），相对安全。

---

## 技术说明

### API 端点

- **获取当前 API Key**：`GET /api/settings/imgbb-key`
- **更新 API Key**：`POST /api/settings/imgbb-key`
- **删除 API Key**：`DELETE /api/settings/imgbb-key`

### 存储位置

API Key 存储在项目根目录的 `.env` 文件中：
```
IMGBB_API_KEY=your_api_key_here
```

### 安全建议

1. 不要将 `.env` 文件提交到 Git 仓库
2. 使用 `.env.example` 作为模板
3. 定期更换 API Key
4. 如果 API Key 泄露，立即在 ImgBB 官网重新生成

---

## 快速开始

```batch
# 1. 启动应用
start-local.bat

# 2. 打开浏览器
http://localhost:8000/static/settings.html

# 3. 输入 API Key 并保存

# 4. 返回相册页面开始使用
http://localhost:8000/static/gallery.html
```

---

**祝你使用愉快！** 🎉

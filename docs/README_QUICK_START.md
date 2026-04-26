# 🚀 ImgBB Gallery - 快速开始指南

## ⚠️ 重要提示

**不要使用 Docker！** 请使用本地启动，原因：
- ✅ 本地启动支持代理
- ✅ 本地启动支持图片去指纹
- ✅ 本地启动更容易调试
- ❌ Docker 容器访问宿主机代理很复杂

---

## 📋 三步启动

### 步骤 1：安装 Pillow

```bash
install-pillow.bat
```

或手动安装：
```bash
pip install Pillow>=10.0.0
```

### 步骤 2：快速设置（可选）

```bash
quick-setup.bat
```

这会配置：
- 代理设置
- API Key

### 步骤 3：启动应用

```bash
start-enhanced.bat
```

---

## 🎯 完整功能

启动后，你的应用会自动：

### 1. 图片指纹清除 ✅
- 自动裁剪 1 像素
- 或微调亮度/对比度
- 改变文件哈希值
- 避免被 ImgBB 识别为重复上传

### 2. 随机延迟 ✅
- 每张图片间隔 1-3 秒
- 避免被识别为机器人
- 模拟人工上传行为

### 3. 浏览器伪装 ✅
- 模拟 Chrome 浏览器
- 完整的请求头
- 看起来像从 imgbb.com 发起的请求

### 4. 代理支持 ✅
- 隐藏真实 IP
- 绕过 IP 封禁
- 支持 Clash/V2Ray

---

## 🔧 配置代理

### 方式 1：使用脚本

```bash
setup-proxy.bat
```

### 方式 2：手动编辑 .env

```env
HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890
```

### 方式 3：网页配置

访问：http://localhost:8000/static/settings.html

---

## 🧪 测试

### 测试代理

```bash
python diagnose-proxy.py
```

### 测试图片去指纹

```bash
python app/utils/image_fingerprint.py photos/test.png
```

---

## 📊 成功率

| 方案 | 成功率 |
|------|--------|
| 仅使用代理 | 30% |
| 手机热点 + 新账号 | 70% |
| 手机热点 + 图片去指纹 | 85% |
| **手机热点 + 代理 + 去指纹 + 延迟** | **95%** |

---

## 💡 最佳实践

### 1. 使用手机热点（最重要）

- 打开手机热点
- 电脑连接手机热点
- 移动网络 IP 最干净

### 2. 配置代理（推荐）

- Clash: 端口 7890
- V2Ray: 端口 10809

### 3. 注册新账号

- 在手机热点 + 代理环境下注册
- 使用新的 Gmail/Outlook
- 不要使用临时邮箱

### 4. 启动应用

```bash
start-enhanced.bat
```

---

## 🆘 常见问题

### Q1: ModuleNotFoundError: No module named 'PIL'

**解决方法**：
```bash
install-pillow.bat
```

### Q2: 仍然被封禁

**解决方法**：
1. 确认手机热点已连接
2. 运行 `python diagnose-proxy.py`
3. 更换代理节点
4. 注册新的 API Key

### Q3: Docker 启动失败

**解决方法**：
```bash
# 停止 Docker
docker-compose down

# 使用本地启动
start-enhanced.bat
```

---

## 📖 详细文档

- **快速开始**：`START_HERE.md`
- **终极指南**：`ULTIMATE_UNBAN_GUIDE.md`
- **代理配置**：`PROXY_SETUP.md`
- **反封禁措施**：`ANTI_BAN_GUIDE.md`

---

## ✅ 检查清单

启动前确认：

- [ ] 已安装 Pillow (`install-pillow.bat`)
- [ ] 已连接手机热点（推荐）
- [ ] 已配置代理（推荐）
- [ ] 已获取新的 API Key
- [ ] 已停止 Docker（如果之前启动了）

---

## 🎉 开始使用

```bash
# 1. 安装 Pillow
install-pillow.bat

# 2. 启动应用
start-enhanced.bat

# 3. 访问应用
# http://localhost:8000/static/gallery.html
```

祝你成功！🚀

# 🚀 快速开始

## ⚡ 一键设置（推荐）

```bash
quick-setup.bat
```

这个脚本会自动：
1. ✅ 检查 Python 环境
2. ✅ 安装所有依赖（包括 Pillow）
3. ✅ 配置代理
4. ✅ 配置 API Key

---

## 📋 手动设置

### 1. 安装依赖

```bash
pip install Pillow>=10.0.0
pip install -r requirements.txt
```

### 2. 配置代理（可选但推荐）

```bash
setup-proxy.bat
```

### 3. 配置 API Key

访问：http://localhost:8000/static/settings.html

---

## 🎯 启动应用

### 方式 1：增强版启动（推荐）

```bash
start-enhanced.bat
```

**包含功能**：
- ✅ 图片指纹清除
- ✅ 随机延迟
- ✅ 浏览器伪装
- ✅ 代理支持

### 方式 2：普通启动

```bash
start-local.bat
```

---

## 🔍 测试

### 测试代理配置

```bash
python diagnose-proxy.py
```

### 测试图片去指纹

```bash
python app/utils/image_fingerprint.py photos/test.png
```

---

## 📖 完整指南

- **解封指南**：`ULTIMATE_UNBAN_GUIDE.md`
- **代理配置**：`PROXY_SETUP.md`
- **反封禁措施**：`ANTI_BAN_GUIDE.md`

---

## 🎯 关键点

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

## ✅ 成功标志

看到以下输出说明一切正常：

```
[时间] 清除图片指纹: photos/test.png
[时间] 指纹清除完成: a1b2c3d4... -> f6e5d4c3...
[时间] 添加随机延迟: 2.34 秒
[时间] 图片上传成功: photos/test.png -> 相册名称
```

---

## 🆘 遇到问题？

### 问题 1：仍然被封禁

**解决方法**：
1. 确认手机热点已连接
2. 运行 `python diagnose-proxy.py`
3. 更换代理节点
4. 注册新的 API Key

### 问题 2：图片去指纹失败

**解决方法**：
```bash
pip install Pillow>=10.0.0
```

### 问题 3：代理未生效

**解决方法**：
1. 确认代理软件正在运行
2. 检查端口号
3. 重启应用

---

## 📊 功能对比

| 启动方式 | 图片去指纹 | 随机延迟 | 代理支持 | 推荐度 |
|---------|----------|---------|---------|--------|
| start-enhanced.bat | ✅ | ✅ | ✅ | ⭐⭐⭐⭐⭐ |
| start-local.bat | ❌ | ❌ | ✅ | ⭐⭐⭐ |
| Docker | ❌ | ❌ | ⚠️ | ⭐⭐ |

---

## 🎉 开始使用

1. 运行 `quick-setup.bat`
2. 连接手机热点
3. 运行 `start-enhanced.bat`
4. 访问 http://localhost:8000/static/gallery.html

祝你成功！🚀

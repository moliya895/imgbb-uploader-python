# Telegram Bot 开发指南

## 🎯 快速开始

### 步骤 1：创建 Telegram Bot

1. 在 Telegram 中找到 [@BotFather](https://t.me/BotFather)
2. 发送 `/newbot`
3. 按提示设置 Bot 名称和用户名
4. 获取 Bot Token（类似：`123456789:ABCdefGHIjklMNOpqrsTUVwxyz`）

### 步骤 2：配置环境

```bash
# 创建 .env 文件
TELEGRAM_BOT_TOKEN=你的Bot Token
DATABASE_URL=sqlite:///bot.db
```

### 步骤 3：安装依赖

```bash
pip install -r telegram-bot-requirements.txt
```

### 步骤 4：启动 Bot

```bash
python telegram_bot.py
```

---

## 📋 功能列表

### ✅ 已实现

- 基础命令（/start, /help）
- 图片上传
- ImgBB 集成
- 图片去指纹
- 代理支持

### 🚧 待实现

- 相册管理
- 批量上传
- 收藏功能
- 统计信息

---

## 🤖 Bot 命令

### 用户命令

```
/start - 开始使用
/help - 帮助信息
/set_api_key <key> - 设置 API Key
/set_proxy <url> - 设置代理
/stats - 查看统计
```

### 管理命令

```
/albums - 相册列表
/create <name> - 创建相册
/select <name> - 选择相册
```

---

## 💬 使用示例

### 1. 首次配置

```
你: /start
Bot: 👋 欢迎！请先配置 API Key：
     /set_api_key <你的Key>

你: /set_api_key abc123...
Bot: ✅ 配置成功！现在可以发送图片了
```

### 2. 上传图片

```
你: [发送图片]
Bot: 📤 上传中...
     ✅ 成功！
     🔗 https://i.ibb.co/xxxxx/image.png
```

### 3. 批量上传

```
你: [发送多张图片]
Bot: 📤 上传 3 张图片...
     ✅ 全部成功！
     
     📷 图片1: https://...
     📷 图片2: https://...
     📷 图片3: https://...
```

---

## 🏗️ 项目结构

```
telegram-imgbb-bot/
├── telegram_bot.py          # 主程序
├── bot/
│   ├── handlers.py          # 命令处理
│   ├── keyboards.py         # 键盘布局
│   └── utils.py             # 工具函数
├── models/
│   ├── user.py              # 用户模型
│   ├── album.py             # 相册模型
│   └── image.py             # 图片模型
├── .env                     # 配置文件
├── telegram-bot-requirements.txt
└── README.md
```

---

## 🚀 部署

### 本地运行

```bash
python telegram_bot.py
```

### Docker 部署

```bash
docker build -t imgbb-bot .
docker run -d --env-file .env imgbb-bot
```

### 云服务器

推荐使用：
- Heroku
- Railway
- Render
- VPS (Ubuntu)

---

## 🔧 高级配置

### 代理设置

```env
DEFAULT_HTTP_PROXY=http://127.0.0.1:7890
DEFAULT_HTTPS_PROXY=http://127.0.0.1:7890
```

### 图片去指纹

```env
REMOVE_FINGERPRINT_DEFAULT=true
```

### 上传限制

```env
MAX_UPLOAD_SIZE=32  # MB
UPLOAD_TIMEOUT=60   # 秒
```

---

## 📊 优势

相比 Web 版本：
- ✅ 更方便的移动端使用
- ✅ 无需打开浏览器
- ✅ 支持通知推送
- ✅ 更好的用户体验

---

## 🆘 常见问题

### Q: Bot 无响应

**解决方法**：
1. 检查 Bot Token 是否正确
2. 确认网络连接正常
3. 查看日志输出

### Q: 上传失败

**解决方法**：
1. 检查 API Key 是否配置
2. 确认代理设置（如果需要）
3. 查看错误信息

---

## 📖 相关文档

- `TELEGRAM_BOT_SPEC.md` - 完整规范
- `telegram_bot.py` - 源代码
- Telegram Bot API 文档

---

## 🎉 开始使用

1. 创建 Bot（@BotFather）
2. 配置 .env
3. 运行 `python telegram_bot.py`
4. 在 Telegram 中使用！

祝你使用愉快！🚀

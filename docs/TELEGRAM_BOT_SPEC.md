# ImgBB Telegram Bot 规范

## 🎯 项目概述

将 ImgBB Gallery 重构为 Telegram Bot，用户可以直接在 Telegram 中上传图片到 ImgBB。

---

## 📋 功能需求

### 核心功能

1. **图片上传**
   - 用户发送图片到 Bot
   - Bot 自动上传到 ImgBB
   - 返回图片链接

2. **相册管理**
   - 创建相册
   - 查看相册列表
   - 删除相册

3. **图片管理**
   - 查看已上传的图片
   - 删除图片
   - 搜索图片

4. **设置管理**
   - 配置 API Key
   - 配置代理
   - 查看统计信息

### 增强功能

1. **批量上传**
   - 支持一次发送多张图片
   - 显示上传进度

2. **图片去指纹**
   - 自动清除图片指纹
   - 避免被 ImgBB 识别

3. **收藏功能**
   - 标记喜欢的图片
   - 查看收藏列表

---

## 🤖 Bot 命令设计

### 基础命令

```
/start - 开始使用 Bot
/help - 查看帮助信息
/settings - 配置设置
/stats - 查看统计信息
```

### 相册命令

```
/albums - 查看所有相册
/create <相册名> - 创建新相册
/select <相册名> - 选择当前相册
/delete_album <相册名> - 删除相册
```

### 图片命令

```
/images - 查看当前相册的图片
/search <关键词> - 搜索图片
/delete_image <ID> - 删除图片
/favorites - 查看收藏的图片
```

### 设置命令

```
/set_api_key <API Key> - 设置 ImgBB API Key
/set_proxy <代理地址> - 设置代理
/remove_fingerprint on/off - 开启/关闭图片去指纹
```

---

## 💬 交互流程

### 流程 1：首次使用

```
用户: /start
Bot: 👋 欢迎使用 ImgBB Uploader Bot！

请先配置你的 ImgBB API Key：
/set_api_key <你的API Key>

获取 API Key：https://api.imgbb.com/

用户: /set_api_key abc123...
Bot: ✅ API Key 配置成功！

现在你可以：
1. 直接发送图片上传
2. 使用 /create 创建相册
3. 使用 /help 查看更多命令
```

### 流程 2：上传图片

```
用户: [发送图片]
Bot: 📤 正在上传图片...
     🔄 清除图片指纹...
     ⏱️ 添加随机延迟...
     
     ✅ 上传成功！
     
     📷 图片链接：https://i.ibb.co/xxxxx/image.png
     🔗 查看页面：https://ibb.co/xxxxx
     🗑️ 删除链接：https://ibb.co/xxxxx/delete
     
     相册：默认相册
     大小：1.2 MB
     
     [复制链接] [删除图片] [添加收藏]
```

### 流程 3：批量上传

```
用户: [发送 3 张图片]
Bot: 📤 正在上传 3 张图片...
     
     [▓▓▓▓▓▓▓▓░░] 80% (2/3)
     
     ✅ 上传完成！
     
     成功：2 张
     失败：1 张
     
     📷 图片 1：https://i.ibb.co/xxxxx/image1.png
     📷 图片 2：https://i.ibb.co/xxxxx/image2.png
     ❌ 图片 3：上传失败（You have been forbidden）
     
     [查看详情]
```

---

## 🏗️ 技术架构

### 技术栈

```
- Python 3.8+
- python-telegram-bot (Telegram Bot API)
- SQLAlchemy (数据库 ORM)
- httpx (异步 HTTP 客户端)
- Pillow (图片处理)
- python-dotenv (环境变量管理)
```

### 项目结构

```
telegram-imgbb-bot/
├── bot/
│   ├── __init__.py
│   ├── main.py              # Bot 主程序
│   ├── handlers/            # 命令处理器
│   │   ├── __init__.py
│   │   ├── start.py         # /start 命令
│   │   ├── upload.py        # 图片上传处理
│   │   ├── album.py         # 相册管理
│   │   ├── settings.py      # 设置管理
│   │   └── stats.py         # 统计信息
│   ├── keyboards/           # 键盘布局
│   │   ├── __init__.py
│   │   ├── inline.py        # 内联键盘
│   │   └── reply.py         # 回复键盘
│   └── utils/               # 工具函数
│       ├── __init__.py
│       ├── imgbb.py         # ImgBB 客户端
│       ├── fingerprint.py   # 图片去指纹
│       └── database.py      # 数据库操作
├── models/                  # 数据模型
│   ├── __init__.py
│   ├── user.py
│   ├── album.py
│   └── image.py
├── config/
│   ├── __init__.py
│   └── settings.py          # 配置管理
├── .env.example
├── requirements.txt
├── README.md
└── start-bot.sh
```

---

## 📦 数据库设计

### User 表

```python
class User:
    id: int                    # Telegram User ID
    username: str              # Telegram 用户名
    imgbb_api_key: str         # ImgBB API Key
    http_proxy: str            # HTTP 代理
    https_proxy: str           # HTTPS 代理
    remove_fingerprint: bool   # 是否清除指纹
    current_album_id: int      # 当前选中的相册
    created_at: datetime
    updated_at: datetime
```

### Album 表

```python
class Album:
    id: int
    user_id: int               # 所属用户
    name: str                  # 相册名称
    description: str           # 相册描述
    created_at: datetime
```

### Image 表

```python
class Image:
    id: int
    user_id: int               # 所属用户
    album_id: int              # 所属相册
    file_name: str             # 文件名
    url: str                   # 图片 URL
    display_url: str           # 查看页面 URL
    delete_url: str            # 删除 URL
    size: int                  # 文件大小
    is_favorite: bool          # 是否收藏
    uploaded_at: datetime
```

---

## 🎨 界面设计

### 内联键盘示例

**上传成功后的键盘**：
```
[📋 复制链接] [🗑️ 删除]
[⭐ 添加收藏] [📁 更改相册]
```

**相册列表键盘**：
```
[📁 默认相册 (25)]
[📁 旅行照片 (10)]
[📁 工作文档 (5)]
[➕ 创建新相册]
```

**设置键盘**：
```
[🔑 API Key] [🌐 代理设置]
[🎨 图片去指纹: ✅] [📊 统计信息]
[❓ 帮助] [🔙 返回]
```

---

## 🔐 安全考虑

### 1. API Key 保护

- API Key 加密存储
- 不在日志中显示完整 Key
- 支持定期更换 Key

### 2. 用户隔离

- 每个用户独立的数据
- 不同用户不能访问他人的图片

### 3. 速率限制

- 限制每分钟上传次数
- 防止滥用

---

## 🚀 部署方案

### 方案 1：本地运行

```bash
# 安装依赖
pip install -r requirements.txt

# 配置 .env
cp .env.example .env
nano .env

# 启动 Bot
python bot/main.py
```

### 方案 2：Docker 部署

```bash
docker-compose up -d
```

### 方案 3：云服务器部署

- Heroku
- Railway
- Render
- VPS (Ubuntu)

---

## 📝 配置文件

### .env.example

```env
# Telegram Bot Token（必需）
TELEGRAM_BOT_TOKEN=your_bot_token_here

# 数据库配置
DATABASE_URL=sqlite:///bot.db
# 或使用 MySQL
# DATABASE_URL=mysql+pymysql://user:pass@localhost/imgbb_bot

# 默认代理（可选）
DEFAULT_HTTP_PROXY=
DEFAULT_HTTPS_PROXY=

# Bot 配置
MAX_UPLOAD_SIZE=32  # MB
UPLOAD_TIMEOUT=60   # 秒
REMOVE_FINGERPRINT_DEFAULT=true

# 日志级别
LOG_LEVEL=INFO
```

---

## 🎯 开发计划

### 阶段 1：基础功能（1-2 天）

- [x] Bot 框架搭建
- [x] 基础命令（/start, /help）
- [x] 图片上传功能
- [x] ImgBB 客户端集成

### 阶段 2：相册管理（1 天）

- [x] 创建/删除相册
- [x] 查看相册列表
- [x] 选择当前相册

### 阶段 3：增强功能（1-2 天）

- [x] 图片去指纹
- [x] 批量上传
- [x] 代理支持
- [x] 收藏功能

### 阶段 4：优化和部署（1 天）

- [x] 错误处理
- [x] 日志记录
- [x] Docker 化
- [x] 文档完善

---

## 📊 优势对比

| 特性 | Web 版本 | Telegram Bot |
|------|---------|--------------|
| 易用性 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 移动端 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 部署难度 | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| 功能完整性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| 用户体验 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 🎉 示例对话

```
用户: /start
Bot: 👋 欢迎使用 ImgBB Uploader Bot！

用户: /set_api_key abc123def456
Bot: ✅ API Key 配置成功！

用户: /create 旅行照片
Bot: ✅ 相册"旅行照片"创建成功！

用户: /select 旅行照片
Bot: ✅ 已选择相册"旅行照片"

用户: [发送图片]
Bot: 📤 正在上传...
     ✅ 上传成功！
     📷 https://i.ibb.co/xxxxx/photo.jpg
     相册：旅行照片

用户: /stats
Bot: 📊 统计信息
     
     总上传：125 张
     总大小：1.2 GB
     相册数：5 个
     收藏数：23 张
     
     今日上传：5 张
     本周上传：32 张
```

---

## 🔗 相关资源

- Telegram Bot API: https://core.telegram.org/bots/api
- python-telegram-bot: https://python-telegram-bot.org/
- ImgBB API: https://api.imgbb.com/

---

## 💡 下一步

1. 创建 Telegram Bot（通过 @BotFather）
2. 获取 Bot Token
3. 开始开发基础功能
4. 测试和优化
5. 部署到服务器

准备好开始开发了吗？🚀

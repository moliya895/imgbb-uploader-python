# FastAPI ImgBB Gallery Web 应用

将 ImgBB 图片上传和相册管理系统改造为动态 Web 应用。

## 功能特性

- 📷 **相册管理**: 创建、查看、删除相册
- 🖼️ **图片管理**: 上传、浏览、搜索、删除图片
- 📤 **批量上传**: 支持一次上传多张图片（最多 10 张）
- 🔍 **搜索功能**: 按相册名称或文件名搜索
- 📊 **统计信息**: 实时显示相册数、图片数和总大小
- 🎨 **响应式设计**: 支持桌面、平板和移动端
- ⚡ **懒加载**: 图片懒加载优化性能
- 🔄 **实时更新**: 动态加载数据，无需刷新页面

## 技术栈

- **后端**: FastAPI 0.100+
- **数据库**: MySQL 8.0 / SQLite
- **ORM**: SQLAlchemy 2.0+
- **前端**: 原生 JavaScript (ES6+)
- **HTTP 客户端**: httpx (异步)

## 快速开始

### 1. 安装依赖

```bash
pip install -r requirements.txt
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，设置你的 ImgBB API 密钥：

```env
IMGBB_API_KEY=your_api_key_here
DATABASE_URL=sqlite:///imgbb_albums.db
```

### 3. 初始化数据库

```bash
python init_db.py
```

### 4. 启动服务器

```bash
python start_server.py
```

或使用 uvicorn 直接启动：

```bash
uvicorn app.main:app --reload
```

### 5. 访问应用

- **主页**: http://localhost:8000/static/index.html
- **API 文档**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## API 端点

### 相册管理

- `GET /api/albums` - 获取相册列表
- `GET /api/albums/{album_id}` - 获取相册详情
- `POST /api/albums` - 创建相册
- `DELETE /api/albums/{album_id}` - 删除相册

### 图片管理

- `GET /api/images` - 获取图片列表
- `DELETE /api/images/{image_id}` - 删除图片

### 图片上传

- `POST /api/upload` - 上传单张图片
- `POST /api/upload/batch` - 批量上传图片

### 统计信息

- `GET /api/stats` - 获取统计信息

### 健康检查

- `GET /health` - 健康检查

## 项目结构

```
imgbb-uploader-python/
├── app/                        # FastAPI 应用
│   ├── __init__.py
│   ├── main.py                 # 应用入口
│   ├── database.py             # 数据库配置
│   ├── models.py               # SQLAlchemy 模型
│   ├── schemas.py              # Pydantic 模型
│   ├── routers/                # API 路由
│   │   ├── albums.py
│   │   ├── images.py
│   │   ├── upload.py
│   │   ├── stats.py
│   │   └── health.py
│   ├── services/               # 业务逻辑
│   │   ├── album_service.py
│   │   ├── image_service.py
│   │   ├── upload_service.py
│   │   └── stats_service.py
│   └── utils/                  # 工具函数
│       └── imgbb_client.py
├── static/                     # 前端文件
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api-client.js
│       ├── album-manager.js
│       ├── image-manager.js
│       ├── upload-manager.js
│       └── app.js
├── logs/                       # 日志目录
├── init_db.py                  # 数据库初始化脚本
├── start_server.py             # 启动脚本
├── requirements.txt            # Python 依赖
└── .env.example                # 环境变量模板
```

## 配置说明

### 数据库配置

支持 SQLite、MySQL 和 PostgreSQL：

**SQLite** (默认):
```env
DATABASE_URL=sqlite:///imgbb_albums.db
```

**MySQL**:
```env
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/imgbb_albums?charset=utf8mb4
```

**PostgreSQL**:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/imgbb_albums
```

### CORS 配置

允许的跨域源（多个用逗号分隔）：

```env
CORS_ORIGINS=http://localhost:8000,http://localhost:3000
```

## 开发指南

### 运行测试

```bash
pytest
```

### 代码格式化

```bash
black app/
```

### 查看日志

日志文件位于 `logs/app.log`

## 常见问题

### 1. 数据库连接失败

检查 `.env` 文件中的 `DATABASE_URL` 配置是否正确。

### 2. 图片上传失败

确保 `IMGBB_API_KEY` 已正确配置。

### 3. 前端无法访问 API

检查 CORS 配置，确保前端域名在 `CORS_ORIGINS` 中。

## 许可证

MIT License

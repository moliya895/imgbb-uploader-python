# ImgBB Gallery - 图片上传与相册管理系统

一个基于 FastAPI 和 ImgBB API 的图片上传与相册管理系统，支持批量上传、相册管理、图片浏览等功能。

## ✨ 功能特性

- 📤 **批量上传**：支持批量上传图片到 ImgBB
- 📁 **相册管理**：创建、编辑、删除相册
- 🖼️ **图片浏览**：美观的图片浏览界面
- ⭐ **收藏功能**：标记喜欢的图片
- 🔍 **搜索功能**：快速查找图片和相册
- 🌐 **代理支持**：绕过 IP 封禁限制
- 💾 **数据库支持**：支持 SQLite、MySQL、PostgreSQL

## 🚀 快速开始

### 环境要求

- Python 3.8+
- MySQL 5.7+ 或 SQLite（可选）
- ImgBB API Key（[免费获取](https://api.imgbb.com/)）

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd imgbb-uploader-python
   ```

2. **配置环境变量**
   ```bash
   # 复制配置示例
   copy .env.example .env
   
   # 编辑 .env 文件，填写你的配置
   # 必需配置：
   #   - IMGBB_API_KEY: 你的 ImgBB API Key
   #   - DATABASE_URL: 数据库连接字符串
   ```

3. **启动应用**
   ```bash
   # Windows 用户（推荐）
   start-local.bat
   
   # 或手动启动
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

4. **访问应用**
   - 相册页面：http://localhost:8000/static/gallery.html
   - 上传页面：http://localhost:8000/static/upload-folder.html
   - 系统设置：http://localhost:8000/static/settings.html
   - API 文档：http://localhost:8000/docs

## 🔧 配置说明

### ImgBB API Key

1. 访问 [ImgBB API](https://api.imgbb.com/) 注册账号
2. 获取 API Key
3. 在设置页面或 .env 文件中配置

### 代理配置（重要）

如果遇到 `You have been forbidden to use this website` 错误，说明 ImgBB 封禁了你的 IP。

**解决方法：配置代理**

#### 方式 1：通过网页设置（推荐）
1. 访问 http://localhost:8000/static/settings.html
2. 填写代理地址（如 `http://127.0.0.1:7890`）
3. 点击保存

#### 方式 2：使用配置脚本
```bash
setup-proxy.bat
```

#### 方式 3：手动编辑 .env
```env
HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890
```

**常见代理软件端口：**
- Clash: 7890
- V2Ray: 10809
- Shadowsocks: 1080

详细说明请查看 [PROXY_SETUP.md](PROXY_SETUP.md)

### 数据库配置

#### SQLite（默认）
```env
DATABASE_URL=sqlite:///imgbb_albums.db
```

#### MySQL
```env
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/imgbb_albums?charset=utf8mb4
```

#### PostgreSQL
```env
DATABASE_URL=postgresql://user:password@localhost:5432/imgbb_albums
```

## 📖 使用指南

### 上传图片

1. 访问上传页面：http://localhost:8000/static/upload-folder.html
2. 选择文件夹或拖拽图片
3. 选择目标相册（或创建新相册）
4. 点击开始上传

### 管理相册

1. 访问相册页面：http://localhost:8000/static/gallery.html
2. 点击"创建相册"按钮
3. 输入相册名称和描述
4. 上传图片到相册

### 浏览图片

- 点击图片查看大图
- 使用键盘方向键切换图片
- 按空格键收藏图片
- 右键菜单提供更多操作

## 🐳 Docker 部署

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 🧪 测试

### 测试代理配置
```bash
python test_proxy.py
```

### 运行单元测试
```bash
pytest
```

## 📁 项目结构

```
imgbb-uploader-python/
├── app/                      # 应用代码
│   ├── main.py              # FastAPI 主应用
│   ├── database.py          # 数据库配置
│   ├── models.py            # 数据模型
│   ├── routers/             # API 路由
│   │   └── settings.py      # 设置 API
│   ├── services/            # 业务逻辑
│   │   ├── album_service.py
│   │   ├── image_service.py
│   │   └── upload_service.py
│   └── utils/               # 工具函数
│       └── imgbb_client.py  # ImgBB 客户端
├── static/                   # 静态文件
│   ├── gallery.html         # 相册页面
│   ├── settings.html        # 设置页面
│   ├── upload-folder.html   # 上传页面
│   ├── css/                 # 样式文件
│   └── js/                  # JavaScript 文件
├── .env                      # 环境配置
├── .env.example             # 配置示例
├── requirements.txt         # Python 依赖
├── docker-compose.yml       # Docker 配置
├── start-local.bat          # 本地启动脚本
├── setup-proxy.bat          # 代理配置脚本
└── test_proxy.py            # 代理测试脚本
```

## 🔍 故障排查

### 问题 1：上传失败 "You have been forbidden"

**原因**：ImgBB 封禁了你的 IP

**解决**：配置代理（参考上面的代理配置部分）

### 问题 2：数据库连接失败

**原因**：数据库配置错误或数据库未启动

**解决**：
1. 检查 .env 中的 DATABASE_URL 配置
2. 确认数据库服务正在运行
3. 使用 SQLite 作为替代方案

### 问题 3：端口被占用

**原因**：8000 端口已被其他程序使用

**解决**：
```bash
# 修改端口
uvicorn app.main:app --port 8001
```

### 问题 4：代理配置后仍然失败

**原因**：代理软件未运行或端口配置错误

**解决**：
1. 确认代理软件正在运行
2. 检查代理端口号是否正确
3. 运行 `python test_proxy.py` 测试代理

## 📝 更新日志

### v1.1.0 (2026-04-26)
- ✨ 新增代理支持，绕过 IP 封禁
- ✨ 新增网页设置界面
- 🐛 修复 Docker 网络连接问题
- 📝 完善文档和配置说明

### v1.0.0
- 🎉 初始版本发布
- ✨ 基础上传和相册管理功能

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🔗 相关链接

- [ImgBB API 文档](https://api.imgbb.com/)
- [FastAPI 文档](https://fastapi.tiangolo.com/)
- [代理配置指南](PROXY_SETUP.md)

## ⚠️ 注意事项

1. **API Key 安全**：不要将 .env 文件提交到 Git
2. **代理选择**：使用可信的代理服务，避免泄露图片
3. **上传限制**：ImgBB 免费账户有上传限制
4. **合法使用**：遵守 ImgBB 服务条款

## 💡 提示

- 首次使用建议先运行 `python test_proxy.py` 测试配置
- 遇到问题可查看 `PROXY_SETUP.md` 详细说明
- 使用 `start-local.bat` 可以快速启动应用
- 访问 `/docs` 查看完整的 API 文档

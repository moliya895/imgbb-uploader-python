# 快速启动指南

## 最简单的启动方式

### Windows 用户

**一键启动（推荐）：**

```bash
start-local.bat
```

这个脚本会自动：
1. ✅ 检查 Python 环境
2. ✅ 检查并安装依赖
3. ✅ 检查 .env 配置
4. ✅ 启动应用

### Linux/Mac 用户

```bash
# 1. 安装依赖（首次运行）
pip install -r requirements.txt

# 2. 配置环境变量（首次运行）
cp .env.example .env
# 编辑 .env 文件，填入 IMGBB_API_KEY

# 3. 初始化数据库（首次运行）
python init_db.py

# 4. 启动应用
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## 访问地址

启动成功后，在浏览器中打开：

- **主页面**: http://localhost:8000/static/index.html
- **API 文档**: http://localhost:8000/docs

## 常见问题

### 问题 1：找不到 fastapi 模块

```bash
# 解决方案：安装依赖
pip install -r requirements.txt
```

### 问题 2：.env 文件不存在

```bash
# 解决方案：复制示例文件
copy .env.example .env  # Windows
cp .env.example .env    # Linux/Mac

# 然后编辑 .env 文件，填入你的 IMGBB_API_KEY
```

### 问题 3：数据库连接失败

```bash
# 解决方案：使用 SQLite（默认）
# 在 .env 中设置：
DB_TYPE=sqlite
```

## 获取 ImgBB API Key

1. 访问：https://api.imgbb.com/
2. 注册并登录
3. 获取 API Key
4. 填入 `.env` 文件的 `IMGBB_API_KEY`

## 停止应用

在运行应用的终端窗口按 `Ctrl + C`

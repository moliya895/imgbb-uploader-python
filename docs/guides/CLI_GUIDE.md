# CLI 命令行界面使用指南

## 概述

ImgBB 相册管理器提供了丰富的命令行界面，支持图片上传、相册管理、数据导出等功能。

## 安装依赖

```bash
pip install -r requirements.txt
```

## 命令列表

### 1. 上传命令

#### 单张图片上传

```bash
python cli.py upload <图片路径> [选项]
```

**选项：**
- `--api-key`: ImgBB API 密钥（也可通过环境变量 IMGBB_API_KEY 设置）
- `--name`: 自定义文件名
- `--expiration`: 过期时间（秒，60-15552000）

**示例：**
```bash
# 上传单张图片
python cli.py upload photo.jpg --api-key YOUR_API_KEY

# 上传并设置自定义名称
python cli.py upload photo.jpg --name my-photo --api-key YOUR_API_KEY
```

#### 批量上传

```bash
python cli.py batch <文件夹路径> [选项]
```

**选项：**
- `--api-key`: ImgBB API 密钥
- `--recursive`: 递归扫描子文件夹（默认启用）
- `--no-recursive`: 不递归扫描子文件夹
- `--concurrent`: 并发上传数（默认 3）
- `--no-skip`: 不跳过已上传的文件
- `--output-report`: JSON 报告输出路径
- `--output-html`: HTML 相册输出路径
- `--enable-db`: 启用数据库功能
- `--db-path`: 数据库文件路径（默认：imgbb_albums.db）

**示例：**
```bash
# 批量上传文件夹，启用数据库
python cli.py batch ./photos --enable-db --api-key YOUR_API_KEY

# 批量上传并生成报告
python cli.py batch ./photos --enable-db --output-report report.json --output-html album.html
```

### 2. 相册管理命令

#### 列出所有相册

```bash
python cli.py list-albums [选项]
```

**选项：**
- `--search`: 搜索相册名称（模糊匹配）
- `--db-path`: 数据库文件路径（默认：imgbb_albums.db）

**示例：**
```bash
# 列出所有相册
python cli.py list-albums

# 搜索相册
python cli.py list-albums --search vacation
```

**输出示例：**
```
✅ 找到 2 个相册:

+------------+------------+---------------------+---------------------+
| 相册名称   |   图片数量 | 创建时间            | 更新时间            |
+============+============+=====================+=====================+
| vacation   |         25 | 2024-01-15 10:30:00 | 2024-01-15 15:45:00 |
+------------+------------+---------------------+---------------------+
| work       |         10 | 2024-01-16 09:00:00 | 2024-01-16 12:00:00 |
+------------+------------+---------------------+---------------------+
```

#### 列出图片

```bash
python cli.py list-images [选项]
```

**选项：**
- `--album`: 指定相册名称
- `--search`: 搜索文件名（模糊匹配）
- `--start-date`: 开始日期（格式：YYYY-MM-DD）
- `--end-date`: 结束日期（格式：YYYY-MM-DD）
- `--page`: 页码（默认：1）
- `--page-size`: 每页数量（默认：50）
- `--db-path`: 数据库文件路径

**示例：**
```bash
# 列出指定相册的图片
python cli.py list-images --album vacation

# 搜索文件名
python cli.py list-images --search beach

# 按时间范围过滤
python cli.py list-images --start-date 2024-01-01 --end-date 2024-01-31

# 分页查询
python cli.py list-images --page 2 --page-size 20
```

**输出示例：**
```
✅ 找到 2 张图片 (第 1 页):

+-----------+-----------+---------+---------------------+
| 文件名    | 相册      | 大小    | 上传时间            |
+===========+===========+=========+=====================+
| beach.jpg | vacation  | 2.50 MB | 2024-01-15 10:35:00 |
+-----------+-----------+---------+---------------------+
| sunset.jpg| vacation  | 3.20 MB | 2024-01-15 11:20:00 |
+-----------+-----------+---------+---------------------+
```

#### 搜索图片

```bash
python cli.py search <关键词> [选项]
```

**选项：**
- `--page`: 页码（默认：1）
- `--page-size`: 每页数量（默认：50）
- `--db-path`: 数据库文件路径

**示例：**
```bash
# 搜索图片
python cli.py search beach

# 分页搜索
python cli.py search photo --page 2
```

#### 删除相册

```bash
python cli.py delete-album <相册名称> [选项]
```

**选项：**
- `-y, --yes`: 跳过确认提示
- `--db-path`: 数据库文件路径

**示例：**
```bash
# 删除相册（会提示确认）
python cli.py delete-album old-photos

# 删除相册（跳过确认）
python cli.py delete-album old-photos -y
```

**注意：** 删除相册会同时删除该相册下的所有图片记录（仅删除数据库记录，不会删除 ImgBB 上的图片）。

#### 显示统计信息

```bash
python cli.py stats [选项]
```

**选项：**
- `--db-path`: 数据库文件路径

**示例：**
```bash
python cli.py stats
```

**输出示例：**
```
📊 数据库统计信息

📁 相册总数: 5
🖼️  图片总数: 150
📂 空相册数: 1
💾 图片总大小: 450.25 MB
🗄️  数据库大小: 2.50 MB

📁 最大相册: vacation (50 张图片)
🕒 最近上传: sunset.jpg
   相册: vacation
   时间: 2024-01-15 15:45:00
```

### 3. 导出命令

#### 导出相册信息

```bash
python cli.py export <输出文件> [选项]
```

**选项：**
- `--format`: 导出格式（json 或 markdown，默认：json）
- `--album`: 指定相册名称（不指定则导出所有相册）
- `--db-path`: 数据库文件路径

**示例：**
```bash
# 导出为 JSON 格式
python cli.py export albums.json --format json

# 导出为 Markdown 格式
python cli.py export albums.md --format markdown

# 导出指定相册
python cli.py export vacation.json --format json --album vacation
```

**JSON 格式示例：**
```json
{
  "export_time": "2024-01-15 16:00:00",
  "total_albums": 2,
  "total_images": 35,
  "albums": [
    {
      "name": "vacation",
      "image_count": 25,
      "created_at": "2024-01-15 10:30:00",
      "images": [
        {
          "file_name": "beach.jpg",
          "url": "https://i.ibb.co/xxxxx/beach.jpg",
          "display_url": "https://ibb.co/xxxxx",
          "size": 2048576,
          "uploaded_at": "2024-01-15 10:35:00"
        }
      ]
    }
  ]
}
```

#### 生成 HTML 相册页面

```bash
python cli.py generate-html [选项]
```

**选项：**
- `--output`: 输出文件路径（默认：albums.html）
- `--album`: 指定相册名称（不指定则生成所有相册）
- `--db-path`: 数据库文件路径

**示例：**
```bash
# 生成所有相册的 HTML 页面
python cli.py generate-html --output albums.html

# 生成指定相册的 HTML 页面
python cli.py generate-html --output vacation.html --album vacation
```

**HTML 页面特性：**
- 📱 响应式设计，支持移动端
- 🔍 实时搜索和筛选
- 📁 相册导航栏
- 🖼️ 图片懒加载
- 🎨 美观的网格布局
- 🔗 查看、下载、删除链接

## 环境变量

可以通过 `.env` 文件设置环境变量：

```bash
# .env 文件
IMGBB_API_KEY=your_api_key_here
```

然后在命令中就不需要指定 `--api-key` 参数了。

## 数据库路径

默认情况下，数据库文件保存在当前目录的 `imgbb_albums.db`。你可以通过 `--db-path` 参数指定自定义路径：

```bash
python cli.py list-albums --db-path /path/to/custom.db
```

## 彩色输出

CLI 使用 `colorama` 库提供彩色输出，使界面更加友好：

- ✅ 绿色：成功消息
- ❌ 红色：错误消息
- ⚠️ 黄色：警告消息
- ℹ️ 蓝色：信息消息

## 表格格式

CLI 使用 `tabulate` 库提供美观的表格格式输出。如果未安装这些库，CLI 会自动降级到简单文本格式。

## 常见问题

### 1. 如何获取 ImgBB API Key？

访问 [ImgBB API](https://api.imgbb.com/) 注册账号并获取 API Key。

### 2. 数据库文件在哪里？

默认在当前目录的 `imgbb_albums.db`，可以通过 `--db-path` 参数自定义。

### 3. 删除相册会删除 ImgBB 上的图片吗？

不会。删除相册只会删除本地数据库中的记录，不会影响 ImgBB 上已上传的图片。

### 4. 如何备份数据库？

直接复制 `imgbb_albums.db` 文件即可。

### 5. 支持哪些图片格式？

支持 ImgBB 支持的所有格式：JPG, PNG, GIF, BMP, TIFF, WEBP 等。

## 完整工作流示例

```bash
# 1. 批量上传图片并启用数据库
python cli.py batch ./vacation-photos --enable-db --api-key YOUR_API_KEY

# 2. 查看所有相册
python cli.py list-albums

# 3. 查看指定相册的图片
python cli.py list-images --album vacation-photos

# 4. 搜索图片
python cli.py search beach

# 5. 查看统计信息
python cli.py stats

# 6. 导出为 JSON
python cli.py export backup.json --format json

# 7. 生成 HTML 相册页面
python cli.py generate-html --output vacation.html --album vacation-photos

# 8. 删除旧相册
python cli.py delete-album old-photos -y
```

## 技术支持

如有问题，请查看项目文档或提交 Issue。

# 快速开始指南

## 1. 安装

```bash
# 进入项目目录
cd imgbb-uploader-python

# 安装依赖
pip install -r requirements.txt
```

## 2. 获取 API Key

1. 访问 [ImgBB API](https://api.imgbb.com/)
2. 注册账户
3. 获取你的 API Key

## 3. 配置

复制 `.env.example` 为 `.env`：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 API Key：

```bash
IMGBB_API_KEY=your_api_key_here
```

## 4. 使用示例

### 方式 1: 命令行工具

```bash
# 上传单张图片
python cli.py upload test.jpg

# 上传并设置文件名
python cli.py upload test.jpg --name my-image

# 上传并设置过期时间（1小时）
python cli.py upload test.jpg --expiration 3600

# 批量上传文件夹
python cli.py batch ./images

# 批量上传并生成报告
python cli.py batch ./images --output-report report.json --output-html gallery.html

# 指定并发数
python cli.py batch ./images --concurrent 5
```

### 方式 2: Python 代码

#### 单张上传

```python
from imgbb_uploader import ImgBBUploader

# 创建上传器
uploader = ImgBBUploader(api_key="your_api_key")

# 上传图片
result = uploader.upload_file("test.jpg")

if result["success"]:
    print(f"上传成功: {result['data']['url']}")
else:
    print(f"上传失败: {result['error']['message']}")
```

#### 批量上传

```python
from batch_uploader import BatchUploader

# 创建批量上传器
batch = BatchUploader(api_key="your_api_key", max_concurrent=3)

# 批量上传
summary = batch.upload_folder(
    folder_path="./images",
    output_report="report.json",
    output_html="gallery.html"
)

print(f"成功: {summary['successful']}/{summary['total_files']}")
```

### 方式 3: 运行示例脚本

```bash
# 单张上传示例
python examples/example_single.py

# 批量上传示例
python examples/example_batch.py
```

## 5. 测试

创建测试文件夹和图片：

```bash
# 创建测试文件夹
mkdir test-images
mkdir test-images/subfolder

# 放入一些测试图片
# （手动复制图片到 test-images/ 文件夹）
```

然后运行批量上传：

```bash
python cli.py batch ./test-images --output-html album.html
```

在浏览器中打开 `album.html` 查看相册。

## 常见问题

### 1. ModuleNotFoundError

确保已安装依赖：

```bash
pip install -r requirements.txt
```

### 2. API Key 错误

检查 `.env` 文件中的 API Key 是否正确。

### 3. 文件大小限制

ImgBB 限制单个文件最大 32MB。

### 4. 速率限制

免费账户有速率限制，如遇到 429 错误，请等待后重试。

## 下一步

- 查看 [README.md](README.md) 了解完整功能
- 查看 [examples/](examples/) 目录了解更多示例
- 阅读代码注释了解详细用法

## 支持

如有问题，请查看文档或提交 Issue。

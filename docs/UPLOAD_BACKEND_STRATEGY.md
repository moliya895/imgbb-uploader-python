# 上传后端策略模式文档

## 概述

UploadService 已重构为支持多后端的策略模式架构，允许灵活切换不同的图片上传服务。

## 架构设计

### 核心组件

```
app/services/upload_backends/
├── __init__.py              # 模块导出
├── base_backend.py          # 抽象基类
├── imgbb_backend.py         # ImgBB 后端实现
└── telegram_backend.py      # Telegram 后端实现
```

### 类图

```
BaseUploadBackend (抽象基类)
    ├── upload_file()        # 抽象方法：上传文件
    ├── get_backend_name()   # 抽象方法：获取后端名称
    ├── is_configured()      # 抽象方法：检查配置
    └── validate_file()      # 验证文件（可覆盖）

ImgBBBackend (ImgBB 实现)
    ├── upload_file()        # 上传到 ImgBB
    ├── get_backend_name()   # 返回 "imgbb"
    ├── is_configured()      # 检查 IMGBB_API_KEY
    └── validate_file()      # 验证文件格式和大小（最大 32MB）

TelegramBackend (Telegram 实现)
    ├── upload_file()        # 上传到 Telegram
    ├── get_backend_name()   # 返回 "telegram"
    ├── is_configured()      # 检查 TELEGRAM_BOT_TOKEN 和 TELEGRAM_CHAT_ID
    └── validate_file()      # 验证文件格式和大小（最大 10MB）
```

## 使用方法

### 1. 基本使用

```python
from app.services.upload_service import UploadService

# 获取后端实例
imgbb_backend = UploadService.get_backend("imgbb")
telegram_backend = UploadService.get_backend("telegram")

# 检查后端是否已配置
if imgbb_backend.is_configured():
    print("ImgBB 已配置")

if telegram_backend.is_configured():
    print("Telegram 已配置")
```

### 2. 上传单张图片

```python
from app.services.upload_service import UploadService

# 使用 ImgBB 后端（默认）
result = await UploadService.upload_single_image(
    db=db,
    client=client,  # 保留以向后兼容
    file_path="path/to/image.jpg",
    album_name="my_album",
    backend="imgbb"  # 可选，默认 "imgbb"
)

# 使用 Telegram 后端
result = await UploadService.upload_single_image(
    db=db,
    client=client,
    file_path="path/to/image.jpg",
    album_name="my_album",
    backend="telegram"
)
```

### 3. 批量上传图片

```python
from app.services.upload_service import UploadService

# 批量上传到 ImgBB
result = await UploadService.upload_batch_images(
    db=db,
    client=client,
    file_paths=["image1.jpg", "image2.jpg", "image3.jpg"],
    album_name="my_album",
    backend="imgbb"
)

# 批量上传到 Telegram
result = await UploadService.upload_batch_images(
    db=db,
    client=client,
    file_paths=["image1.jpg", "image2.jpg", "image3.jpg"],
    album_name="my_album",
    backend="telegram"
)
```

### 4. 动态选择后端

```python
from app.services.upload_service import UploadService

# 检查哪些后端可用
backends = ["imgbb", "telegram"]
available_backends = [
    backend for backend in backends
    if UploadService.is_backend_configured(backend)
]

if not available_backends:
    print("没有可用的后端")
else:
    # 使用第一个可用的后端
    selected_backend = available_backends[0]
    result = await UploadService.upload_single_image(
        db=db,
        client=client,
        file_path="image.jpg",
        album_name="my_album",
        backend=selected_backend
    )
```

## 后端配置

### ImgBB 配置

在 `.env` 文件中设置：

```env
IMGBB_API_KEY=your_imgbb_api_key_here
```

### Telegram 配置

在 `.env` 文件中设置：

```env
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
TELEGRAM_CHAT_ID=your_telegram_chat_id_here
```

## 后端特性对比

| 特性 | ImgBB | Telegram |
|------|-------|----------|
| 最大文件大小 | 32MB | 10MB |
| 支持格式 | JPG, PNG, GIF, BMP, WebP | JPG, PNG, GIF, BMP, WebP |
| 速率限制 | 无明确限制 | 30 req/s |
| 过期时间 | 支持 | 不支持 |
| 图片指纹清除 | 支持 | 不需要 |
| 删除 URL | 支持 | 不支持 |
| 文件 ID | 支持 | 支持 |

## 返回值格式

### 成功响应

```python
{
    'success': True,
    'data': {
        'id': 123,                    # 数据库 ID
        'album_id': 1,                # 相册 ID
        'file_name': 'image.jpg',     # 文件名
        'url': 'https://...',         # 图片 URL
        'display_url': 'https://...', # 展示页面 URL
        'delete_url': 'https://...',  # 删除 URL（ImgBB）
        'size': 1024000,              # 文件大小（字节）
        'uploaded_at': '2024-01-01T00:00:00',
        'upload_backend': 'imgbb',    # 使用的后端
        'telegram_file_id': 'xxx'     # Telegram 文件 ID（仅 Telegram）
    }
}
```

### 失败响应

```python
{
    'success': False,
    'error': {
        'type': 'validation',         # 错误类型
        'message': '文件不存在'        # 错误信息
    }
}
```

## 错误类型

- `validation`: 文件验证失败（不存在、格式不支持、过大等）
- `configuration`: 后端未配置
- `api`: API 调用失败
- `rate_limit`: 超过速率限制（Telegram）
- `upload`: 上传失败
- `internal`: 内部错误

## 扩展新后端

要添加新的上传后端，只需：

1. 创建新的后端类，继承 `BaseUploadBackend`
2. 实现所有抽象方法
3. 在 `UploadService.get_backend()` 中添加新后端的创建逻辑

### 示例：添加自定义后端

```python
from app.services.upload_backends.base_backend import BaseUploadBackend

class CustomBackend(BaseUploadBackend):
    """自定义上传后端"""

    async def upload_file(self, file_path: str, name: str = None, **kwargs):
        # 实现上传逻辑
        pass

    def get_backend_name(self) -> str:
        return "custom"

    def is_configured(self) -> bool:
        # 检查配置
        return True

    def validate_file(self, file_path: str):
        # 验证文件
        return super().validate_file(file_path)
```

然后在 `UploadService` 中注册：

```python
@classmethod
def get_backend(cls, backend: str) -> BaseUploadBackend:
    if backend == "custom":
        instance = CustomBackend()
    # ... 其他后端
    return instance
```

## 向后兼容性

- `client` 参数保留以向后兼容，但不再使用
- 默认后端为 `"imgbb"`，保持与旧代码的兼容性
- 现有的 API 调用无需修改即可继续工作

## 最佳实践

1. **检查配置**：上传前检查后端是否已配置
2. **错误处理**：处理所有可能的错误类型
3. **后端选择**：根据文件大小和需求选择合适的后端
4. **速率限制**：使用 Telegram 时注意速率限制
5. **批量上传**：使用批量上传方法提高效率

## 测试

运行测试：

```bash
pytest tests/test_upload_backends.py -v
```

运行示例：

```bash
python examples/example_backend_strategy.py
```

## 相关文档

- [Telegram Bot 配置指南](TELEGRAM_SETUP.md)
- [ImgBB API 文档](https://api.imgbb.com/)
- [数据库迁移指南](DATABASE_MIGRATION.md)

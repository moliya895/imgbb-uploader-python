# 数据库迁移脚本

本目录包含数据库迁移脚本，用于更新数据库结构以支持新功能。

## 迁移脚本列表

### add_telegram_fields_sqlite.py

**用途**: 为 Image 表添加 Telegram 上传后端支持字段

**添加的字段**:
- `upload_backend` (VARCHAR(50), 默认 'imgbb'): 上传后端标识
- `telegram_file_id` (VARCHAR(255), 可选): Telegram 文件 ID
- `telegram_chat_id` (VARCHAR(255), 可选): Telegram 聊天 ID

**添加的索引**:
- `idx_images_upload_backend`: 为 `upload_backend` 字段创建索引，提高查询性能

**使用方法**:

```bash
# SQLite 数据库（默认）
python migrations/add_telegram_fields_sqlite.py
```

**注意事项**:
- 脚本会自动检查字段是否已存在，避免重复迁移
- 对于现有的图片记录，`upload_backend` 会自动设置为 'imgbb'
- 迁移过程是安全的，不会影响现有数据

### add_telegram_fields.py

**用途**: MySQL/PostgreSQL 版本的迁移脚本（使用标准 SQL）

**使用方法**:

```bash
# MySQL/PostgreSQL 数据库
python migrations/add_telegram_fields.py
```

## 迁移后验证

运行测试脚本验证迁移是否成功：

```bash
python tests/test_image_model.py
```

## 数据库结构

迁移后的 `images` 表结构：

| 字段名 | 类型 | 说明 | 索引 |
|--------|------|------|------|
| id | INTEGER | 主键 | PRIMARY KEY |
| album_id | INTEGER | 相册 ID | INDEX |
| file_name | VARCHAR(255) | 文件名 | INDEX |
| file_path | VARCHAR(1000) | 文件路径 | UNIQUE INDEX |
| url | VARCHAR(500) | 图片 URL | - |
| display_url | VARCHAR(500) | 显示 URL | - |
| delete_url | VARCHAR(500) | 删除 URL | - |
| size | BIGINT | 文件大小 | - |
| uploaded_at | DATETIME | 上传时间 | - |
| is_favorite | BOOLEAN | 是否收藏 | INDEX |
| favorited_at | DATETIME | 收藏时间 | INDEX |
| **upload_backend** | **VARCHAR(50)** | **上传后端** | **INDEX** |
| **telegram_file_id** | **VARCHAR(255)** | **Telegram 文件 ID** | - |
| **telegram_chat_id** | **VARCHAR(255)** | **Telegram 聊天 ID** | - |

## 回滚

如果需要回滚迁移（不推荐），可以手动执行以下 SQL：

```sql
-- SQLite
ALTER TABLE images DROP COLUMN upload_backend;
ALTER TABLE images DROP COLUMN telegram_file_id;
ALTER TABLE images DROP COLUMN telegram_chat_id;
DROP INDEX idx_images_upload_backend;
```

**警告**: SQLite 不支持 DROP COLUMN，需要使用表重建方式回滚。

## 常见问题

### Q: 迁移脚本可以重复运行吗？

A: 可以。脚本会自动检查字段是否已存在，如果已存在则跳过迁移。

### Q: 迁移会影响现有数据吗？

A: 不会。迁移只添加新字段，不会修改或删除现有数据。现有图片的 `upload_backend` 会自动设置为 'imgbb'。

### Q: 如何验证迁移是否成功？

A: 运行 `python tests/test_image_model.py` 测试脚本，或使用以下命令查看表结构：

```bash
python -c "from sqlalchemy import create_engine, inspect; from app.database import DATABASE_URL; engine = create_engine(DATABASE_URL); inspector = inspect(engine); columns = inspector.get_columns('images'); [print(f'{col[\"name\"]}: {col[\"type\"]}') for col in columns]"
```

### Q: 支持哪些数据库？

A: 
- SQLite: 使用 `add_telegram_fields_sqlite.py`
- MySQL/PostgreSQL: 使用 `add_telegram_fields.py`

## 相关文档

- [Image 模型定义](../app/models.py)
- [数据库配置](../app/database.py)
- [测试脚本](../tests/test_image_model.py)

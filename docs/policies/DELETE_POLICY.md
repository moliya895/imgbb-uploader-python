# 删除策略说明

## 设计决策

本项目的删除功能**只删除数据库记录，不调用 ImgBB API 删除图片，也不跳转到 ImgBB 删除页面**。

## 原因

1. **图片永久保存**：上传到 ImgBB 的图片会永久保存在云端
2. **数据库管理**：本地数据库只是用于管理和组织图片的元数据
3. **防止误删**：避免因误操作导致云端图片被永久删除
4. **灵活性**：可以随时重新导入图片记录到数据库
5. **安全性**：不自动打开删除链接，避免意外删除

## 删除功能说明

### 1. 删除相册 (`delete_album`)

**功能**：删除数据库中的相册记录及其所有图片记录

**影响范围**：
- ✅ 删除数据库中的相册记录
- ✅ 删除数据库中该相册的所有图片记录
- ❌ **不会**删除 ImgBB 云端的图片
- ❌ **不会**跳转到 ImgBB 删除页面

**使用方法**：
```bash
python cli.py delete-album "相册名称"
```

### 2. 删除图片 (`delete_image`)

**功能**：删除数据库中的单个图片记录

**影响范围**：
- ✅ 删除数据库中的图片记录
- ❌ **不会**删除 ImgBB 云端的图片
- ❌ **不会**跳转到 ImgBB 删除页面

**代码示例**：
```python
with AlbumManager.from_env() as manager:
    manager.delete_image(image_id=123)
```

### 3. 清理空相册 (`clean_empty_albums`)

**功能**：删除数据库中没有图片的空相册

**影响范围**：
- ✅ 删除数据库中的空相册记录
- ❌ **不会**影响 ImgBB 云端

## HTML 页面中的删除按钮

生成的 HTML 页面中包含删除按钮，但这些按钮：

- ❌ **不会**自动调用 ImgBB API
- ❌ **不会**跳转到 ImgBB 的删除页面
- ✅ 只会显示提示信息，说明如何手动删除
- ✅ 提供 CLI 命令用于删除数据库记录

**行为说明**：

1. **批量删除按钮**：显示提示信息，不打开任何页面
2. **单图删除按钮**：显示提示信息，不打开任何页面
3. **相册删除按钮**：显示操作说明对话框，提供 CLI 命令

## 如果需要删除云端图片

如果确实需要删除 ImgBB 云端的图片，可以：

### 方法 1：手动删除（推荐）

1. 从数据库中获取图片的 `delete_url`
2. 在浏览器中访问该 URL
3. 在 ImgBB 网站上手动删除

### 方法 2：使用 delete_url

每个图片记录都包含 `delete_url` 字段，可以通过访问该 URL 删除云端图片：

```python
import requests

# 获取图片的 delete_url
with AlbumManager.from_env() as manager:
    images = manager.get_album_images("相册名称")
    for img in images:
        delete_url = img['delete_url']
        # 访问 delete_url 即可删除云端图片
        # response = requests.get(delete_url)
        print(f"删除 URL: {delete_url}")
```

**⚠️ 警告**：删除云端图片后无法恢复！

## 数据库字段

虽然不调用删除 API，但数据库仍然保存 `delete_url` 字段：

```python
class Image(Base):
    # ...
    delete_url = Column(String(500), nullable=False)  # 保留用于手动删除
```

**保留原因**：
- 提供手动删除的选项
- 完整保存 ImgBB 返回的所有信息
- 方便未来扩展功能

## HTML 页面中的删除按钮

生成的 HTML 页面中包含删除按钮，但这些按钮：

- ❌ **不会**自动调用 ImgBB API
- ✅ 可以用于跳转到 ImgBB 的删除页面
- ✅ 需要用户手动确认删除

## 总结

| 操作 | 数据库 | ImgBB 云端 |
|------|--------|-----------|
| 删除相册 | ✅ 删除 | ❌ 不删除 |
| 删除图片 | ✅ 删除 | ❌ 不删除 |
| 清理空相册 | ✅ 删除 | ❌ 不影响 |

**核心原则**：本地数据库只管理元数据，不影响云端图片。

# 上传失败调试指南

## 问题描述

用户报告上传图片时失败，错误信息为"上传失败"，没有详细的错误原因。

## 调试工具

### 1. 测试页面

打开调试页面：`http://localhost:8000/static/test/test-upload-debug.html`

这个页面提供：
- ✅ API 连接检查
- ✅ 相册列表查看
- ✅ 单张图片上传测试
- ✅ 详细的调试日志

### 2. Python 测试脚本

运行测试脚本：
```bash
python test_upload.py
```

需要先修改脚本中的 `TEST_IMAGE_PATH` 变量，指向一个实际的图片文件。

## 常见失败原因

### 1. ImgBB API Key 未配置或无效

**症状**：
- 所有图片上传都失败
- 错误信息可能包含"API key"或"authentication"

**解决方法**：
1. 检查 `.env` 文件中的 `IMGBB_API_KEY`
2. 确认 API Key 是有效的（在 ImgBB 官网获取）
3. 重启服务器使配置生效

```bash
# .env 文件示例
IMGBB_API_KEY=your_actual_api_key_here
```

### 2. 文件大小超过限制

**症状**：
- 大文件上传失败
- 小文件上传成功

**解决方法**：
- ImgBB 免费账户限制：单个文件最大 32MB
- 检查文件大小：`upload_service.py` 中的 `MAX_FILE_SIZE`

### 3. 文件格式不支持

**症状**：
- 特定格式的文件上传失败
- 其他格式正常

**解决方法**：
- 检查 `upload_service.py` 中的 `ALLOWED_EXTENSIONS`
- 当前支持：`.jpg`, `.jpeg`, `.png`, `.gif`, `.bmp`, `.webp`

### 4. 网络连接问题

**症状**：
- 上传超时
- 间歇性失败

**解决方法**：
- 检查网络连接
- 检查 ImgBB 服务是否可访问
- 增加超时时间

### 5. 数据库连接问题

**症状**：
- 上传到 ImgBB 成功，但保存到数据库失败
- 错误信息包含"database"或"SQL"

**解决方法**：
- 检查数据库连接配置
- 查看服务器日志

### 6. 文件名包含特殊字符

**症状**：
- 特定文件名的图片上传失败
- 例如：包含中文、特殊符号的文件名

**解决方法**：
- 检查文件名编码
- 可能需要对文件名进行处理

## 调试步骤

### 步骤 1: 检查服务器日志

查看服务器控制台输出，寻找错误信息：

```bash
# 如果使用 uvicorn 运行
uvicorn app.main:app --reload

# 查看日志中的错误
```

### 步骤 2: 使用调试页面

1. 打开 `http://localhost:8000/static/test/test-upload-debug.html`
2. 点击"检查 API" - 确认服务器运行正常
3. 点击"检查相册" - 确认可以访问数据库
4. 选择一个小图片（< 1MB）
5. 点击"测试上传"
6. 查看详细的调试日志

### 步骤 3: 检查浏览器控制台

1. 打开浏览器开发者工具（F12）
2. 切换到"Console"标签
3. 查看是否有 JavaScript 错误
4. 切换到"Network"标签
5. 查看上传请求的详细信息：
   - 请求 URL
   - 请求方法
   - 请求头
   - 请求体
   - 响应状态码
   - 响应内容

### 步骤 4: 测试 ImgBB API

直接测试 ImgBB API 是否可用：

```bash
curl -X POST "https://api.imgbb.com/1/upload" \
  -F "key=YOUR_API_KEY" \
  -F "image=@test_image.jpg"
```

如果这个请求失败，说明 ImgBB API Key 有问题。

### 步骤 5: 检查文件权限

确保服务器有权限读取上传的文件：

```bash
# Linux/Mac
ls -la /tmp/

# Windows
dir %TEMP%
```

## 前端改进

已在 `static/upload-folder.html` 中添加：

1. **详细的错误日志**
   - 显示 HTTP 状态码
   - 显示完整的错误信息
   - 显示响应内容

2. **控制台调试信息**
   - 文件名、大小、相册
   - 响应状态和内容
   - 错误堆栈

3. **重试机制**
   - 失败后自动重试（最多 3 次）
   - 显示重试次数
   - 显示详细的错误原因

## 后端改进建议

### 1. 添加更详细的错误信息

在 `app/services/upload_service.py` 中：

```python
except Exception as e:
    logger.error(f"图片上传失败: {e}", exc_info=True)  # 记录完整堆栈
    return {
        'success': False,
        'error': {
            'type': 'internal',
            'message': f"上传失败: {str(e)}",
            'details': str(e)  # 添加详细信息
        }
    }
```

### 2. 添加请求日志

记录每个上传请求的详细信息：

```python
logger.info(f"收到上传请求: 文件={file_path}, 相册={album_name}, 大小={file_size}")
```

### 3. 添加 ImgBB API 响应日志

记录 ImgBB API 的响应：

```python
logger.debug(f"ImgBB API 响应: {result}")
```

## 针对当前问题的分析

根据您提供的日志：

```
[20:13:15] ✗ ASMR - 芙@fufu [舔耳骚语]贫乳白虎萝莉极品福利姬私拍 有水印 [136P99V]_001.webp 上传失败，重试中... (1/3)
```

**可能的原因**：

1. **文件名过长** - 文件名包含很多字符，可能超过某些限制
2. **特殊字符** - 文件名包含中文和特殊符号
3. **ImgBB API 限制** - 可能触发了 ImgBB 的速率限制
4. **文件大小** - WebP 文件可能较大

**建议的测试**：

1. 先测试一个简单文件名的图片（如 `test.jpg`）
2. 如果成功，说明是文件名问题
3. 如果失败，说明是 API 或配置问题

## 快速诊断命令

```bash
# 1. 检查服务器是否运行
curl http://localhost:8000/api/albums

# 2. 检查 .env 文件
cat .env | grep IMGBB_API_KEY

# 3. 查看服务器日志
# (在运行服务器的终端中查看)

# 4. 测试上传（使用 Python 脚本）
python test_upload.py
```

## 总结

1. ✅ 已创建调试页面：`static/test/test-upload-debug.html`
2. ✅ 已创建测试脚本：`test_upload.py`
3. ✅ 已改进前端错误日志
4. ⏳ 需要查看服务器日志确定具体错误原因
5. ⏳ 需要测试简单文件名的图片

**下一步**：
1. 打开调试页面测试上传
2. 查看服务器控制台的错误信息
3. 根据错误信息进行针对性修复

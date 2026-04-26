# Bugfix Requirements Document

## Introduction

用户上传图片时，文件名未能保留原始名称，而是被替换为临时文件的随机名称（如 frame_1.jpg, frame_2.jpg）。这导致用户在查看相册时无法识别图片的原始文件名，影响了用户体验和文件管理。

本次修复将确保上传到 ImgBB 和保存到数据库时都使用原始文件名，而不是临时文件的随机名称。

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN 用户通过 `/api/upload` 端点上传文件时 THEN 系统使用临时文件的随机名称（如 tmpdwodghlbh.jpg）作为上传到 ImgBB 的文件名

1.2 WHEN 系统调用 `ImageService.add_image()` 保存图片记录时 THEN 系统使用 `Path(file_path).name`（临时文件名）而不是原始文件名

1.3 WHEN 系统调用 `ImgBBClient.upload_file()` 且未指定 name 参数时 THEN 系统使用 `Path(file_path).stem`（临时文件名，不含扩展名）作为上传名称

1.4 WHEN 用户通过 `/api/upload/batch` 端点批量上传文件时 THEN 系统同样使用临时文件名而不是原始文件名

### Expected Behavior (Correct)

2.1 WHEN 用户通过 `/api/upload` 端点上传文件时 THEN 系统 SHALL 将 `file.filename`（原始文件名）传递给上传服务

2.2 WHEN 系统调用 `UploadService.upload_single_image()` 时 THEN 系统 SHALL 接收并使用原始文件名参数

2.3 WHEN 系统调用 `ImgBBClient.upload_file()` 时 THEN 系统 SHALL 显式传递原始文件名作为 name 参数

2.4 WHEN 系统调用 `ImageService.add_image()` 保存图片记录时 THEN 系统 SHALL 使用原始文件名而不是临时文件路径的文件名

2.5 WHEN 用户通过 `/api/upload/batch` 端点批量上传文件时 THEN 系统 SHALL 为每个文件保留其原始文件名

### Unchanged Behavior (Regression Prevention)

3.1 WHEN 上传过程中创建临时文件时 THEN 系统 SHALL CONTINUE TO 使用 `tempfile.NamedTemporaryFile()` 创建临时文件

3.2 WHEN 上传完成后 THEN 系统 SHALL CONTINUE TO 删除临时文件以释放磁盘空间

3.3 WHEN 文件验证失败时 THEN 系统 SHALL CONTINUE TO 返回相应的错误信息

3.4 WHEN 上传到 ImgBB 成功后 THEN 系统 SHALL CONTINUE TO 返回包含 url、display_url、delete_url 等完整信息的响应

3.5 WHEN 批量上传时 THEN 系统 SHALL CONTINUE TO 使用信号量限制并发数并返回每个文件的上传结果

3.6 WHEN 数据库操作失败时 THEN 系统 SHALL CONTINUE TO 执行回滚操作

## Bug Condition Analysis

### Bug Condition Function

```pascal
FUNCTION isBugCondition(X)
  INPUT: X of type UploadRequest
  OUTPUT: boolean
  
  // 当上传请求包含原始文件名但系统使用临时文件名时，bug 条件成立
  RETURN (X.original_filename EXISTS) AND 
         (X.temp_file_path IS_USED_AS_NAME)
END FUNCTION
```

### Property Specification - Fix Checking

```pascal
// Property: Fix Checking - 原始文件名保留
FOR ALL X WHERE isBugCondition(X) DO
  result ← upload_with_fix'(X)
  ASSERT result.file_name = X.original_filename AND
         result.imgbb_name = X.original_filename AND
         result.db_record.file_name = X.original_filename
END FOR
```

### Property Specification - Preservation Checking

```pascal
// Property: Preservation Checking - 上传功能不受影响
FOR ALL X WHERE NOT isBugCondition(X) DO
  ASSERT upload_with_fix'(X) = upload_original(X)
END FOR
```

**Key Definitions:**
- **F**: 原始上传函数 - 使用临时文件名的代码
- **F'**: 修复后的上传函数 - 使用原始文件名的代码
- **isBugCondition(X)**: 当上传请求包含原始文件名时返回 true
- **Counterexample**: 上传 "my-photo.jpg" 后，ImgBB 和数据库中显示为 "tmpdwodghlbh.jpg"

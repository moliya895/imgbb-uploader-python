# Bugfix Design Document

## Bug Details

### Root Cause Analysis

**问题位置 1: `app/routers/upload.py`**
- **当前行为**: 接收 `UploadFile` 对象，其中 `file.filename` 包含原始文件名，但只将临时文件路径传递给服务层
- **问题**: 原始文件名信息丢失

**问题位置 2: `app/services/upload_service.py`**
- **当前行为**: `upload_single_image()` 方法使用 `Path(file_path).name` 获取文件名
- **问题**: 获取的是临时文件的随机名称（如 `tmpdwodghlbh.jpg`）而不是原始文件名

**问题位置 3: `app/utils/imgbb_client.py`**
- **当前行为**: `upload_file()` 方法在 `name` 参数为 `None` 时使用 `Path(file_path).stem`
- **问题**: 提取的是临时文件名（不含扩展名）

### Data Flow (Current - Buggy)

```
用户上传 "my-photo.jpg"
    ↓
upload.py: file.filename = "my-photo.jpg"
    ↓
创建临时文件: tmp_file_path = "/tmp/tmpdwodghlbh.jpg"
    ↓
upload_service.py: 只接收 tmp_file_path
    ↓
imgbb_client.py: name = Path(tmp_file_path).stem = "tmpdwodghlbh"
    ↓
ImgBB 和数据库: 文件名 = "tmpdwodghlbh" ❌
```

### Data Flow (Fixed)

```
用户上传 "my-photo.jpg"
    ↓
upload.py: original_filename = file.filename = "my-photo.jpg"
    ↓
创建临时文件: tmp_file_path = "/tmp/tmpdwodghlbh.jpg"
    ↓
upload_service.py: 接收 tmp_file_path + original_filename
    ↓
imgbb_client.py: name = Path(original_filename).stem = "my-photo"
    ↓
ImgBB 和数据库: 文件名 = "my-photo.jpg" ✅
```

## Fix Implementation

### 修改 1: `app/routers/upload.py`

**修改函数**: `upload_image()` 和 `upload_batch_images()`

**变更内容**:
1. 在单文件上传中，提取 `file.filename` 并传递给服务层
2. 在批量上传中，为每个文件保存原始文件名和临时文件路径的映射

**修改后的函数调用**:
```python
# 单文件上传
result = await UploadService.upload_single_image(
    db, client, tmp_file_path, album_name, expiration,
    original_filename=file.filename  # 新增参数
)

# 批量上传
result = await UploadService.upload_batch_images(
    db, client, tmp_file_paths, album_name,
    original_filenames=original_filenames  # 新增参数
)
```

### 修改 2: `app/services/upload_service.py`

**修改函数**: `upload_single_image()` 和 `upload_batch_images()`

**变更内容**:
1. 添加 `original_filename` 参数到 `upload_single_image()`
2. 添加 `original_filenames` 参数到 `upload_batch_images()`
3. 将原始文件名传递给 `ImgBBClient.upload_file()`
4. 将原始文件名传递给 `ImageService.add_image()`

**修改后的函数签名**:
```python
@staticmethod
async def upload_single_image(
    db: Session,
    client: ImgBBClient,
    file_path: str,
    album_name: str,
    expiration: Optional[int] = None,
    original_filename: Optional[str]= None  # 新增参数
) -> Dict[str, Any]:
    ...
```

**修改后的调用**:
```python
# 上传到 ImgBB 时传递原始文件名
result = await client.upload_file(
    file_path,
    name=Path(original_filename).stem if original_filename else None,
    expiration=expiration
)

# 保存到数据库时使用原始文件名
image = ImageService.add_image(
    db=db,
    album_id=album.id,
    file_name=original_filename or Path(file_path).name,  # 使用原始文件名
    file_path=file_path,
    url=data['url'],
    display_url=data['url_viewer'],
    delete_url=data['delete_url'],
    size=data['size']
)
```

### 修改 3: `app/utils/imgbb_client.py`

**修改函数**: `upload_file()`

**变更内容**: 无需修改，因为服务层会显式传递 `name` 参数

**说明**: 
- 当前实现已经支持 `name` 参数
- 修复后，服务层会显式传递原始文件名，不再依赖默认行为

## Implementation Steps

### Step 1: 修改路由层 (`app/routers/upload.py`)

1.1 在 `upload_image()` 中提取原始文件名
```python
original_filename = file.filename
```

1.2 将原始文件名传递给服务层
```python
result = await UploadService.upload_single_image(
    db, client, tmp_file_path, album_name, expiration,
    original_filename=original_filename
)
```

1.3 在 `upload_batch_images()` 中创建文件名映射
```python
original_filenames = [file.filename for file in files]
```

1.4 将文件名列表传递给服务层
```python
result = await UploadService.upload_batch_images(
    db, client, tmp_file_paths, album_name,
    original_filenames=original_filenames
)
```

### Step 2: 修改服务层 (`app/services/upload_service.py`)

2.1 更新 `upload_single_image()` 函数签名，添加 `original_filename` 参数

2.2 在调用 `client.upload_file()` 时传递原始文件名
```python
name = Path(original_filename).stem if original_filename else None
result = await client.upload_file(file_path, name=name, expiration=expiration)
```

2.3 在调用 `ImageService.add_image()` 时使用原始文件名
```python
file_name = original_filename or Path(file_path).name
```

2.4 更新 `upload_batch_images()` 函数签名，添加 `original_filenames` 参数

2.5 在批量上传中，将原始文件名与临时文件路径配对传递

### Step 3: 验证修改

3.1 确保所有函数调用都传递了原始文件名

3.2 确保向后兼容：`original_filename` 参数为可选参数

3.3 确保批量上传中文件名和路径的对应关系正确

## Testing Strategy

### 探索性测试 (Bug Condition Exploration)

**目标**: 验证 bug 在未修复代码中确实存在

**测试用例**:
```python
def test_bug_condition_exploration():
    """
    探索性测试：验证原始代码中文件名不一致的问题
    
    预期：测试应该失败（检测到 bug）
    """
    # 上传文件 "test-image.jpg"
    response = upload_file("test-image.jpg", "test-album")
    
    # 检查返回的文件名
    assert response['data']['file_name'] == "test-image.jpg"  # 应该失败
    
    # 检查数据库中的文件名
    db_record = get_image_from_db(response['data']['id'])
    assert db_record.file_name == "test-image.jpg"  # 应该失败
```

### 修复检查 (Fix Checking)

**目标**: 验证修复后的代码正确保留原始文件名

**测试用例**:
```python
def test_fix_checking_single_upload():
    """
    修复检查：验证单文件上传保留原始文件名
    
    预期：测试应该通过
    """
    original_filename = "my-photo.jpg"
    
    # 上传文件
    response = upload_file(original_filename, "test-album")
    
    # 验证返回的文件名
    assert response['success'] == True
    assert response['data']['file_name'] == original_filename
    
    # 验证数据库中的文件名
    db_record = get_image_from_db(response['data']['id'])
    assert db_record.file_name == original_filename


def test_fix_checking_batch_upload():
    """
    修复检查：验证批量上传保留原始文件名
    
    预期：测试应该通过
    """
    original_filenames = ["photo1.jpg", "photo2.png", "photo3.webp"]
    
    # 批量上传
    response = batch_upload_files(original_filenames, "test-album")
    
    # 验证每个文件的文件名
    assert response['success'] == True
    for i, result in enumerate(response['data']['results']):
        assert result['success'] == True
        assert result['data']['file_name'] == original_filenames[i]
```

### 保留检查 (Preservation Checking)

**目标**: 验证修复不影响其他功能

**测试用例**:
```python
def test_preservation_checking_upload_flow():
    """
    保留检查：验证上传流程的其他功能不受影响
    
    预期：测试应该通过
    """
    # 测试文件验证
    response = upload_invalid_file("test.txt", "test-album")
    assert response['success'] == False
    assert 'validation' in response['error']['type']
    
    # 测试临时文件清理
    temp_files_before = count_temp_files()
    upload_file("test.jpg", "test-album")
    temp_files_after = count_temp_files()
    assert temp_files_before == temp_files_after  # 临时文件已清理
    
    # 测试并发限制
    response = batch_upload_files(["f{i}.jpg" for i in range(11)], "test-album")
    assert response['success'] == False
    assert '最多同时上传 10 个文件' in response['error']['message']
```

## Correctness Properties

### Property 1: 原始文件名保留 (Fix Checking)

```python
@given(
    filename=st.text(min_size=1, max_size=100).filter(lambda x: '.' in x),
    album_name=st.text(min_size=1, max_size=50)
)
def test_property_filename_preservation(filename, album_name):
    """
    属性：上传后的文件名应该与原始文件名一致
    
    FOR ALL filename, album_name:
        result = upload(filename, album_name)
        ASSERT result.file_name == filename
    """
    # 创建测试文件
    test_file = create_test_image(filename)
    
    try:
        # 上传文件
        response = upload_file(test_file, album_name)
        
        # 验证文件名保留
        assert response['success'] == True
        assert response['data']['file_name'] == filename
        
        # 验证数据库记录
        db_record = get_image_from_db(response['data']['id'])
        assert db_record.file_name == filename
        
    finally:
        cleanup_test_file(test_file)
```

### Property 2: 上传功能完整性 (Preservation Checking)

```python
@given(
    filename=st.text(min_size=1, max_size=100).filter(lambda x: '.' in x),
    album_name=st.text(min_size=1, max_size=50)
)
def test_property_upload_functionality(filename, album_name):
    """
    属性：修复后上传功能应该保持完整
    
    FOR ALL filename, album_name:
        result = upload(filename, album_name)
        ASSERT result contains (url, display_url, delete_url, size)
    """
    test_file = create_test_image(filename)
    
    try:
        response = upload_file(test_file, album_name)
        
        # 验证响应完整性
        assert response['success'] == True
        assert 'url' in response['data']
        assert 'display_url' in response['data']
        assert 'delete_url' in response['data']
        assert 'size' in response['data']
        assert response['data']['size'] > 0
        
    finally:
        cleanup_test_file(test_file)
```

## Backward Compatibility

### 兼容性保证

1. **可选参数**: `original_filename` 和 `original_filenames` 参数为可选参数，默认值为 `None`
2. **降级行为**: 如果未提供原始文件名，系统会回退到使用临时文件名（保持原有行为）
3. **API 不变**: 路由层的 API 接口不变，不影响现有客户端

### 迁移路径

1. **阶段 1**: 部署修复代码，所有新上传自动使用原始文件名
2. **阶段 2**: 现有数据库记录保持不变（可选：运行数据迁移脚本）
3. **阶段 3**: 验证所有上传都正确保留文件名

## Risk Assessment

### 低风险

- 修改仅涉及文件名传递，不影响核心上传逻辑
- 临时文件处理逻辑不变
- ImgBB API 调用方式不变

### 中风险

- 批量上传中文件名和路径的对应关系需要仔细验证
- 需要确保所有调用路径都传递了原始文件名

### 缓解措施

- 添加单元测试覆盖所有修改点
- 添加集成测试验证端到端流程
- 使用 PBT 进行广泛的输入测试
- 在生产环境部署前进行充分的测试

## Summary

**修改范围**: 3 个文件，5 个函数
**修改类型**: 参数传递优化
**向后兼容**: 是
**测试策略**: 探索性测试 + 修复检查 + 保留检查 + PBT
**风险等级**: 低到中
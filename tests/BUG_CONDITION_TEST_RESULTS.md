# Bug Condition 探索测试结果

## 测试概述

**测试文件**: `tests/test_filename_preservation_bug_condition.py`  
**测试日期**: 2024  
**测试目的**: 验证上传文件时原始文件名丢失的 bug 是否存在  
**预期结果**: 测试失败（证明 bug 存在）  
**实际结果**: ✅ 所有测试都失败了，成功检测到 bug

## 测试用例和反例

### 1. 简单文件名测试

**测试函数**: `test_bug_condition_simple_filename`

**测试用例**:
- 原始文件名: `my-photo.jpg`
- 返回的文件名: `tmpaiztyg4g.jpg`
- 临时文件路径: `C:\Users\hame\AppData\Local\Temp\tmpaiztyg4g.jpg`

**结论**: ❌ 文件名不一致，bug 存在

---

### 2. 中文文件名测试

**测试函数**: `test_bug_condition_special_filenames`

**测试用例 1**:
- 原始文件名: `测试图片.jpg`
- 返回的文件名: `tmpfssxy7ic.jpg`

**测试用例 2**:
- 原始文件名: `照片-2024.png`
- 返回的文件名: `tmpj1vt9t2t.png`

**测试用例 3**:
- 原始文件名: `文件名-with-中文.jpg`
- 返回的文件名: `tmp5gw4j5zg.jpg`

**结论**: ❌ 中文文件名完全丢失，bug 存在

---

### 3. 带空格的文件名测试

**测试用例**:
- 原始文件名: `my photo.jpg`
- 返回的文件名: `tmp6dgqvf8i.jpg`

**结论**: ❌ 空格和原始名称都丢失，bug 存在

---

### 4. 长文件名测试

**测试用例**:
- 原始文件名: `very-long-filename-that-contains-many-characters-to-test-edge-cases.jpg`
- 返回的文件名: `tmppgfosd8y.jpg`

**结论**: ❌ 长文件名被替换为短的临时文件名，bug 存在

---

### 5. 不同扩展名测试

**测试用例**:
- 原始文件名: `image_001.webp`
- 返回的文件名: `tmp2in9x12a.webp`

**结论**: ❌ 扩展名保留，但文件名主体丢失，bug 存在

---

## Bug 分析

### 根本原因

系统在上传时使用 `Path(file_path).name` 获取文件名，而 `file_path` 是临时文件路径（如 `/tmp/tmpXXXXXX.jpg`），导致原始文件名信息丢失。

### 数据流分析

```
用户上传 "my-photo.jpg"
    ↓
upload.py: file.filename = "my-photo.jpg"
    ↓
创建临时文件: tmp_file_path = "/tmp/tmpaiztyg4g.jpg"
    ↓
upload_service.py: 只接收 tmp_file_path
    ↓
Path(tmp_file_path).name = "tmpaiztyg4g.jpg"  ❌ 错误
    ↓
ImgBB 和数据库: 文件名 = "tmpaiztyg4g.jpg"  ❌ 错误
```

### 影响范围

- ✅ 所有文件类型都受影响（.jpg, .png, .webp 等）
- ✅ 所有文件名格式都受影响（ASCII、中文、空格、长文件名）
- ✅ 单文件上传和批量上传都受影响

## 测试统计

| 测试类型 | 测试用例数 | 失败数 | 成功率 |
|---------|-----------|--------|--------|
| 简单文件名 | 1 | 1 | 0% |
| 特殊文件名 | 6 | 6 | 0% |
| **总计** | **7** | **7** | **0%** |

**注意**: 0% 成功率是预期结果，因为这是 bug condition 探索测试，测试失败证明 bug 存在。

## 下一步

1. ✅ Bug 已确认存在
2. ⏭️ 编写保留属性测试（任务 2）
3. ⏭️ 实现文件名保留修复（任务 3）
4. ⏭️ 重新运行此测试验证修复（任务 3.3）

## 测试命令

```bash
# 运行所有 bug condition 测试
python -m pytest tests/test_filename_preservation_bug_condition.py -v -s

# 运行简单文件名测试
python -m pytest tests/test_filename_preservation_bug_condition.py::test_bug_condition_simple_filename -v -s

# 运行特殊文件名测试
python -m pytest tests/test_filename_preservation_bug_condition.py::test_bug_condition_special_filenames -v -s
```

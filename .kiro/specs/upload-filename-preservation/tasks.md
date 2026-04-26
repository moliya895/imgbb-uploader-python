# Implementation Plan

## 任务概述

修复上传图片时文件名丢失的问题，确保原始文件名在上传到 ImgBB 和保存到数据库时都能正确保留。

---

## 任务列表

- [x] 1. 编写 bug condition 探索测试
  - **Property 1: Bug Condition** - 原始文件名丢失问题
  - **CRITICAL**: 此测试必须在未修复的代码上失败 - 失败确认 bug 存在
  - **DO NOT attempt to fix the test or the code when it fails**
  - **NOTE**: 此测试编码了期望行为 - 修复后通过时将验证修复是否成功
  - **GOAL**: 发现反例，证明 bug 存在
  - **Scoped PBT Approach**: 针对确定性 bug，将属性范围限定为具体失败案例以确保可重现性
  - 测试实现细节来自设计文档中的 Bug Condition
  - 测试断言应匹配设计文档中的 Expected Behavior Properties
  - 在未修复的代码上运行测试
  - **EXPECTED OUTCOME**: 测试失败（这是正确的 - 证明 bug 存在）
  - 记录发现的反例以理解根本原因
  - 当测试编写完成、运行并记录失败时，标记任务完成
  - 创建测试文件 `tests/test_filename_preservation_bug_condition.py`
  - 测试用例：上传文件 "my-photo.jpg"，验证返回的 file_name 和数据库记录的 file_name 是否为 "my-photo.jpg"
  - 使用 pytest 和 hypothesis 进行属性测试
  - 生成多个文件名（包含中文、特殊字符、长文件名等）
  - 对每个文件名，验证上传后的文件名是否与原始文件名一致
  - 在未修复代码上运行，预期失败（文件名变成临时文件名如 "tmpdwodghlbh.jpg"）
  - 记录反例：例如 "上传 'test-image.jpg' 后，返回的 file_name 为 'tmpXXXXXX.jpg'"
  - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 2. 编写保留属性测试（在实现修复之前）
  - **Property 2: Preservation** - 上传功能完整性保留
  - **IMPORTANT**: 遵循观察优先方法论
  - 在未修复代码上观察非 bug 条件输入的行为
  - 编写属性测试，捕获来自 Preservation Requirements 的观察到的行为模式
  - 属性测试生成许多测试用例以提供更强的保证
  - 在未修复代码上运行测试
  - **EXPECTED OUTCOME**: 测试通过（确认要保留的基线行为）
  - 当测试编写完成、运行并在未修复代码上通过时，标记任务完成
  - 创建测试文件 `tests/test_filename_preservation_preservation.py`
  - 测试用例 1：验证临时文件创建和清理机制不变
  - 测试用例 2：验证文件验证逻辑不变（文件类型、大小检查）
  - 测试用例 3：验证上传响应包含完整信息（url, display_url, delete_url, size）
  - 测试用例 4：验证批量上传的并发限制和结果统计不变
  - 测试用例 5：验证数据库回滚机制不变
  - 使用 hypothesis 生成各种有效和无效的输入
  - 在未修复代码上运行，预期全部通过
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [x] 3. 实现文件名保留修复

  - [x] 3.1 修改路由层传递原始文件名
    - 修改 `app/routers/upload.py` 中的 `upload_image()` 函数
    - 提取 `file.filename` 并作为 `original_filename` 参数传递给服务层
    - 修改 `upload_batch_images()` 函数
    - 创建 `original_filenames` 列表，保存每个文件的原始文件名
    - 将 `original_filenames` 列表传递给服务层
    - _Bug_Condition: isBugCondition(X) where X.original_filename EXISTS AND X.temp_file_path IS_USED_AS_NAME_
    - _Expected_Behavior: result.file_name = X.original_filename AND result.imgbb_name = X.original_filename_
    - _Preservation: 临时文件创建和清理机制不变，文件验证逻辑不变_
    - _Requirements: 2.1, 2.5_

  - [x] 3.2 修改服务层接收和使用原始文件名
    - 修改 `app/services/upload_service.py` 中的 `upload_single_image()` 函数签名
    - 添加 `original_filename: Optional[str] = None` 参数
    - 在调用 `client.upload_file()` 时，传递 `name=Path(original_filename).stem if original_filename else None`
    - 在调用 `ImageService.add_image()` 时，使用 `file_name=original_filename or Path(file_path).name`
    - 修改 `upload_batch_images()` 函数签名
    - 添加 `original_filenames: Optional[List[str]] = None` 参数
    - 在批量上传循环中，将原始文件名与临时文件路径配对传递
    - 更新 `upload_with_semaphore` 内部函数，传递对应的原始文件名
    - _Bug_Condition: isBugCondition(X) where X.original_filename EXISTS_
    - _Expected_Behavior: 使用 original_filename 而不是 Path(file_path).name_
    - _Preservation: 文件验证、错误处理、并发控制逻辑不变_
    - _Requirements: 2.2, 2.3, 2.4, 2.5_

  - [x] 3.3 验证 bug condition 探索测试现在通过
    - **Property 1: Expected Behavior** - 原始文件名正确保留
    - **IMPORTANT**: 重新运行任务 1 中的相同测试 - 不要编写新测试
    - 任务 1 中的测试编码了期望行为
    - 当此测试通过时，确认期望行为得到满足
    - 运行任务 1 中的 bug condition 探索测试
    - **EXPECTED OUTCOME**: 测试通过（确认 bug 已修复）
    - 验证所有文件名测试用例都通过
    - 验证单文件上传和批量上传都正确保留文件名
    - _Requirements: Expected Behavior Properties from design_

  - [x] 3.4 验证保留测试仍然通过
    - **Property 2: Preservation** - 上传功能完整性保留
    - **IMPORTANT**: 重新运行任务 2 中的相同测试 - 不要编写新测试
    - 运行任务 2 中的保留属性测试
    - **EXPECTED OUTCOME**: 测试通过（确认无回归）
    - 确认修复后所有测试仍然通过（无回归）
    - 验证临时文件清理、文件验证、并发控制等功能不受影响

- [ ] 4. Checkpoint - 确保所有测试通过
  - 运行完整的测试套件
  - 确认所有测试通过
  - 如有问题，向用户询问

---

## 测试策略

### 探索性测试（Bug Condition Exploration）
- 目标：验证 bug 在未修复代码中确实存在
- 方法：使用属性测试生成多种文件名，验证文件名不一致问题
- 预期：测试失败，证明 bug 存在

### 修复检查（Fix Checking）
- 目标：验证修复后的代码正确保留原始文件名
- 方法：重新运行探索性测试
- 预期：测试通过，证明 bug 已修复

### 保留检查（Preservation Checking）
- 目标：验证修复不影响其他功能
- 方法：测试上传流程的其他功能（验证、清理、并发等）
- 预期：所有测试通过，证明无回归

---

## 注意事项

1. **测试顺序**：必须先编写测试（任务 1 和 2），再实现修复（任务 3）
2. **失败是预期的**：任务 1 的测试在未修复代码上应该失败
3. **不要修改测试**：任务 3.3 和 3.4 重新运行相同的测试，不要编写新测试
4. **向后兼容**：`original_filename` 参数为可选参数，确保向后兼容
5. **批量上传**：注意文件名和路径的对应关系，避免错位

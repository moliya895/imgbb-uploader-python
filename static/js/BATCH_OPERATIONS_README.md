# BatchOperations 批量操作管理器

## 概述

`BatchOperations` 类负责处理图片的批量删除、复制和移动操作，提供完整的用户交互界面和错误处理机制。

## 功能特性

### 1. 批量删除 (batchDelete)
- 支持批量删除多张图片
- 显示确认对话框
- 显示进度指示器
- 处理部分失败情况
- 自动清空选中状态
- 触发刷新事件

### 2. 批量复制 (batchCopy)
- 支持批量复制图片到其他相册
- 自动显示相册选择对话框
- 显示进度指示器
- 处理部分失败情况
- 保持选中状态（不清空）

### 3. 批量移动 (batchMove)
- 支持批量移动图片到其他相册
- 自动显示相册选择对话框
- 显示进度指示器
- 处理部分失败情况
- 自动清空选中状态
- 触发刷新事件

### 4. 相册选择对话框 (showAlbumSelector)
- 显示所有可用相册列表
- 自动排除当前相册
- 显示每个相册的图片数量
- 支持点击选择或取消

### 5. 确认对话框 (showConfirmDialog)
- 根据操作类型显示不同的确认消息
- 删除操作显示警告信息
- 支持确认或取消

### 6. 进度对话框 (showProgressDialog)
- 显示操作进度
- 模拟进度更新（0-90%）
- 完成时显示 100%
- 自动延迟关闭

### 7. 错误处理
- 参数验证（空列表、超过最大数量）
- API 错误处理
- 部分失败处理
- 友好的错误消息

## 使用示例

```javascript
// 创建实例
const batchOperations = new BatchOperations(apiClient, selectionManager);

// 批量删除
const result = await batchOperations.batchDelete([1, 2, 3]);

// 批量复制（自动显示相册选择对话框）
const result = await batchOperations.batchCopy([1, 2, 3]);

// 批量复制到指定相册
const result = await batchOperations.batchCopy([1, 2, 3], 5);

// 批量移动
const result = await batchOperations.batchMove([1, 2, 3]);
```

## API 参考

### 构造函数
```javascript
constructor(apiClient, selectionManager)
```
- `apiClient`: API 客户端实例
- `selectionManager`: 选择管理器实例

### 方法

#### batchDelete(imageIds)
批量删除图片

**参数：**
- `imageIds` (Array<number>): 图片 ID 列表

**返回：**
- `Promise<Object>`: 操作结果
  - `success` (Array<number>): 成功的图片 ID
  - `failed` (Array<Object>): 失败的图片信息
  - `total` (number): 总数量
  - `cancelled` (boolean): 是否取消（可选）

**异常：**
- 图片列表为空
- 图片数量超过 100

#### batchCopy(imageIds, targetAlbumId)
批量复制图片

**参数：**
- `imageIds` (Array<number>): 图片 ID 列表
- `targetAlbumId` (number, 可选): 目标相册 ID，如果不提供则显示选择对话框

**返回：**
- `Promise<Object>`: 操作结果

#### batchMove(imageIds, targetAlbumId)
批量移动图片

**参数：**
- `imageIds` (Array<number>): 图片 ID 列表
- `targetAlbumId` (number, 可选): 目标相册 ID，如果不提供则显示选择对话框

**返回：**
- `Promise<Object>`: 操作结果

#### showAlbumSelector(excludeAlbumId)
显示相册选择对话框

**参数：**
- `excludeAlbumId` (number, 可选): 要排除的相册 ID

**返回：**
- `Promise<number|null>`: 选中的相册 ID，取消则返回 null

#### showConfirmDialog(operation, count)
显示确认对话框

**参数：**
- `operation` (string): 操作类型 ('delete', 'copy', 'move')
- `count` (number): 图片数量

**返回：**
- `Promise<boolean>`: 是否确认

#### showProgressDialog(operation, total)
显示进度对话框

**参数：**
- `operation` (string): 操作类型
- `total` (number): 总数量

#### updateProgress(current, total)
更新进度

**参数：**
- `current` (number): 当前进度
- `total` (number): 总数量

#### closeProgressDialog()
关闭进度对话框

#### handlePartialFailure(results, operation)
处理部分失败的情况

**参数：**
- `results` (Object): 操作结果
- `operation` (string): 操作类型

## 事件

### batchOperationCompleted
批量操作完成时触发

**事件详情：**
```javascript
{
  operation: 'delete' | 'copy' | 'move'
}
```

**监听示例：**
```javascript
document.addEventListener('batchOperationCompleted', (event) => {
  console.log('操作完成:', event.detail.operation);
  // 刷新图片列表
  imageManager.refresh();
});
```

## 限制

- 单次批量操作最多 100 张图片
- 需要用户确认才能执行删除和移动操作
- 复制和移动操作需要选择目标相册

## 样式

所有对话框样式定义在 `static/css/dialogs.css` 中，包括：
- 对话框遮罩层
- 对话框容器
- 相册选择列表
- 进度条
- 响应式设计
- 暗夜模式支持

## 测试

单元测试位于 `tests/batch-operations.test.js`，包含：
- 构造函数测试
- 批量操作方法测试
- 对话框测试
- 进度更新测试
- 错误处理测试
- 边界情况测试

运行测试：
```bash
npm test -- tests/batch-operations.test.js
```

## 依赖

- `APIClient`: API 客户端
- `SelectionManager`: 选择管理器
- `dialogs.css`: 对话框样式

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 更新日志

### v1.0.0 (2024)
- 初始版本
- 实现批量删除、复制、移动功能
- 实现相册选择对话框
- 实现确认对话框
- 实现进度对话框
- 实现错误处理和部分失败处理
- 添加完整的单元测试

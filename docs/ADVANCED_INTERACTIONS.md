# 高级交互功能文档

## 概述

本文档描述了图片库的高级交互功能，包括多选图片、批量操作、爱心收藏、收藏相册、滚轮导航和键盘快捷键等功能。

## 功能列表

### 1. 多选图片功能

#### 功能描述
允许用户选择多张图片，以便执行批量操作。

#### 使用方法
- **复选框选择**: 点击图片卡片左上角的复选框
- **Ctrl+点击**: 按住 Ctrl 键点击图片卡片，切换选中状态
- **Shift+点击**: 按住 Shift 键点击图片卡片，选中范围内的所有图片
- **Ctrl+A**: 全选当前页面的所有图片
- **Escape**: 取消所有选中

#### 视觉反馈
- 选中的图片显示蓝色边框
- 选中的图片显示半透明蓝色背景覆盖层
- 复选框显示勾选标记
- 页面顶部显示选中计数器

### 2. 批量操作功能

#### 批量删除
1. 选择要删除的图片
2. 点击批量操作工具栏中的"删除"按钮
3. 确认删除操作
4. 查看删除结果

**注意**: 
- 单次最多删除 100 张图片
- 删除操作不可撤销
- 只删除数据库记录，不删除 ImgBB 上的图片

#### 批量复制
1. 选择要复制的图片
2. 点击批量操作工具栏中的"复制"按钮
3. 在弹出的对话框中选择目标相册
4. 确认复制操作
5. 查看复制结果

**注意**:
- 单次最多复制 100 张图片
- 复制后原图片保持选中状态
- 复制的图片不继承收藏状态

#### 批量移动
1. 选择要移动的图片
2. 点击批量操作工具栏中的"移动"按钮
3. 在弹出的对话框中选择目标相册
4. 确认移动操作
5. 查看移动结果

**注意**:
- 单次最多移动 100 张图片
- 移动后图片从当前相册中移除
- 移动操作会清空选中状态

### 3. 爱心收藏功能

#### 功能描述
允许用户标记喜欢的图片，方便后续查找和管理。

#### 使用方法
- **在图片查看器中**: 点击右上角的爱心图标
- **键盘快捷键**: 按 F 键切换收藏状态

#### 视觉反馈
- 已收藏的图片显示实心红色爱心图标（♥）
- 未收藏的图片显示空心爱心图标（♡）
- 图片卡片右上角显示小型爱心徽章

### 4. 收藏相册功能

#### 功能描述
一个特殊的虚拟相册，用于查看所有被收藏的图片。

#### 使用方法
1. 在相册列表顶部找到"❤️ 收藏"相册
2. 点击进入收藏相册
3. 查看所有被收藏的图片
4. 每张图片显示来源相册名称

#### 特点
- 动态聚合所有相册中被标记为收藏的图片
- 显示收藏图片的总数量
- 在收藏相册中取消收藏会立即从列表中移除
- 特殊的金色渐变背景和爱心图标

### 5. 滚轮导航功能

#### 功能描述
在图片查看器中使用鼠标滚轮快速浏览图片。

#### 使用方法
- **向上滚动**: 显示上一张图片
- **向下滚动**: 显示下一张图片

#### 特点
- 100ms 防抖动机制，避免快速滚动导致的跳跃
- 在第一张/最后一张图片时保持不变
- 平滑的过渡动画

### 6. Ctrl+滚轮缩放功能

#### 功能描述
在图片查看器中使用 Ctrl+滚轮进行图片缩放。

#### 使用方法
- **Ctrl+向上滚动**: 放大图片
- **Ctrl+向下滚动**: 缩小图片

#### 特点
- 以鼠标位置为中心缩放
- 缩放范围限制在 10% 到 500% 之间
- 缩放比例大于 100% 时启用拖拽功能
- 实时显示当前缩放比例

### 7. 键盘快捷键

#### 图片操作
- **Ctrl+A**: 全选当前页面的所有图片
- **Escape**: 取消所有图片的选中状态
- **Delete**: 删除选中的图片
- **F**: 收藏/取消收藏当前图片（在图片查看器中）

#### 帮助
- **Shift+/**: 显示快捷键帮助面板

#### 注意事项
- 在输入框获得焦点时，快捷键自动禁用（除了 Escape）
- 快捷键帮助面板显示所有可用的快捷键

## 技术实现

### 前端组件

#### SelectionManager
负责管理图片的多选状态和选择逻辑。

**主要方法**:
- `toggleSelection(imageId)`: 切换单个图片的选中状态
- `selectRange(startIndex, endIndex)`: 选中范围内的所有图片
- `selectAll()`: 全选
- `clearSelection()`: 清空选中
- `handleClick(imageId, event)`: 处理点击事件（支持 Ctrl/Shift）

#### FavoriteManager
负责管理图片的收藏状态。

**主要方法**:
- `toggleFavorite(imageId)`: 切换收藏状态
- `addFavorite(imageId)`: 添加收藏
- `removeFavorite(imageId)`: 移除收藏
- `getFavorites()`: 获取所有收藏的图片
- `batchUpdateCache(images)`: 批量更新缓存

#### BatchOperations
负责处理批量删除、复制、移动操作。

**主要方法**:
- `batchDelete(imageIds)`: 批量删除
- `batchCopy(imageIds, targetAlbumId)`: 批量复制
- `batchMove(imageIds, targetAlbumId)`: 批量移动
- `showAlbumSelector(excludeAlbumId)`: 显示相册选择对话框
- `showConfirmDialog(operation, count)`: 显示确认对话框

### 后端 API

#### 收藏 API
- `POST /api/images/{image_id}/favorite`: 添加收藏
- `DELETE /api/images/{image_id}/favorite`: 移除收藏
- `GET /api/images/favorites`: 获取收藏列表

#### 批量操作 API
- `POST /api/images/batch/delete`: 批量删除
- `POST /api/images/batch/copy`: 批量复制
- `POST /api/images/batch/move`: 批量移动

### 数据库设计

#### images 表新增字段
- `is_favorite`: BOOLEAN，默认 FALSE，表示是否收藏
- `favorited_at`: DATETIME，可为空，记录收藏时间
- 索引: `idx_images_favorite` (is_favorite, favorited_at DESC)

## 使用示例

### 示例 1: 批量删除图片
```javascript
// 1. 选择图片
selectionManager.toggleSelection(1);
selectionManager.toggleSelection(2);
selectionManager.toggleSelection(3);

// 2. 执行批量删除
const selectedImages = selectionManager.getSelectedImages();
await batchOperations.batchDelete(selectedImages);
```

### 示例 2: 添加收藏
```javascript
// 在图片查看器中
await favoriteManager.toggleFavorite(imageId);

// 或使用 API 客户端
await apiClient.addFavorite(imageId);
```

### 示例 3: 加载收藏相册
```javascript
// 获取所有收藏的图片
const response = await favoriteManager.getFavorites(1, 50);
const favorites = response.data;

// 渲染收藏图片
imageManager.renderImages(favorites);
```

## 常见问题

### Q: 为什么批量操作限制为 100 张图片？
A: 为了保证性能和用户体验，避免一次性操作过多图片导致请求超时或浏览器卡顿。

### Q: 批量删除会删除 ImgBB 上的图片吗？
A: 不会。批量删除只删除数据库中的记录，不会删除 ImgBB 上的实际图片文件。

### Q: 收藏状态如何持久化？
A: 收藏状态保存在数据库的 `images` 表中，通过 `is_favorite` 和 `favorited_at` 字段记录。

### Q: 键盘快捷键在输入框中会触发吗？
A: 不会。在输入框获得焦点时，快捷键自动禁用（除了 Escape 键）。

### Q: 滚轮导航和 Ctrl+滚轮缩放会冲突吗？
A: 不会。系统会检测 Ctrl 键状态，按住 Ctrl 键时执行缩放，否则执行导航。

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 更新日志

### v1.0.0 (2024-01-XX)
- ✅ 实现多选图片功能
- ✅ 实现批量删除、复制、移动功能
- ✅ 实现爱心收藏功能
- ✅ 实现收藏相册
- ✅ 实现滚轮导航
- ✅ 实现 Ctrl+滚轮缩放
- ✅ 实现键盘快捷键支持

## 许可证

MIT License

# 任务列表 - 图片库高级交互功能

## 任务概览

本任务列表包含实现图片库高级交互功能所需的所有开发任务，包括前端组件、后端 API、数据库迁移和测试。

---

## 阶段 1: 数据库和后端基础

### 任务 1: 数据库迁移 - 添加收藏字段
- [x] 1.1 创建数据库迁移脚本 `scripts/migrate_add_favorites.py`
- [x] 1.2 在 `images` 表中添加 `is_favorite` 字段（BOOLEAN，默认 FALSE）
- [x] 1.3 在 `images` 表中添加 `favorited_at` 字段（DATETIME，可为空）
- [x] 1.4 创建索引 `idx_images_favorite` 优化收藏查询
- [x] 1.5 测试迁移脚本的 upgrade 和 downgrade 功能
- [x] 1.6 更新 `app/models.py` 中的 `Image` 模型，添加收藏字段
- [x] 1.7 更新 `Image.to_dict()` 方法，包含收藏字段

### 任务 2: 收藏服务实现
- [x] 2.1 创建 `app/services/favorite_service.py`
- [x] 2.2 实现 `FavoriteService.add_favorite(db, image_id)` 方法
- [x] 2.3 实现 `FavoriteService.remove_favorite(db, image_id)` 方法
- [x] 2.4 实现 `FavoriteService.get_favorites(db, page, page_size)` 方法
- [x] 2.5 实现 `FavoriteService.is_favorite(db, image_id)` 方法
- [x] 2.6 添加单元测试 `tests/test_favorite_service.py`

### 任务 3: 收藏 API 路由
- [x] 3.1 创建 `app/routers/favorites.py`
- [x] 3.2 实现 `POST /api/images/{image_id}/favorite` 端点（添加收藏）
- [x] 3.3 实现 `DELETE /api/images/{image_id}/favorite` 端点（移除收藏）
- [x] 3.4 实现 `GET /api/images/favorites` 端点（获取收藏列表）
- [x] 3.5 在 `app/main.py` 中注册收藏路由
- [x] 3.6 添加 API 集成测试

### 任务 4: 批量操作服务实现
- [x] 4.1 创建 `app/services/batch_service.py`
- [x] 4.2 实现 `BatchService.batch_delete(db, image_ids)` 方法
- [x] 4.3 实现 `BatchService.batch_copy(db, image_ids, target_album_id)` 方法
- [x] 4.4 实现 `BatchService.batch_move(db, image_ids, target_album_id)` 方法
- [x] 4.5 添加批量操作大小限制（最多 100 张）
- [x] 4.6 实现部分失败处理逻辑
- [x] 4.7 添加单元测试 `tests/test_batch_service.py`

### 任务 5: 批量操作 API 路由
- [x] 5.1 创建 `app/routers/batch.py`
- [x] 5.2 定义请求模型（BatchDeleteRequest, BatchCopyRequest, BatchMoveRequest）
- [x] 5.3 实现 `POST /api/images/batch/delete` 端点
- [x] 5.4 实现 `POST /api/images/batch/copy` 端点
- [x] 5.5 实现 `POST /api/images/batch/move` 端点
- [x] 5.6 在 `app/main.py` 中注册批量操作路由
- [x] 5.7 添加 API 集成测试

---

## 阶段 2: 前端核心组件

### 任务 6: SelectionManager 实现
- [x] 6.1 创建 `static/js/selection-manager.js`
- [x] 6.2 实现 `SelectionManager` 类基础结构
- [x] 6.3 实现 `toggleSelection(imageId)` 方法
- [x] 6.4 实现 `selectRange(startIndex, endIndex)` 方法（Shift+点击）
- [x] 6.5 实现 `selectAll()` 方法
- [x] 6.6 实现 `clearSelection()` 方法
- [x] 6.7 实现 `handleClick(imageId, event)` 方法（处理 Ctrl/Shift 键）
- [x] 6.8 实现事件系统（on, emit）
- [x] 6.9 添加单元测试 `tests/selection-manager.test.js`

### 任务 7: FavoriteManager 实现
- [x] 7.1 创建 `static/js/favorite-manager.js`
- [x] 7.2 实现 `FavoriteManager` 类基础结构
- [x] 7.3 实现 `toggleFavorite(imageId)` 方法
- [x] 7.4 实现 `addFavorite(imageId)` 方法（调用 API）
- [x] 7.5 实现 `removeFavorite(imageId)` 方法（调用 API）
- [x] 7.6 实现 `isFavorite(imageId)` 方法（检查缓存）
- [x] 7.7 实现 `getFavorites()` 方法（获取收藏列表）
- [x] 7.8 实现缓存管理（Map 缓存）
- [x] 7.9 实现错误处理和状态回滚
- [x] 7.10 添加单元测试 `tests/favorite-manager.test.js`

### 任务 8: BatchOperations 实现
- [x] 8.1 创建 `static/js/batch-operations.js`
- [x] 8.2 实现 `BatchOperations` 类基础结构
- [x] 8.3 实现 `batchDelete(imageIds)` 方法
- [x] 8.4 实现 `batchCopy(imageIds, targetAlbumId)` 方法
- [x] 8.5 实现 `batchMove(imageIds, targetAlbumId)` 方法
- [x] 8.6 实现 `showAlbumSelector(excludeAlbumId)` 对话框
- [x] 8.7 实现 `showConfirmDialog(operation, count)` 对话框
- [x] 8.8 实现 `showProgressDialog(operation, total)` 进度对话框
- [x] 8.9 实现部分失败处理和错误提示
- [x] 8.10 添加单元测试 `tests/batch-operations.test.js`

---

## 阶段 3: UI 组件和交互

### 任务 9: 图片卡片多选 UI
- [x] 9.1 在 `ImageManager.renderImages()` 中添加复选框元素
- [x] 9.2 添加复选框样式（左上角，悬停显示）
- [x] 9.3 实现选中状态视觉反馈（蓝色边框 + 背景覆盖层）
- [x] 9.4 绑定复选框点击事件到 `SelectionManager`
- [x] 9.5 绑定图片卡片点击事件（支持 Ctrl/Shift）
- [x] 9.6 添加收藏图标显示（小型爱心图标）
- [x] 9.7 创建 CSS 样式 `static/css/selection.css`
- [x] 9.8 添加过渡动画（transition: all 0.2s ease）

### 任务 10: 批量操作工具栏
- [x] 10.1 在 `static/index.html` 中添加批量操作工具栏 HTML
- [x] 10.2 实现工具栏显示/隐藏逻辑（至少选中一张图片时显示）
- [x] 10.3 添加选中计数器显示（"已选中 X 张图片"）
- [x] 10.4 添加批量删除按钮
- [x] 10.5 添加批量复制按钮
- [x] 10.6 添加批量移动按钮
- [x] 10.7 添加全选按钮
- [x] 10.8 添加取消全选按钮
- [x] 10.9 创建工具栏样式 `static/css/batch-toolbar.css`
- [ ] 10.10 绑定按钮事件到 `BatchOperations`

### 任务 11: 相册选择对话框
- [ ] 11.1 创建相册选择对话框 HTML 模板
- [ ] 11.2 实现对话框显示/隐藏逻辑
- [ ] 11.3 加载并显示相册列表（排除当前相册）
- [ ] 11.4 实现相册搜索功能
- [ ] 11.5 实现相册选择和确认
- [ ] 11.6 添加对话框样式
- [ ] 11.7 添加响应式设计（移动端适配）

### 任务 12: 确认和进度对话框
- [ ] 12.1 创建确认对话框组件
- [ ] 12.2 实现确认对话框显示逻辑（显示操作类型和数量）
- [ ] 12.3 创建进度对话框组件
- [ ] 12.4 实现进度条更新逻辑
- [ ] 12.5 实现进度百分比显示
- [ ] 12.6 添加取消操作功能
- [ ] 12.7 添加对话框样式
- [ ] 12.8 实现操作结果显示（成功/部分失败）

---

## 阶段 4: 收藏功能 UI

### 任务 13: 收藏相册实现
- [x] 13.1 在 `AlbumManager` 中定义虚拟收藏相册对象
- [x] 13.2 在相册列表顶部插入收藏相册
- [x] 13.3 为收藏相册添加特殊图标（❤️）
- [x] 13.4 实现收藏相册点击事件（加载收藏图片）
- [x] 13.5 实现 `loadFavoritesAlbum()` 方法
- [x] 13.6 在收藏相册视图中显示图片来源相册
- [x] 13.7 添加收藏相册样式（高亮显示）
- [x] 13.8 显示收藏图片总数量

### 任务 14: Modal Viewer 爱心收藏按钮
- [x] 14.1 在 `ModalViewer.createModalContainer()` 中添加爱心按钮 HTML
- [x] 14.2 实现 `bindFavoriteButton()` 方法
- [x] 14.3 实现 `toggleFavorite()` 方法（调用 FavoriteManager）
- [x] 14.4 实现 `updateFavoriteButton(isFavorite)` 方法（更新图标状态）
- [x] 14.5 添加爱心按钮样式（空心 ♡ / 实心 ♥）
- [x] 14.6 添加爱心按钮动画效果
- [x] 14.7 在打开 Modal 时加载收藏状态
- [x] 14.8 处理收藏操作失败的情况

---

## 阶段 5: 滚轮交互增强

### 任务 15: Modal Viewer 滚轮导航
- [x] 15.1 修改 `ModalViewer.handleWheel()` 方法，区分 Ctrl 键状态
- [x] 15.2 实现滚轮向上 = 上一张图片
- [x] 15.3 实现滚轮向下 = 下一张图片
- [x] 15.4 添加防抖动机制（100ms 延迟）
- [x] 15.5 处理边界情况（第一张/最后一张）
- [x] 15.6 确保 Ctrl+滚轮仍然执行缩放操作
- [x] 15.7 添加平滑过渡动画
- [ ] 15.8 添加单元测试

### 任务 16: Ctrl+滚轮缩放验证
- [x] 16.1 验证现有 Ctrl+滚轮缩放功能正常工作
- [ ] 16.2 确认以鼠标位置为中心缩放
- [ ] 16.3 确认缩放范围限制（10% - 500%）
- [ ] 16.4 确认缩放时启用/禁用拖拽功能
- [ ] 16.5 确认实时显示缩放比例
- [ ] 16.6 修复任何发现的问题

---

## 阶段 6: 键盘快捷键

### 任务 17: 键盘快捷键注册
- [ ] 17.1 在 `KeyboardHandler` 中注册 `Ctrl+A`（全选）
- [ ] 17.2 在 `KeyboardHandler` 中注册 `Escape`（取消选中）
- [ ] 17.3 在 `KeyboardHandler` 中注册 `Delete`（删除选中）
- [ ] 17.4 在 `KeyboardHandler` 中注册 `F`（收藏/取消收藏）
- [ ] 17.5 在 `KeyboardHandler` 中注册 `?`（显示帮助）
- [ ] 17.6 确保输入框获得焦点时禁用快捷键（除了 Escape）
- [ ] 17.7 更新快捷键帮助面板内容
- [ ] 17.8 添加快捷键测试

### 任务 18: 快捷键帮助面板更新
- [ ] 18.1 更新帮助面板 HTML 模板
- [ ] 18.2 添加"图片操作"分类
- [ ] 18.3 添加新快捷键到帮助内容
- [ ] 18.4 更新帮助面板样式
- [ ] 18.5 测试帮助面板显示和隐藏

---

## 阶段 7: API 客户端集成

### 任务 19: API Client 扩展
- [x] 19.1 在 `static/js/api-client.js` 中添加 `addFavorite(imageId)` 方法
- [ ] 19.2 在 `static/js/api-client.js` 中添加 `removeFavorite(imageId)` 方法
- [ ] 19.3 在 `static/js/api-client.js` 中添加 `getFavorites(page, pageSize)` 方法
- [ ] 19.4 在 `static/js/api-client.js` 中添加 `batchDelete(imageIds)` 方法
- [ ] 19.5 在 `static/js/api-client.js` 中添加 `batchCopy(imageIds, targetAlbumId)` 方法
- [ ] 19.6 在 `static/js/api-client.js` 中添加 `batchMove(imageIds, targetAlbumId)` 方法
- [ ] 19.7 添加错误处理和重试逻辑
- [ ] 19.8 添加请求超时处理

---

## 阶段 8: 集成和初始化

### 任务 20: 应用初始化集成
- [ ] 20.1 在 `static/js/app.js` 中初始化 `SelectionManager`
- [ ] 20.2 在 `static/js/app.js` 中初始化 `FavoriteManager`
- [ ] 20.3 在 `static/js/app.js` 中初始化 `BatchOperations`
- [ ] 20.4 连接 `SelectionManager` 和 `ImageManager`
- [ ] 20.5 连接 `FavoriteManager` 和 `ModalViewer`
- [ ] 20.6 连接 `BatchOperations` 和 `SelectionManager`
- [x] 20.7 在 `static/index.html` 中引入新的 JS 文件
- [ ] 20.8 在 `static/index.html` 中引入新的 CSS 文件

### 任务 21: 事件系统集成
- [ ] 21.1 实现 `SelectionManager` 选中变化事件监听
- [ ] 21.2 实现 `FavoriteManager` 收藏变化事件监听
- [ ] 21.3 实现批量操作完成事件监听
- [ ] 21.4 实现图片删除后更新选中状态
- [ ] 21.5 实现图片移动后更新选中状态
- [ ] 21.6 实现收藏状态变化后更新 UI

---

## 阶段 9: 样式和响应式设计

### 任务 22: CSS 样式实现
- [ ] 22.1 创建 `static/css/selection.css`（选中状态样式）
- [ ] 22.2 创建 `static/css/batch-toolbar.css`（批量操作工具栏样式）
- [ ] 22.3 创建 `static/css/favorite.css`（收藏相关样式）
- [ ] 22.4 创建 `static/css/dialogs.css`（对话框样式）
- [ ] 22.5 添加复选框样式（悬停显示/选中显示）
- [ ] 22.6 添加选中状态边框和背景覆盖层
- [ ] 22.7 添加爱心图标样式（空心/实心）
- [ ] 22.8 添加过渡动画效果

### 任务 23: 响应式设计
- [ ] 23.1 添加移动端批量操作工具栏样式
- [ ] 23.2 添加移动端对话框样式
- [ ] 23.3 添加移动端复选框大小调整
- [ ] 23.4 添加移动端爱心按钮位置调整
- [ ] 23.5 测试平板设备显示效果
- [ ] 23.6 测试手机设备显示效果
- [ ] 23.7 优化触摸交互体验

---

## 阶段 10: 测试和优化

### 任务 24: 单元测试
- [ ] 24.1 编写 `SelectionManager` 单元测试
- [ ] 24.2 编写 `FavoriteManager` 单元测试
- [ ] 24.3 编写 `BatchOperations` 单元测试
- [ ] 24.4 编写 `FavoriteService` 单元测试
- [ ] 24.5 编写 `BatchService` 单元测试
- [ ] 24.6 确保测试覆盖率 > 80%

### 任务 25: 集成测试
- [ ] 25.1 测试多选图片流程（单击、Ctrl+点击、Shift+点击）
- [ ] 25.2 测试批量删除流程
- [ ] 25.3 测试批量复制流程
- [ ] 25.4 测试批量移动流程
- [ ] 25.5 测试收藏/取消收藏流程
- [ ] 25.6 测试收藏相册加载
- [ ] 25.7 测试滚轮导航功能
- [ ] 25.8 测试 Ctrl+滚轮缩放功能
- [ ] 25.9 测试键盘快捷键功能
- [ ] 25.10 测试部分失败场景

### 任务 26: 性能优化
- [ ] 26.1 优化大量图片选中时的性能
- [ ] 26.2 优化批量操作的 API 请求（使用批量端点）
- [ ] 26.3 优化收藏状态缓存策略
- [ ] 26.4 优化滚轮事件防抖
- [ ] 26.5 优化图片卡片渲染性能
- [ ] 26.6 添加虚拟滚动支持（如果需要）

### 任务 27: 错误处理和边界情况
- [ ] 27.1 处理网络错误（API 调用失败）
- [ ] 27.2 处理部分批量操作失败
- [ ] 27.3 处理收藏操作失败并回滚状态
- [ ] 27.4 处理空选中状态
- [ ] 27.5 处理目标相册不存在
- [ ] 27.6 处理批量操作超过限制（100 张）
- [ ] 27.7 添加友好的错误提示消息

---

## 阶段 11: 文档和部署

### 任务 28: 文档更新
- [ ] 28.1 更新 `README.md`，添加新功能说明
- [ ] 28.2 创建 `docs/ADVANCED_INTERACTIONS.md` 功能文档
- [ ] 28.3 更新 API 文档，添加新端点说明
- [ ] 28.4 创建用户指南，说明多选和收藏功能
- [ ] 28.5 更新键盘快捷键文档
- [ ] 28.6 添加数据库迁移说明

### 任务 29: 部署准备
- [ ] 29.1 运行数据库迁移脚本
- [ ] 29.2 验证所有 API 端点正常工作
- [ ] 29.3 验证前端功能正常工作
- [ ] 29.4 执行完整的回归测试
- [ ] 29.5 检查浏览器兼容性（Chrome, Firefox, Safari, Edge）
- [ ] 29.6 准备发布说明

### 任务 30: 最终验收
- [ ] 30.1 验证所有需求已实现
- [ ] 30.2 验证所有验收标准已满足
- [ ] 30.3 执行用户验收测试（UAT）
- [ ] 30.4 修复发现的问题
- [ ] 30.5 获得最终批准
- [ ] 30.6 部署到生产环境

---

## 任务依赖关系


## 预估工作量

- **阶段 1-2**: 3-4 天（后端基础 + 核心组件）
- **阶段 3-4**: 3-4 天（UI 组件 + 收藏功能）
- **阶段 5-6**: 2-3 天（滚轮交互 + 键盘快捷键）
- **阶段 7-8**: 2 天（API 集成 + 初始化）
- **阶段 9**: 2 天（样式和响应式）
- **阶段 10**: 3-4 天（测试和优化）
- **阶段 11**: 1-2 天（文档和部署）

**总计**: 约 16-23 天

## 优先级说明

- **P0 (高优先级)**: 任务 1-8, 19-21（核心功能）
- **P1 (中优先级)**: 任务 9-18, 22-23（UI 和交互）
- **P2 (低优先级)**: 任务 24-30（测试、优化和文档）

## 注意事项

1. 所有数据库迁移必须在开发环境充分测试后再应用到生产环境
2. 批量操作需要考虑性能和数据库事务
3. 前端缓存需要与后端状态保持同步
4. 键盘快捷键不应与浏览器默认快捷键冲突
5. 移动端触摸交互需要特别优化
6. 所有 API 端点需要添加适当的权限验证（如果有用户系统）

# 拖拽功能诊断报告

## 📋 功能概述

拖拽功能允许用户将选中的图片拖拽到侧边栏的相册上，实现快速移动。

## ✅ 已实现的功能

### 1. 核心代码文件

| 文件 | 状态 | 说明 |
|------|------|------|
| `static/js/drag-to-album.js` | ✅ 已实现 | 拖拽功能核心类 |
| `static/css/drag-to-album.css` | ✅ 已实现 | 拖拽样式 |
| `static/gallery.html` | ✅ 已集成 | 主页面已加载脚本 |
| `static/test/test-drag-to-album.html` | ✅ 已创建 | 测试页面 |

### 2. 功能特性

- ✅ **拖拽开始**：选中图片后可拖动
- ✅ **拖拽预览**：显示"拖动 X 张图片"
- ✅ **目标高亮**：悬停在相册上时高亮显示
- ✅ **批量移动**：支持多选后批量拖拽
- ✅ **确认对话框**：移动前弹出确认
- ✅ **自动刷新**：移动后自动刷新视图
- ✅ **MutationObserver**：自动检测新图片并启用拖拽

### 3. 依赖关系

```
DragToAlbum
├── selectionManager (选择管理器)
└── batchOperations (批量操作)
    ├── apiClient (API 客户端)
    └── selectionManager
```

## 🔍 当前状态检查

### 脚本加载顺序（gallery.html）

```html
<!-- 1. 高级功能集成（创建 selectionManager） -->
<script src="/static/js/advanced-features-integration.js"></script>

<!-- 2. 选择管理器 -->
<script src="/static/js/selection-manager.js"></script>

<!-- 3. 批量操作 -->
<script src="/static/js/batch-operations.js"></script>

<!-- 4. 拖拽功能 -->
<script src="/static/js/drag-to-album.js"></script>

<!-- 5. 初始化脚本 -->
<script>
document.addEventListener('DOMContentLoaded', function() {
    // 创建 apiClient
    // 创建 batchOperations 实例
    // 创建 dragToAlbum 实例
    // 启用拖拽功能
});
</script>
```

### 初始化流程

1. **DOM 加载完成** → 触发 DOMContentLoaded 事件
2. **延迟 1 秒** → 确保 selectionManager 已创建
3. **检查依赖** → selectionManager, BatchOperations, DragToAlbum
4. **创建 apiClient** → 如果不存在则创建
5. **创建 batchOperations** → new BatchOperations(apiClient, selectionManager)
6. **创建 dragToAlbum** → new DragToAlbum(selectionManager, batchOperations)
7. **启用拖拽** → dragToAlbum.enableDraggable()

## 🧪 测试步骤

### 方法 1：使用测试页面

1. 打开 `http://localhost:8000/static/test/test-drag-to-album.html`
2. 点击"打开 Gallery"按钮
3. 在 Gallery 页面中：
   - 打开任意相册（如"青涩"）
   - 选中一张或多张图片
   - 拖动图片到侧边栏的其他相册
4. 返回测试页面，点击各个检查按钮

### 方法 2：使用浏览器控制台

1. 打开 `http://localhost:8000/static/gallery.html`
2. 按 F12 打开开发者工具
3. 在控制台输入 `debugDrag()` 查看状态
4. 预期输出：

```
=== 拖拽功能调试信息 ===
总图片数: 1000
可拖拽图片数: 1000  ← 应该相等
dragToAlbum 实例: DragToAlbum {...}
selectionManager: SelectionManager {...}
batchOperations: BatchOperations {...}
选中的图片: 0
```

### 方法 3：手动测试

1. 打开 Gallery 页面
2. 打开任意相册
3. 鼠标悬停在图片上，应该看到：
   - 光标变为 `grab`（抓手）
   - 图片卡片有 `draggable="true"` 属性
4. 选中图片（点击复选框或 Ctrl+点击）
5. 拖动图片到侧边栏的相册：
   - 应该看到拖动预览："拖动 X 张图片"
   - 目标相册应该高亮显示
   - 松开鼠标后弹出确认对话框

## ⚠️ 常见问题

### 问题 1：图片不可拖拽

**症状**：
- 图片卡片没有 `draggable="true"` 属性
- 光标不是 `grab`

**原因**：
- `dragToAlbum.enableDraggable()` 未执行
- 图片渲染时机问题

**解决方案**：
```javascript
// 在控制台手动启用
window.dragToAlbum?.enableDraggable();
```

### 问题 2：batchOperations 未创建

**症状**：
- 控制台显示 `batchOperations: ✗`
- 拖拽功能无法初始化

**原因**：
- `BatchOperations` 类未加载
- `apiClient` 未创建

**解决方案**：
```javascript
// 手动创建 apiClient
window.apiClient = {
    request: async function(method, url, data) {
        const options = {
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (data) {
            options.body = JSON.stringify(data);
        }
        const response = await fetch('/api' + url, options);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return await response.json();
    }
};

// 手动创建 batchOperations
window.batchOperations = new BatchOperations(window.apiClient, window.selectionManager);

// 手动创建 dragToAlbum
window.dragToAlbum = new DragToAlbum(window.selectionManager, window.batchOperations);
window.dragToAlbum.enableDraggable();
```

### 问题 3：拖拽预览不显示

**症状**：
- 可以拖动图片
- 但没有"拖动 X 张图片"的预览

**原因**：
- `drag-to-album.css` 未加载
- `createDragPreview()` 方法失败

**解决方案**：
- 检查 CSS 文件是否加载：`<link rel="stylesheet" href="/static/css/drag-to-album.css">`
- 清除浏览器缓存（Ctrl + F5）

### 问题 4：目标相册不高亮

**症状**：
- 拖动图片到相册上
- 相册没有高亮效果

**原因**：
- `dragover` 事件未触发
- CSS 样式未应用

**解决方案**：
- 检查相册元素是否有 `.album-item` 类
- 检查 CSS 中的 `.album-item.drag-over` 样式

### 问题 5：无法移动到特殊相册

**症状**：
- 拖动到"收藏"或"全部图片"相册时无反应

**原因**：
- 这是预期行为，特殊相册不支持拖拽移动

**说明**：
```javascript
// 排除特殊相册
if (albumItem.classList.contains('favorite-album') || 
    albumItem.classList.contains('all-images-album')) {
    return;
}
```

## 🔧 调试工具

### 全局调试函数

在控制台输入以下命令：

```javascript
// 查看拖拽功能状态
debugDrag();

// 手动启用拖拽
window.dragToAlbum?.enableDraggable();

// 查看选中的图片
console.log(window.selectionManager?.selectedImages);

// 查看所有图片卡片
console.log(document.querySelectorAll('.photo-card'));

// 查看可拖拽的图片
console.log(document.querySelectorAll('.photo-card[draggable="true"]'));

// 查看相册列表
console.log(document.querySelectorAll('.album-item'));
```

### 控制台日志

正常初始化时应该看到：

```
📋 DOM 加载完成，准备初始化拖拽功能...
🔍 检查依赖...
  - selectionManager: ✓
  - BatchOperations 类: ✓
  - DragToAlbum 类: ✓
🎯 创建 BatchOperations 实例...
✓ API 客户端已创建
✓ BatchOperations 实例已创建
🎯 初始化拖拽功能...
✓ DragToAlbum 实例创建成功
🎯 初始化拖拽到相册功能...
✓ 图片卡片观察器已启动
🎯 发现 1000 张已存在的图片，立即启用拖拽...
🎯 启用 1000 张图片的拖拽功能
✓ 拖拽功能已启用
💡 提示：在控制台输入 debugDrag() 可查看拖拽功能状态
```

## 📊 功能完整性检查清单

- [x] DragToAlbum 类已实现
- [x] CSS 样式已实现
- [x] gallery.html 已集成
- [x] 依赖关系正确（selectionManager → batchOperations → dragToAlbum）
- [x] 初始化脚本已添加
- [x] MutationObserver 自动检测新图片
- [x] 拖拽预览功能
- [x] 目标高亮功能
- [x] 确认对话框
- [x] 自动刷新视图
- [x] 调试工具（debugDrag）
- [x] 测试页面

## 🎯 下一步行动

### 如果功能正常

1. 清除浏览器缓存（Ctrl + Shift + Delete）
2. 硬刷新页面（Ctrl + F5）
3. 测试拖拽功能
4. 如果成功，功能已完成 ✅

### 如果功能异常

1. 打开测试页面：`http://localhost:8000/static/test/test-drag-to-album.html`
2. 点击"打开 Gallery"
3. 在 Gallery 页面按 F12 打开控制台
4. 输入 `debugDrag()` 查看状态
5. 根据输出结果：
   - 如果 `batchOperations: ✗` → 手动创建实例（见"问题 2"）
   - 如果 `可拖拽图片数: 0` → 手动启用拖拽（见"问题 1"）
   - 如果其他问题 → 查看"常见问题"部分

## 📝 技术细节

### DragToAlbum 类结构

```javascript
class DragToAlbum {
    constructor(selectionManager, batchOperations)
    
    // 初始化
    init()
    observeImageCards()  // MutationObserver
    
    // 拖拽处理
    setupDragHandlers()  // dragstart, dragend
    setupDropZones()     // dragover, dragleave, drop
    
    // 核心功能
    moveImagesToAlbum(imageIds, targetAlbumId, targetAlbumName)
    createDragPreview(e, count)
    refreshCurrentView()
    
    // 工具方法
    enableDraggable()
    disableDraggable()
}
```

### 事件流程

1. **dragstart** → 获取选中的图片 → 创建拖拽预览
2. **dragover** → 高亮目标相册
3. **dragleave** → 移除高亮
4. **drop** → 调用 `moveImagesToAlbum()` → 显示确认对话框 → 执行移动 → 刷新视图
5. **dragend** → 清理拖拽状态

### API 调用

```javascript
// 批量移动图片
POST /api/images/batch/move
{
    "image_ids": [1, 2, 3],
    "target_album_id": 5
}
```

## 🎉 总结

拖拽功能已完整实现，包括：
- ✅ 核心功能代码
- ✅ 样式和动画
- ✅ 自动检测和启用
- ✅ 调试工具
- ✅ 测试页面

如果遇到问题，请按照"常见问题"部分的解决方案操作，或使用调试工具进行诊断。

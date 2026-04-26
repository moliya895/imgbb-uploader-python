# 拖拽功能故障排除指南

## 问题：无法拖拽图片到相册

### 症状
- 选中图片后无法拖拽
- 拖拽时没有任何反应
- 相册不显示高亮效果

### 可能的原因和解决方案

#### 1. 图片卡片没有 draggable 属性

**检查方法**：
1. 打开浏览器开发者工具（F12）
2. 选择一张图片
3. 在 Elements 标签中查看是否有 `draggable="true"` 属性

**解决方案**：
```javascript
// 在浏览器控制台执行
document.querySelectorAll('.photo-card').forEach(card => {
    card.setAttribute('draggable', 'true');
    card.style.cursor = 'grab';
});
```

#### 2. 拖拽功能未初始化

**检查方法**：
在浏览器控制台执行：
```javascript
console.log('dragToAlbum:', window.dragToAlbum);
console.log('selectionManager:', window.selectionManager);
console.log('batchOperations:', window.batchOperations);
```

**解决方案**：
如果任何一个为 `undefined`，刷新页面并等待所有脚本加载完成。

#### 3. 脚本加载顺序问题

**检查方法**：
查看浏览器控制台是否有错误信息。

**解决方案**：
确保 `drag-to-album.js` 在 `selection-manager.js` 和 `batch-operations.js` 之后加载。

#### 4. 图片渲染后未启用拖拽

**检查方法**：
在浏览器控制台执行：
```javascript
const cards = document.querySelectorAll('.photo-card');
const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
console.log(`总图片: ${cards.length}, 可拖拽: ${draggableCards.length}`);
```

**解决方案**：
手动启用拖拽：
```javascript
if (window.dragToAlbum) {
    window.dragToAlbum.enableDraggable();
}
```

## 快速修复步骤

### 步骤 1: 打开测试页面

访问：`http://localhost:8000/static/test/test-drag-to-album.html`

这个页面会自动检测拖拽功能的状态。

### 步骤 2: 检查控制台日志

打开 Gallery 页面，按 F12 打开开发者工具，查看控制台是否有以下日志：

```
🎯 初始化拖拽到相册功能...
✓ 图片卡片观察器已启动
🎯 检测到新图片卡片，启用拖拽...
🎯 启用 X 张图片的拖拽功能
✓ 拖拽功能已启用
```

### 步骤 3: 手动启用拖拽

如果没有看到上述日志，在控制台执行：

```javascript
// 1. 检查实例是否存在
console.log(window.dragToAlbum);

// 2. 如果存在，手动启用
if (window.dragToAlbum) {
    window.dragToAlbum.enableDraggable();
} else {
    // 3. 如果不存在，手动创建
    if (window.selectionManager && window.batchOperations) {
        window.dragToAlbum = new DragToAlbum(
            window.selectionManager,
            window.batchOperations
        );
        window.dragToAlbum.enableDraggable();
    }
}
```

### 步骤 4: 验证拖拽功能

1. 选中一张或多张图片（Ctrl+点击）
2. 尝试拖拽图片
3. 光标应该变成 "grab" 手型
4. 拖拽到相册上时，相册应该高亮显示

## 常见错误信息

### 错误 1: "DragToAlbum is not defined"

**原因**：`drag-to-album.js` 未加载

**解决方案**：
检查 `gallery.html` 是否包含：
```html
<script src="/static/js/drag-to-album.js"></script>
```

### 错误 2: "Cannot read property 'selectedImages' of undefined"

**原因**：`selectionManager` 未初始化

**解决方案**：
确保 `selection-manager.js` 已加载并初始化。

### 错误 3: "Cannot read property 'batchMove' of undefined"

**原因**：`batchOperations` 未初始化

**解决方案**：
确保 `batch-operations.js` 已加载并初始化。

## 调试技巧

### 1. 查看图片卡片属性

```javascript
const card = document.querySelector('.photo-card');
console.log('draggable:', card.getAttribute('draggable'));
console.log('cursor:', card.style.cursor);
console.log('imageId:', card.dataset.imageId);
```

### 2. 查看相册列表

```javascript
const albums = document.querySelectorAll('.album-item');
console.log('相册数量:', albums.length);
albums.forEach(album => {
    console.log('相册ID:', album.dataset.albumId);
    console.log('相册名称:', album.dataset.albumName);
});
```

### 3. 模拟拖拽事件

```javascript
const card = document.querySelector('.photo-card');
const dragStartEvent = new DragEvent('dragstart', {
    bubbles: true,
    cancelable: true,
    dataTransfer: new DataTransfer()
});
card.dispatchEvent(dragStartEvent);
```

### 4. 监听拖拽事件

```javascript
document.addEventListener('dragstart', (e) => {
    console.log('拖拽开始:', e.target);
});

document.addEventListener('dragover', (e) => {
    console.log('拖拽经过:', e.target);
});

document.addEventListener('drop', (e) => {
    console.log('拖拽放置:', e.target);
});
```

## 性能优化

如果拖拽功能正常但性能不佳：

### 1. 减少拖拽预览的复杂度

在 `drag-to-album.js` 中简化 `createDragPreview` 方法。

### 2. 使用节流

```javascript
let dragOverTimeout;
albumList.addEventListener('dragover', (e) => {
    if (dragOverTimeout) return;
    
    dragOverTimeout = setTimeout(() => {
        // 处理拖拽悬停
        dragOverTimeout = null;
    }, 100);
});
```

### 3. 禁用不必要的动画

在拖拽时临时禁用 CSS 动画：

```css
.dragging * {
    transition: none !important;
}
```

## 浏览器兼容性

### 支持的浏览器
- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+

### 不支持的浏览器
- ❌ IE 11 及以下

### 移动端
拖拽功能在移动端可能不可用，建议使用批量操作菜单。

## 联系支持

如果以上方法都无法解决问题，请提供以下信息：

1. 浏览器版本
2. 控制台错误信息
3. 测试页面的检查结果
4. 是否能选中图片
5. 是否能看到批量操作工具栏

---

**最后更新**: 2024-04-25  
**版本**: v3.1.2

# 拖拽功能测试指南

## 🎯 快速测试（推荐）

### 步骤 1：打开 Gallery 页面

在浏览器中访问：
```
http://localhost:8000/static/gallery.html
```

### 步骤 2：打开控制台

按 `F12` 或 `Ctrl + Shift + I`

### 步骤 3：运行测试命令

在控制台输入：

```javascript
testDrag()
```

如果 `testDrag()` 不存在，先加载测试脚本：

```javascript
// 加载测试脚本
const script = document.createElement('script');
script.src = '/static/test/drag-test-console.js';
document.head.appendChild(script);

// 等待 1 秒后运行测试
setTimeout(() => testDrag(), 1000);
```

### 步骤 4：查看测试结果

测试会自动检查：
- ✅ 类加载状态
- ✅ 实例创建状态
- ✅ 图片卡片状态
- ✅ 相册列表状态
- ✅ CSS 样式加载

### 步骤 5：修复问题（如果需要）

如果测试失败，运行修复命令：

```javascript
fixDrag()
```

然后重新测试：

```javascript
testDrag()
```

## 🧪 手动测试拖拽功能

### 1. 打开相册

点击侧边栏的任意相册（如"青涩"）

### 2. 选中图片

- **方法 A**：鼠标悬停在图片上，点击左上角的复选框
- **方法 B**：按住 `Ctrl` 点击图片
- **方法 C**：按住 `Shift` 点击两张图片（选中范围）

### 3. 拖动图片

- 拖动选中的图片到侧边栏的其他相册
- 应该看到：
  - 拖动预览："拖动 X 张图片"（蓝色背景）
  - 目标相册高亮显示（蓝色边框）
  - 相册右侧显示"📥 放置到这里"

### 4. 完成移动

- 松开鼠标
- 弹出确认对话框："确定要将 X 张图片移动到相册"XXX"吗？"
- 点击"确定"
- 显示成功提示："成功移动 X 张图片到"XXX""
- 当前视图自动刷新

## 📋 可用的控制台命令

在 Gallery 页面的控制台中可以使用以下命令：

### 测试命令

```javascript
// 运行完整测试
testDrag()

// 显示拖拽状态
showDragStatus()

// 详细调试信息（如果可用）
debugDrag()
```

### 修复命令

```javascript
// 修复拖拽功能（创建缺失的实例）
fixDrag()

// 启用拖拽（设置 draggable 属性）
enableDrag()
```

### 检查命令

```javascript
// 检查图片卡片
console.log('总图片数:', document.querySelectorAll('.photo-card').length);
console.log('可拖拽图片数:', document.querySelectorAll('.photo-card[draggable="true"]').length);

// 检查实例
console.log('dragToAlbum:', window.dragToAlbum);
console.log('selectionManager:', window.selectionManager);
console.log('batchOperations:', window.batchOperations);

// 检查选中的图片
console.log('选中的图片:', window.selectionManager?.selectedImages);
```

## ⚠️ 常见问题

### 问题 1：testDrag() 不存在

**解决方案**：加载测试脚本

```javascript
const script = document.createElement('script');
script.src = '/static/test/drag-test-console.js';
document.head.appendChild(script);
```

### 问题 2：图片不可拖拽

**解决方案**：

```javascript
// 方法 1：使用修复命令
fixDrag()

// 方法 2：手动启用
window.dragToAlbum?.enableDraggable()

// 方法 3：重新加载页面
location.reload()
```

### 问题 3：拖动时没有预览

**解决方案**：检查 CSS 是否加载

```javascript
// 检查 CSS
const cssLoaded = Array.from(document.styleSheets).some(sheet => {
    try {
        return sheet.href && sheet.href.includes('drag-to-album.css');
    } catch (e) {
        return false;
    }
});

console.log('CSS 加载状态:', cssLoaded);

// 如果未加载，手动添加
if (!cssLoaded) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/static/css/drag-to-album.css';
    document.head.appendChild(link);
}
```

### 问题 4：无法移动到特殊相册

这是预期行为。以下相册不支持拖拽移动：
- ❌ 收藏相册
- ❌ 全部图片

只能拖拽到普通相册。

## 🎉 成功标志

如果看到以下现象，说明功能正常：

1. ✅ `testDrag()` 显示所有测试通过
2. ✅ 图片卡片有 `draggable="true"` 属性
3. ✅ 鼠标悬停在图片上时光标变为抓手（grab）
4. ✅ 拖动图片时有预览："拖动 X 张图片"
5. ✅ 目标相册高亮显示（蓝色边框）
6. ✅ 松开鼠标后弹出确认对话框
7. ✅ 移动成功后显示成功提示

## 📸 预期效果

### 拖动中
- 原图片半透明（opacity: 0.5）
- 拖动预览："拖动 X 张图片"（蓝色背景，白色文字）
- 光标变为抓手（grabbing）

### 悬停在目标相册
- 相册有蓝色左边框（4px）
- 相册背景变为浅蓝色
- 相册右侧显示"📥 放置到这里"

### 移动完成
- 弹出确认对话框
- 点击确定后显示成功提示
- 当前视图自动刷新
- 图片从原相册消失，出现在目标相册

## 🔍 调试技巧

### 1. 查看初始化日志

刷新页面后，控制台应该显示：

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
🎯 发现 X 张已存在的图片，立即启用拖拽...
🎯 启用 X 张图片的拖拽功能
✓ 拖拽功能已启用
💡 提示：在控制台输入 debugDrag() 可查看拖拽功能状态
```

### 2. 监听拖拽事件

```javascript
// 监听拖拽开始
document.addEventListener('dragstart', (e) => {
    console.log('拖拽开始:', e.target);
});

// 监听拖拽结束
document.addEventListener('dragend', (e) => {
    console.log('拖拽结束:', e.target);
});

// 监听放置
document.addEventListener('drop', (e) => {
    console.log('放置:', e.target);
});
```

### 3. 检查网络请求

打开 Network 标签，查看移动图片时的 API 请求：

```
POST /api/images/batch/move
Request: {"image_ids": [1, 2, 3], "target_album_id": 5}
Response: {"success": [1, 2, 3], "failed": []}
```

## 📞 需要帮助？

如果以上方法都无法解决问题，请提供：

1. 浏览器版本（Chrome/Firefox/Edge）
2. `testDrag()` 的完整输出
3. 控制台的错误信息（如果有）
4. Network 标签中的 API 请求状态

---

**最后更新**：2024-01-XX
**测试环境**：Chrome 120+, Firefox 120+, Edge 120+

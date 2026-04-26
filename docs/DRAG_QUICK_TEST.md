# 拖拽功能快速测试指南

## 🚀 5 分钟快速测试

### 步骤 1：打开 Gallery 页面

```
http://localhost:8000/static/gallery.html
```

### 步骤 2：打开浏览器控制台

按 `F12` 或 `Ctrl + Shift + I`

### 步骤 3：检查初始化日志

应该看到以下日志（按顺序）：

```
✅ 📋 DOM 加载完成，准备初始化拖拽功能...
✅ 🔍 检查依赖...
✅   - selectionManager: ✓
✅   - BatchOperations 类: ✓
✅   - DragToAlbum 类: ✓
✅ 🎯 创建 BatchOperations 实例...
✅ ✓ API 客户端已创建
✅ ✓ BatchOperations 实例已创建
✅ 🎯 初始化拖拽功能...
✅ ✓ DragToAlbum 实例创建成功
✅ 🎯 初始化拖拽到相册功能...
✅ ✓ 图片卡片观察器已启动
✅ 🎯 发现 X 张已存在的图片，立即启用拖拽...
✅ 🎯 启用 X 张图片的拖拽功能
✅ ✓ 拖拽功能已启用
✅ 💡 提示：在控制台输入 debugDrag() 可查看拖拽功能状态
```

### 步骤 4：运行调试命令

在控制台输入：

```javascript
debugDrag()
```

预期输出：

```
=== 拖拽功能调试信息 ===
总图片数: 1000
可拖拽图片数: 1000  ← 这两个数字应该相等
dragToAlbum 实例: DragToAlbum {...}
selectionManager: SelectionManager {...}
batchOperations: BatchOperations {...}
选中的图片: 0
```

### 步骤 5：测试拖拽

1. **打开相册**：点击侧边栏的任意相册（如"青涩"）
2. **选中图片**：
   - 鼠标悬停在图片上，应该看到复选框
   - 点击复选框选中图片
   - 或者按住 `Ctrl` 点击图片
3. **拖动图片**：
   - 拖动选中的图片到侧边栏的其他相册
   - 应该看到拖动预览："拖动 X 张图片"
   - 目标相册应该高亮显示（蓝色边框）
4. **完成移动**：
   - 松开鼠标
   - 弹出确认对话框
   - 点击"确定"完成移动

## ❌ 如果出现问题

### 问题 A：控制台没有初始化日志

**解决方案**：
1. 清除浏览器缓存：`Ctrl + Shift + Delete`
2. 硬刷新页面：`Ctrl + F5`
3. 重新检查

### 问题 B：debugDrag() 显示 "可拖拽图片数: 0"

**解决方案**：

在控制台输入：

```javascript
window.dragToAlbum?.enableDraggable();
debugDrag();
```

### 问题 C：batchOperations 未创建

**解决方案**：

在控制台输入：

```javascript
// 创建 API 客户端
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

// 创建 batchOperations
window.batchOperations = new BatchOperations(window.apiClient, window.selectionManager);

// 创建 dragToAlbum
window.dragToAlbum = new DragToAlbum(window.selectionManager, window.batchOperations);
window.dragToAlbum.enableDraggable();

// 验证
debugDrag();
```

### 问题 D：图片不可拖拽（光标不是抓手）

**检查**：

```javascript
// 检查图片卡片
const cards = document.querySelectorAll('.photo-card');
console.log('总图片数:', cards.length);

// 检查拖拽属性
const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
console.log('可拖拽图片数:', draggableCards.length);

// 手动启用
window.dragToAlbum?.enableDraggable();
```

## ✅ 成功标志

如果看到以下现象，说明功能正常：

1. ✅ 控制台有完整的初始化日志
2. ✅ `debugDrag()` 显示所有图片都可拖拽
3. ✅ 鼠标悬停在图片上时光标变为抓手（grab）
4. ✅ 拖动图片时有预览："拖动 X 张图片"
5. ✅ 目标相册高亮显示（蓝色边框）
6. ✅ 松开鼠标后弹出确认对话框
7. ✅ 移动成功后显示成功提示

## 📸 预期效果截图说明

### 1. 选中图片
- 图片左上角有蓝色复选框（已选中）
- 图片有蓝色边框

### 2. 拖动中
- 光标变为抓手（grabbing）
- 拖动预览："拖动 X 张图片"（蓝色背景）
- 原图片半透明（opacity: 0.5）

### 3. 悬停在目标相册
- 相册有蓝色左边框（4px）
- 相册背景变为浅蓝色
- 相册右侧显示"📥 放置到这里"

### 4. 移动完成
- 弹出确认对话框："确定要将 X 张图片移动到相册"XXX"吗？"
- 点击确定后显示成功提示："成功移动 X 张图片到"XXX""
- 当前视图自动刷新

## 🎯 完整测试流程（2 分钟）

```
1. 打开 Gallery → F12 → 查看日志 ✓
2. 输入 debugDrag() → 检查状态 ✓
3. 打开相册 → 选中图片 ✓
4. 拖动到其他相册 → 看到预览和高亮 ✓
5. 松开鼠标 → 确认对话框 ✓
6. 点击确定 → 成功提示 ✓
```

## 📞 需要帮助？

如果以上步骤都无法解决问题，请提供：

1. 浏览器版本（Chrome/Firefox/Edge）
2. 控制台完整日志（截图或复制文本）
3. `debugDrag()` 的输出结果
4. 网络请求是否有错误（Network 标签）

---

**最后更新**：2024-01-XX
**测试环境**：Chrome 120+, Firefox 120+, Edge 120+

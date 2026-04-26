# 拖拽功能快速修复指南

## 问题现状

用户报告拖拽功能无法使用，诊断显示：
- ✅ DragToAlbum 类已加载
- ✅ selectionManager 已加载
- ❌ **batchOperations 未加载**（关键问题）
- ❌ dragToAlbum 实例未创建
- ❌ 图片不可拖拽

## 根本原因

`batchOperations` 实例没有被创建。虽然 `BatchOperations` 类已加载，但需要手动创建实例。

## 解决方案（已修复）

### 修复内容

1. **在 `gallery.html` 中添加了 `batchOperations` 实例创建代码**
   - 自动创建 `apiClient`（如果不存在）
   - 创建 `window.batchOperations` 实例
   - 然后初始化 `dragToAlbum`

2. **修改了初始化顺序**
   ```javascript
   // 1. 创建 apiClient
   // 2. 创建 batchOperations 实例
   // 3. 创建 dragToAlbum 实例
   // 4. 启用拖拽功能
   ```

### 需要用户操作

**清除浏览器缓存并刷新：**

```bash
# Windows: Ctrl + Shift + Delete
# 或者使用硬刷新
Ctrl + F5
```

## 验证步骤

1. 打开浏览器开发者工具（F12）
2. 刷新页面（Ctrl + F5）
3. 查看控制台输出，应该看到：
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
   🎯 发现 1000 张已存在的图片，立即启用拖拽...
   💡 提示：在控制台输入 debugDrag() 可查看拖拽功能状态
   ```

4. 在控制台输入 `debugDrag()` 查看详细状态，应该看到：
   ```
   === 拖拽功能调试信息 ===
   总图片数: 1000
   可拖拽图片数: 1000  ← 应该等于总图片数
   dragToAlbum 实例: DragToAlbum {...}
   selectionManager: SelectionManager {...}
   batchOperations: BatchOperations {...}  ← 应该存在
   选中的图片: 0
   ```

## 如果仍然失败

### 方案 A：手动创建实例

在控制台执行：

```javascript
// 1. 检查类是否存在
console.log('BatchOperations:', typeof BatchOperations);
console.log('SelectionManager:', typeof SelectionManager);
console.log('DragToAlbum:', typeof DragToAlbum);

// 2. 创建 API 客户端
if (!window.apiClient) {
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
        },
        getAlbums: async function() {
            const response = await fetch('/api/albums');
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return await response.json();
        }
    };
    console.log('✓ API 客户端已创建');
}

// 3. 创建 batchOperations 实例
if (!window.batchOperations && window.selectionManager) {
    window.batchOperations = new BatchOperations(
        window.apiClient, 
        window.selectionManager
    );
    console.log('✓ 手动创建 batchOperations 成功');
}

// 4. 初始化拖拽
if (!window.dragToAlbum && window.selectionManager && window.batchOperations) {
    window.dragToAlbum = new DragToAlbum(
        window.selectionManager,
        window.batchOperations
    );
    window.dragToAlbum.enableDraggable();
    console.log('✓ 拖拽功能已启用');
}

// 5. 验证
debugDrag();
```

### 方案 B：检查脚本加载顺序

确认 `gallery.html` 中的脚本顺序：

```html
<!-- 1. 高级功能集成（创建 selectionManager） -->
<script src="/static/js/advanced-features-integration.js"></script>

<!-- 2. 加载类定义 -->
<script src="/static/js/selection-manager.js"></script>
<script src="/static/js/batch-operations.js"></script>
<script src="/static/js/drag-to-album.js"></script>

<!-- 3. 初始化实例 -->
<script>
document.addEventListener('DOMContentLoaded', function() {
    // 创建 batchOperations 和 dragToAlbum 实例
});
</script>
```

## 测试拖拽功能

1. **打开相册**（如"青涩"）
2. **选中图片**：
   - 鼠标悬停在图片上，应该看到复选框
   - 点击复选框选中图片
   - 或者 Ctrl+点击图片
3. **拖动图片**：
   - 拖动选中的图片到侧边栏的其他相册
   - 应该看到拖动预览："拖动 X 张图片"
   - 目标相册应该高亮显示
4. **完成移动**：
   - 松开鼠标后弹出确认对话框
   - 点击"移动"完成操作

## 常见问题

### Q: 图片不可拖拽？
A: 在控制台执行 `window.dragToAlbum?.enableDraggable()` 手动启用

### Q: 拖动时没有预览？
A: 检查 `drag-to-album.css` 是否加载

### Q: 无法选中图片？
A: 检查 `selectionManager` 是否存在：`console.log(window.selectionManager)`

## 联系支持

如果以上方法都无法解决，请提供：
1. 浏览器版本
2. 控制台完整输出（包括错误信息）
3. `debugDrag()` 的输出结果
4. 网络请求是否有错误（Network 标签）

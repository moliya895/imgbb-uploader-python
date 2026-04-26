# 拖拽功能紧急修复

## 🚨 问题

- `batchOperations` 未加载
- `dragToAlbum` 实例未创建
- 图片无法拖拽

## ⚡ 一键修复

### 方法 1：使用修复脚本（推荐）

1. **打开 Gallery 页面**
   ```
   http://localhost:8000/static/gallery.html
   ```

2. **按 F12 打开控制台**

3. **复制粘贴以下代码并回车**

```javascript
// 一键修复脚本
(async function() {
    console.log('🔧 开始修复...');
    
    // 1. 创建 API 客户端
    if (!window.apiClient) {
        window.apiClient = {
            request: async function(method, url, data) {
                const options = {
                    method: method,
                    headers: { 'Content-Type': 'application/json' }
                };
                if (data) options.body = JSON.stringify(data);
                const response = await fetch('/api' + url, options);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return await response.json();
            }
        };
        console.log('✓ API 客户端已创建');
    }
    
    // 2. 加载 BatchOperations（如果未加载）
    if (typeof BatchOperations === 'undefined') {
        console.log('加载 batch-operations.js...');
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = '/static/js/batch-operations.js?t=' + Date.now();
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
        console.log('✓ BatchOperations 已加载');
    }
    
    // 3. 创建 batchOperations 实例
    if (!window.batchOperations && window.selectionManager) {
        window.batchOperations = new BatchOperations(window.apiClient, window.selectionManager);
        console.log('✓ batchOperations 已创建');
    }
    
    // 4. 加载 DragToAlbum（如果未加载）
    if (typeof DragToAlbum === 'undefined') {
        console.log('加载 drag-to-album.js...');
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = '/static/js/drag-to-album.js?t=' + Date.now();
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
        console.log('✓ DragToAlbum 已加载');
    }
    
    // 5. 创建 dragToAlbum 实例
    if (!window.dragToAlbum && window.selectionManager && window.batchOperations) {
        window.dragToAlbum = new DragToAlbum(window.selectionManager, window.batchOperations);
        console.log('✓ dragToAlbum 已创建');
        
        // 启用拖拽
        window.dragToAlbum.enableDraggable();
        console.log('✓ 拖拽已启用');
    }
    
    // 6. 验证
    const cards = document.querySelectorAll('.photo-card');
    const draggable = document.querySelectorAll('.photo-card[draggable="true"]');
    console.log(`\n✅ 修复完成！`);
    console.log(`图片: ${cards.length} 张`);
    console.log(`可拖拽: ${draggable.length} 张`);
    
    if (cards.length === 0) {
        console.log('💡 请打开相册查看图片');
    }
})();
```

### 方法 2：清除缓存重新加载

1. **清除浏览器缓存**
   - 按 `Ctrl + Shift + Delete`
   - 选择"缓存的图片和文件"
   - 点击"清除数据"

2. **硬刷新页面**
   - 按 `Ctrl + F5`

3. **等待初始化**
   - 查看控制台是否有初始化日志
   - 应该看到 "✓ BatchOperations 实例已创建"

### 方法 3：重启服务器

如果以上方法都不行：

```bash
# 停止服务器
Ctrl + C

# 重新启动
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

然后清除浏览器缓存并刷新页面。

## 🔍 验证修复

在控制台输入：

```javascript
debugDrag()
```

应该看到：

```
=== 拖拽功能状态 ===
实例状态:
  dragToAlbum: ✓
  selectionManager: ✓
  batchOperations: ✓
  apiClient: ✓

图片状态:
  总图片数: X
  可拖拽图片数: X  ← 应该相等

✓ 拖拽功能正常！
```

## 🎯 测试拖拽

1. 打开任意相册
2. 选中图片（点击复选框）
3. 拖动到其他相册
4. 应该看到：
   - 相册高亮（蓝色边框）
   - 拖动预览
   - 确认对话框

## 📝 如果仍然失败

请提供以下信息：

1. **控制台完整输出**（截图或复制文本）
2. **浏览器版本**（Chrome/Firefox/Edge）
3. **是否看到任何错误信息**

在控制台运行：

```javascript
// 检查所有依赖
console.log('BatchOperations:', typeof BatchOperations);
console.log('DragToAlbum:', typeof DragToAlbum);
console.log('SelectionManager:', typeof SelectionManager);
console.log('apiClient:', window.apiClient);
console.log('batchOperations:', window.batchOperations);
console.log('dragToAlbum:', window.dragToAlbum);
console.log('selectionManager:', window.selectionManager);

// 检查脚本加载
const scripts = Array.from(document.scripts).map(s => s.src);
console.log('已加载的脚本:', scripts.filter(s => s.includes('batch') || s.includes('drag')));
```

---

**紧急联系**：如果问题紧急，请提供上述信息以便快速诊断。

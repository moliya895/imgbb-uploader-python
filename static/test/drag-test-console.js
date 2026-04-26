/**
 * 拖拽功能控制台测试脚本
 * 
 * 使用方法：
 * 1. 打开 http://localhost:8000/static/gallery.html
 * 2. 按 F12 打开控制台
 * 3. 复制粘贴这个脚本到控制台
 * 4. 运行测试命令
 */

console.log('%c🎯 拖拽功能测试工具已加载', 'color: #667eea; font-size: 16px; font-weight: bold;');
console.log('%c使用 testDrag() 开始测试', 'color: #48bb78; font-size: 14px;');

/**
 * 完整的拖拽功能测试
 */
window.testDrag = function() {
    console.log('\n%c=== 拖拽功能完整测试 ===', 'color: #667eea; font-size: 16px; font-weight: bold;');
    
    const results = {
        passed: [],
        failed: [],
        warnings: []
    };
    
    // 测试 1: 检查类加载
    console.log('\n%c[测试 1] 检查类加载', 'color: #4299e1; font-weight: bold;');
    if (typeof DragToAlbum !== 'undefined') {
        console.log('  ✓ DragToAlbum 类已加载');
        results.passed.push('DragToAlbum 类加载');
    } else {
        console.error('  ✗ DragToAlbum 类未加载');
        results.failed.push('DragToAlbum 类未加载');
    }
    
    if (typeof BatchOperations !== 'undefined') {
        console.log('  ✓ BatchOperations 类已加载');
        results.passed.push('BatchOperations 类加载');
    } else {
        console.error('  ✗ BatchOperations 类未加载');
        results.failed.push('BatchOperations 类未加载');
    }
    
    if (typeof SelectionManager !== 'undefined') {
        console.log('  ✓ SelectionManager 类已加载');
        results.passed.push('SelectionManager 类加载');
    } else {
        console.error('  ✗ SelectionManager 类未加载');
        results.failed.push('SelectionManager 类未加载');
    }
    
    // 测试 2: 检查实例创建
    console.log('\n%c[测试 2] 检查实例创建', 'color: #4299e1; font-weight: bold;');
    if (window.dragToAlbum) {
        console.log('  ✓ dragToAlbum 实例已创建');
        results.passed.push('dragToAlbum 实例创建');
    } else {
        console.error('  ✗ dragToAlbum 实例未创建');
        results.failed.push('dragToAlbum 实例未创建');
    }
    
    if (window.selectionManager) {
        console.log('  ✓ selectionManager 实例已创建');
        results.passed.push('selectionManager 实例创建');
    } else {
        console.error('  ✗ selectionManager 实例未创建');
        results.failed.push('selectionManager 实例未创建');
    }
    
    if (window.batchOperations) {
        console.log('  ✓ batchOperations 实例已创建');
        results.passed.push('batchOperations 实例创建');
    } else {
        console.error('  ✗ batchOperations 实例未创建');
        results.failed.push('batchOperations 实例未创建');
    }
    
    // 测试 3: 检查图片卡片
    console.log('\n%c[测试 3] 检查图片卡片', 'color: #4299e1; font-weight: bold;');
    const cards = document.querySelectorAll('.photo-card');
    const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
    
    console.log(`  总图片数: ${cards.length}`);
    console.log(`  可拖拽图片数: ${draggableCards.length}`);
    
    if (cards.length > 0) {
        results.passed.push(`找到 ${cards.length} 张图片`);
        
        if (draggableCards.length === cards.length) {
            console.log('  ✓ 所有图片都可拖拽');
            results.passed.push('所有图片可拖拽');
        } else if (draggableCards.length > 0) {
            console.warn(`  ⚠️ 只有 ${draggableCards.length}/${cards.length} 张图片可拖拽`);
            results.warnings.push(`部分图片可拖拽 (${draggableCards.length}/${cards.length})`);
        } else {
            console.error('  ✗ 没有图片可拖拽');
            results.failed.push('没有图片可拖拽');
        }
    } else {
        console.warn('  ⚠️ 没有找到图片卡片（请先打开相册）');
        results.warnings.push('没有图片卡片');
    }
    
    // 测试 4: 检查相册列表
    console.log('\n%c[测试 4] 检查相册列表', 'color: #4299e1; font-weight: bold;');
    const albumList = document.getElementById('album-list');
    const albumItems = document.querySelectorAll('.album-item');
    
    if (albumList) {
        console.log('  ✓ album-list 元素存在');
        results.passed.push('album-list 元素存在');
    } else {
        console.error('  ✗ album-list 元素不存在');
        results.failed.push('album-list 元素不存在');
    }
    
    console.log(`  相册数量: ${albumItems.length}`);
    if (albumItems.length > 0) {
        results.passed.push(`找到 ${albumItems.length} 个相册`);
    }
    
    // 测试 5: 检查 CSS 样式
    console.log('\n%c[测试 5] 检查 CSS 样式', 'color: #4299e1; font-weight: bold;');
    const dragCssLoaded = Array.from(document.styleSheets).some(sheet => {
        try {
            return sheet.href && sheet.href.includes('drag-to-album.css');
        } catch (e) {
            return false;
        }
    });
    
    if (dragCssLoaded) {
        console.log('  ✓ drag-to-album.css 已加载');
        results.passed.push('CSS 样式加载');
    } else {
        console.warn('  ⚠️ drag-to-album.css 可能未加载');
        results.warnings.push('CSS 样式未确认');
    }
    
    // 测试总结
    console.log('\n%c=== 测试总结 ===', 'color: #667eea; font-size: 16px; font-weight: bold;');
    console.log(`%c✓ 通过: ${results.passed.length}`, 'color: #48bb78; font-weight: bold;');
    console.log(`%c✗ 失败: ${results.failed.length}`, 'color: #f56565; font-weight: bold;');
    console.log(`%c⚠️ 警告: ${results.warnings.length}`, 'color: #ed8936; font-weight: bold;');
    
    // 给出建议
    console.log('\n%c=== 建议操作 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    if (results.failed.length === 0 && results.warnings.length === 0) {
        console.log('%c🎉 所有测试通过！拖拽功能正常工作。', 'color: #48bb78; font-size: 14px;');
        console.log('\n%c测试步骤：', 'color: #4299e1; font-weight: bold;');
        console.log('1. 打开任意相册');
        console.log('2. 选中一张或多张图片（点击复选框或 Ctrl+点击）');
        console.log('3. 拖动图片到侧边栏的其他相册');
        console.log('4. 应该看到拖动预览和目标相册高亮');
        console.log('5. 松开鼠标后弹出确认对话框');
    } else {
        if (!window.dragToAlbum && window.selectionManager && typeof DragToAlbum !== 'undefined') {
            console.log('%c尝试手动创建 dragToAlbum 实例：', 'color: #ed8936;');
            console.log('运行命令: fixDrag()');
        }
        
        if (cards.length > 0 && draggableCards.length === 0) {
            console.log('%c尝试手动启用拖拽：', 'color: #ed8936;');
            console.log('运行命令: enableDrag()');
        }
        
        if (cards.length === 0) {
            console.log('%c请先打开相册查看图片', 'color: #ed8936;');
        }
    }
    
    return {
        passed: results.passed.length,
        failed: results.failed.length,
        warnings: results.warnings.length,
        details: results
    };
};

/**
 * 修复拖拽功能
 */
window.fixDrag = function() {
    console.log('\n%c🔧 尝试修复拖拽功能...', 'color: #ed8936; font-size: 14px; font-weight: bold;');
    
    try {
        // 创建 API 客户端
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
            console.log('  ✓ API 客户端已创建');
        }
        
        // 创建 batchOperations
        if (!window.batchOperations && window.selectionManager && typeof BatchOperations !== 'undefined') {
            window.batchOperations = new BatchOperations(window.apiClient, window.selectionManager);
            console.log('  ✓ batchOperations 实例已创建');
        }
        
        // 创建 dragToAlbum
        if (!window.dragToAlbum && window.selectionManager && window.batchOperations && typeof DragToAlbum !== 'undefined') {
            window.dragToAlbum = new DragToAlbum(window.selectionManager, window.batchOperations);
            console.log('  ✓ dragToAlbum 实例已创建');
            
            // 启用拖拽
            window.dragToAlbum.enableDraggable();
            console.log('  ✓ 拖拽功能已启用');
        }
        
        console.log('\n%c✓ 修复完成！运行 testDrag() 重新测试', 'color: #48bb78; font-weight: bold;');
        
    } catch (error) {
        console.error('%c✗ 修复失败:', 'color: #f56565; font-weight: bold;', error);
    }
};

/**
 * 启用拖拽
 */
window.enableDrag = function() {
    console.log('\n%c🎯 启用拖拽功能...', 'color: #4299e1; font-size: 14px; font-weight: bold;');
    
    if (window.dragToAlbum) {
        window.dragToAlbum.enableDraggable();
        
        const cards = document.querySelectorAll('.photo-card');
        const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
        
        console.log(`  总图片数: ${cards.length}`);
        console.log(`  可拖拽图片数: ${draggableCards.length}`);
        
        if (draggableCards.length === cards.length && cards.length > 0) {
            console.log('%c  ✓ 所有图片已启用拖拽', 'color: #48bb78; font-weight: bold;');
        } else {
            console.warn('%c  ⚠️ 部分图片未启用拖拽', 'color: #ed8936; font-weight: bold;');
        }
    } else {
        console.error('%c  ✗ dragToAlbum 实例不存在，请先运行 fixDrag()', 'color: #f56565; font-weight: bold;');
    }
};

/**
 * 显示拖拽状态（简化版 debugDrag）
 */
window.showDragStatus = function() {
    console.log('\n%c=== 拖拽功能状态 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    const cards = document.querySelectorAll('.photo-card');
    const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
    
    console.log('实例状态:');
    console.log('  dragToAlbum:', window.dragToAlbum ? '✓' : '✗');
    console.log('  selectionManager:', window.selectionManager ? '✓' : '✗');
    console.log('  batchOperations:', window.batchOperations ? '✓' : '✗');
    
    console.log('\n图片状态:');
    console.log('  总图片数:', cards.length);
    console.log('  可拖拽图片数:', draggableCards.length);
    console.log('  选中的图片:', window.selectionManager?.selectedImages.size || 0);
    
    console.log('\n相册状态:');
    const albumItems = document.querySelectorAll('.album-item');
    console.log('  相册数量:', albumItems.length);
};

// 显示帮助信息
console.log('\n%c可用命令:', 'color: #4299e1; font-size: 14px; font-weight: bold;');
console.log('  testDrag()        - 运行完整测试');
console.log('  fixDrag()         - 修复拖拽功能');
console.log('  enableDrag()      - 启用拖拽');
console.log('  showDragStatus()  - 显示状态');
console.log('  debugDrag()       - 详细调试信息（如果可用）');

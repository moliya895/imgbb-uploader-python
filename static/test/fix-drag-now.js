/**
 * 立即修复拖拽功能
 * 
 * 使用方法：
 * 1. 打开 Gallery 页面
 * 2. 按 F12 打开控制台
 * 3. 复制粘贴这个脚本并回车
 */

console.log('%c🔧 开始修复拖拽功能...', 'color: #ed8936; font-size: 16px; font-weight: bold;');

// 步骤 1: 检查并创建 API 客户端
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
} else {
    console.log('✓ API 客户端已存在');
}

// 步骤 2: 检查 BatchOperations 类
if (typeof BatchOperations === 'undefined') {
    console.error('❌ BatchOperations 类未加载');
    console.log('尝试加载 batch-operations.js...');
    
    const script = document.createElement('script');
    script.src = '/static/js/batch-operations.js';
    script.onload = function() {
        console.log('✓ batch-operations.js 已加载');
        continueSetup();
    };
    script.onerror = function() {
        console.error('❌ 无法加载 batch-operations.js');
    };
    document.head.appendChild(script);
} else {
    console.log('✓ BatchOperations 类已存在');
    continueSetup();
}

function continueSetup() {
    // 步骤 3: 创建 batchOperations 实例
    if (!window.batchOperations && window.selectionManager && typeof BatchOperations !== 'undefined') {
        try {
            window.batchOperations = new BatchOperations(window.apiClient, window.selectionManager);
            console.log('✓ batchOperations 实例已创建');
        } catch (error) {
            console.error('❌ 创建 batchOperations 失败:', error);
            return;
        }
    } else if (window.batchOperations) {
        console.log('✓ batchOperations 实例已存在');
    } else {
        console.error('❌ 无法创建 batchOperations 实例');
        console.log('  - selectionManager:', window.selectionManager ? '✓' : '✗');
        console.log('  - BatchOperations:', typeof BatchOperations !== 'undefined' ? '✓' : '✗');
        return;
    }

    // 步骤 4: 检查 DragToAlbum 类
    if (typeof DragToAlbum === 'undefined') {
        console.error('❌ DragToAlbum 类未加载');
        console.log('尝试加载 drag-to-album.js...');
        
        const script = document.createElement('script');
        script.src = '/static/js/drag-to-album.js';
        script.onload = function() {
            console.log('✓ drag-to-album.js 已加载');
            createDragInstance();
        };
        script.onerror = function() {
            console.error('❌ 无法加载 drag-to-album.js');
        };
        document.head.appendChild(script);
    } else {
        console.log('✓ DragToAlbum 类已存在');
        createDragInstance();
    }
}

function createDragInstance() {
    // 步骤 5: 创建 dragToAlbum 实例
    if (!window.dragToAlbum && window.selectionManager && window.batchOperations && typeof DragToAlbum !== 'undefined') {
        try {
            window.dragToAlbum = new DragToAlbum(window.selectionManager, window.batchOperations);
            console.log('✓ dragToAlbum 实例已创建');
            
            // 步骤 6: 启用拖拽
            const cards = document.querySelectorAll('.photo-card');
            if (cards.length > 0) {
                window.dragToAlbum.enableDraggable();
                console.log(`✓ 已启用 ${cards.length} 张图片的拖拽功能`);
            } else {
                console.log('ℹ️ 当前没有图片，打开相册后拖拽功能会自动启用');
            }
            
            // 步骤 7: 验证
            console.log('\n%c=== 修复完成！===', 'color: #48bb78; font-size: 16px; font-weight: bold;');
            console.log('现在可以尝试拖拽图片到相册了');
            console.log('输入 debugDrag() 查看详细状态');
            
        } catch (error) {
            console.error('❌ 创建 dragToAlbum 实例失败:', error);
        }
    } else if (window.dragToAlbum) {
        console.log('✓ dragToAlbum 实例已存在');
        
        // 重新启用拖拽
        const cards = document.querySelectorAll('.photo-card');
        if (cards.length > 0) {
            window.dragToAlbum.enableDraggable();
            console.log(`✓ 已重新启用 ${cards.length} 张图片的拖拽功能`);
        }
        
        console.log('\n%c=== 修复完成！===', 'color: #48bb78; font-size: 16px; font-weight: bold;');
    } else {
        console.error('❌ 无法创建 dragToAlbum 实例');
        console.log('  - selectionManager:', window.selectionManager ? '✓' : '✗');
        console.log('  - batchOperations:', window.batchOperations ? '✓' : '✗');
        console.log('  - DragToAlbum:', typeof DragToAlbum !== 'undefined' ? '✓' : '✗');
    }
}

// 添加调试函数
window.debugDrag = function() {
    const cards = document.querySelectorAll('.photo-card');
    const draggableCards = document.querySelectorAll('.photo-card[draggable="true"]');
    
    console.log('\n%c=== 拖拽功能状态 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    console.log('实例状态:');
    console.log('  dragToAlbum:', window.dragToAlbum ? '✓' : '✗');
    console.log('  selectionManager:', window.selectionManager ? '✓' : '✗');
    console.log('  batchOperations:', window.batchOperations ? '✓' : '✗');
    console.log('  apiClient:', window.apiClient ? '✓' : '✗');
    
    console.log('\n图片状态:');
    console.log('  总图片数:', cards.length);
    console.log('  可拖拽图片数:', draggableCards.length);
    console.log('  选中的图片:', window.selectionManager?.selectedImages.size || 0);
    
    console.log('\n相册状态:');
    const albumItems = document.querySelectorAll('.album-item');
    console.log('  相册数量:', albumItems.length);
    
    if (cards.length > 0 && draggableCards.length === 0) {
        console.log('\n%c⚠️ 图片不可拖拽，尝试启用...', 'color: #ed8936;');
        if (window.dragToAlbum) {
            window.dragToAlbum.enableDraggable();
            console.log('✓ 已尝试启用拖拽');
        }
    }
    
    if (draggableCards.length === cards.length && cards.length > 0) {
        console.log('\n%c✓ 拖拽功能正常！', 'color: #48bb78; font-weight: bold;');
    }
};

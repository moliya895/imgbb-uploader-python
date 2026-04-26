/**
 * 高级功能集成脚本
 * 
 * 包含以下功能：
 * 1. 多选功能（任务 9）
 * 2. 批量操作工具栏（任务 10）
 * 3. 收藏功能增强（任务 13, 14）
 * 4. 滚轮导航（任务 15）
 * 5. Ctrl+滚轮缩放（任务 16）
 */

// ==================== 多选管理器 ====================
class SelectionManager {
    constructor() {
        this.selectedImages = new Set();
        this.lastSelectedIndex = -1;
        this.isSelectionMode = false;
        this.listeners = new Map();
        
        this.init();
    }
    
    init() {
        this.bindGlobalEvents();
    }
    
    bindGlobalEvents() {
        // Ctrl+A 全选
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
                e.preventDefault();
                this.selectAll();
            }
            
            // Escape 取消选择
            if (e.key === 'Escape') {
                this.clearSelection();
            }
        });
    }
    
    toggleSelection(imageId, index) {
        if (this.selectedImages.has(imageId)) {
            this.selectedImages.delete(imageId);
        } else {
            this.selectedImages.add(imageId);
        }
        this.lastSelectedIndex = index;
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    selectRange(startIndex, endIndex) {
        const start = Math.min(startIndex, endIndex);
        const end = Math.max(startIndex, endIndex);
        
        if (typeof allImages !== 'undefined') {
            for (let i = start; i <= end; i++) {
                if (i < allImages.length && allImages[i]) {
                    this.selectedImages.add(allImages[i].id);
                }
            }
        }
        
        this.lastSelectedIndex = endIndex;
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    selectAll() {
        if (typeof allImages !== 'undefined') {
            allImages.forEach(image => {
                if (image && image.id) {
                    this.selectedImages.add(image.id);
                }
            });
        }
        
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    clearSelection() {
        this.selectedImages.clear();
        this.lastSelectedIndex = -1;
        this.emit('selectionChanged', {
            selectedImages: [],
            count: 0
        });
    }
    
    isSelected(imageId) {
        return this.selectedImages.has(imageId);
    }
    
    getSelectedImages() {
        return Array.from(this.selectedImages);
    }
    
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }
    
    emit(event, data) {
        if (!this.listeners.has(event)) return;
        
        const callbacks = this.listeners.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`事件处理器执行失败 (${event}):`, error);
            }
        });
    }
}

// ==================== 批量操作工具栏 ====================
class BatchToolbar {
    constructor(selectionManager) {
        this.selectionManager = selectionManager;
        this.toolbar = null;
        
        this.init();
    }
    
    init() {
        this.createToolbar();
        this.bindEvents();
    }
    
    createToolbar() {
        // 创建工具栏 HTML
        const toolbar = document.createElement('div');
        toolbar.id = 'batch-toolbar';
        toolbar.className = 'batch-toolbar hidden';
        toolbar.innerHTML = `
            <div class="toolbar-content">
                <div class="selection-count">
                    已选中 <span id="selection-count">0</span> 张
                </div>
                
                <div class="toolbar-divider"></div>
                
                <button id="select-all-btn" class="toolbar-btn secondary">
                    <i class="fas fa-check-double"></i> 全选
                </button>
                
                <button id="deselect-all-btn" class="toolbar-btn secondary">
                    <i class="fas fa-times"></i> 取消
                </button>
                
                <div class="toolbar-divider"></div>
                
                <button id="batch-favorite-btn" class="toolbar-btn primary">
                    <i class="fas fa-heart"></i> 收藏
                </button>
                
                <button id="batch-delete-btn" class="toolbar-btn danger">
                    <i class="fas fa-trash"></i> 删除
                </button>
            </div>
        `;
        
        // 添加样式
        const style = document.createElement('style');
        style.textContent = `
            .batch-toolbar {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                background: white;
                border-radius: 16px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                padding: 1rem 1.5rem;
                z-index: 1000;
                transition: transform 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                min-width: 500px;
            }
            
            .batch-toolbar.show {
                transform: translateX(-50%) translateY(0);
            }
            
            .batch-toolbar.hidden {
                transform: translateX(-50%) translateY(100px);
                pointer-events: none;
            }
            
            .toolbar-content {
                display: flex;
                align-items: center;
                gap: 1rem;
            }
            
            .selection-count {
                font-weight: 600;
                color: #2c3e50;
                font-size: 1rem;
            }
            
            .selection-count span {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 0.25rem 0.75rem;
                border-radius: 12px;
                font-size: 0.9rem;
            }
            
            .toolbar-divider {
                width: 1px;
                height: 30px;
                background: #e0e0e0;
            }
            
            .toolbar-btn {
                padding: 0.6rem 1.2rem;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-weight: 600;
                font-size: 0.9rem;
                transition: all 0.3s;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .toolbar-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }
            
            .toolbar-btn.primary {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
            }
            
            .toolbar-btn.secondary {
                background: #f8f9fa;
                color: #2c3e50;
            }
            
            .toolbar-btn.secondary:hover {
                background: #e9ecef;
            }
            
            .toolbar-btn.danger {
                background: #dc3545;
                color: white;
            }
            
            .toolbar-btn.danger:hover {
                background: #c82333;
            }
            
            /* 选中状态样式 */
            .photo-card.selected {
                outline: 3px solid #667eea;
                outline-offset: 2px;
                transform: scale(0.98);
            }
            
            .photo-card.selected::after {
                content: '✓';
                position: absolute;
                top: 10px;
                left: 10px;
                width: 30px;
                height: 30px;
                background: #667eea;
                color: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 18px;
                z-index: 10;
            }
            
            /* 复选框样式 */
            .image-checkbox {
                position: absolute;
                top: 10px;
                left: 10px;
                width: 24px;
                height: 24px;
                background: rgba(255, 255, 255, 0.9);
                border: 2px solid #667eea;
                border-radius: 4px;
                cursor: pointer;
                z-index: 10;
                opacity: 0;
                transition: all 0.2s ease;
            }
            
            .photo-card:hover .image-checkbox,
            .photo-card.selected .image-checkbox {
                opacity: 1;
            }
            
            .image-checkbox.checked {
                background: #667eea;
                opacity: 1;
            }
            
            .image-checkbox.checked::after {
                content: '✓';
                color: white;
                font-size: 16px;
                font-weight: bold;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(toolbar);
        this.toolbar = toolbar;
    }
    
    bindEvents() {
        // 监听选择变化
        this.selectionManager.on('selectionChanged', (data) => {
            this.updateToolbar(data);
        });
        
        // 全选按钮
        document.getElementById('select-all-btn')?.addEventListener('click', () => {
            this.selectionManager.selectAll();
        });
        
        // 取消全选按钮
        document.getElementById('deselect-all-btn')?.addEventListener('click', () => {
            this.selectionManager.clearSelection();
        });
        
        // 批量收藏按钮
        document.getElementById('batch-favorite-btn')?.addEventListener('click', () => {
            this.batchFavorite();
        });
        
        // 批量删除按钮
        document.getElementById('batch-delete-btn')?.addEventListener('click', () => {
            this.batchDelete();
        });
    }
    
    updateToolbar(data) {
        const countElement = document.getElementById('selection-count');
        if (countElement) {
            countElement.textContent = data.count;
        }
        
        if (data.count > 0) {
            this.toolbar.classList.add('show');
            this.toolbar.classList.remove('hidden');
        } else {
            this.toolbar.classList.remove('show');
            this.toolbar.classList.add('hidden');
        }
        
        // 更新卡片选中状态
        this.updateCardSelection(data.selectedImages);
    }
    
    updateCardSelection(selectedImages) {
        document.querySelectorAll('.photo-card').forEach(card => {
            const imageId = parseInt(card.dataset.imageId);
            const checkbox = card.querySelector('.image-checkbox');
            
            if (selectedImages.includes(imageId)) {
                card.classList.add('selected');
                if (checkbox) checkbox.classList.add('checked');
            } else {
                card.classList.remove('selected');
                if (checkbox) checkbox.classList.remove('checked');
            }
        });
    }
    
    async batchFavorite() {
        const selectedImages = this.selectionManager.getSelectedImages();
        if (selectedImages.length === 0) return;
        
        if (!confirm(`确定要收藏选中的 ${selectedImages.length} 张图片吗？`)) {
            return;
        }
        
        try {
            const promises = selectedImages.map(imageId => 
                fetch(`/api/images/${imageId}/favorite`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' }
                })
            );
            
            await Promise.all(promises);
            
            alert(`已成功收藏 ${selectedImages.length} 张图片`);
            
            // 更新收藏状态
            if (window.favoriteIntegration) {
                selectedImages.forEach(imageId => {
                    window.favoriteIntegration.favoriteCache.set(imageId, true);
                    window.favoriteIntegration.updateUI(imageId, true);
                });
                window.favoriteIntegration.updateFavoriteCount();
            }
        } catch (error) {
            console.error('批量收藏失败:', error);
            alert('批量收藏失败: ' + error.message);
        }
    }
    
    async batchDelete() {
        const selectedImages = this.selectionManager.getSelectedImages();
        if (selectedImages.length === 0) return;
        
        if (!confirm(`确定要删除选中的 ${selectedImages.length} 张图片吗？此操作不可恢复！`)) {
            return;
        }
        
        try {
            const promises = selectedImages.map(imageId => 
                fetch(`/api/images/${imageId}`, {
                    method: 'DELETE',
                    headers: { 'Content-Type': 'application/json' }
                })
            );
            
            await Promise.all(promises);
            
            alert(`已成功删除 ${selectedImages.length} 张图片`);
            
            // 重新加载当前相册
            if (typeof loadAlbum === 'function' && typeof currentAlbumId !== 'undefined') {
                loadAlbum(currentAlbumId);
            }
            
            // 清空选择
            this.selectionManager.clearSelection();
        } catch (error) {
            console.error('批量删除失败:', error);
            alert('批量删除失败: ' + error.message);
        }
    }
}

// ==================== 图片卡片增强 ====================
class ImageCardEnhancer {
    constructor(selectionManager) {
        this.selectionManager = selectionManager;
        this.init();
    }
    
    init() {
        // 监听图片渲染
        const observer = new MutationObserver(() => {
            this.enhanceCards();
        });
        
        const galleryContainer = document.getElementById('gallery-container');
        if (galleryContainer) {
            observer.observe(galleryContainer, {
                childList: true,
                subtree: true
            });
        }
        
        // 初始增强
        this.enhanceCards();
    }
    
    enhanceCards() {
        const cards = document.querySelectorAll('.photo-card');
        cards.forEach((card, index) => {
            // 检查是否已增强
            if (card.dataset.enhanced === 'true') return;
            
            const imageId = card.dataset.imageId;
            if (!imageId) return;
            
            // 添加复选框
            this.addCheckbox(card, parseInt(imageId), index);
            
            // 绑定点击事件
            this.bindCardClick(card, parseInt(imageId), index);
            
            card.dataset.enhanced = 'true';
        });
    }
    
    addCheckbox(card, imageId, index) {
        const checkbox = document.createElement('div');
        checkbox.className = 'image-checkbox';
        checkbox.dataset.imageId = imageId;
        
        checkbox.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectionManager.toggleSelection(imageId, index);
        });
        
        const thumbContainer = card.querySelector('.thumbnail-container');
        if (thumbContainer) {
            thumbContainer.appendChild(checkbox);
        }
    }
    
    bindCardClick(card, imageId, index) {
        card.addEventListener('click', (e) => {
            // 如果点击的是复选框或收藏图标，不处理
            if (e.target.closest('.image-checkbox') || e.target.closest('.card-favorite-icon')) {
                return;
            }
            
            // Ctrl+点击：切换选中
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                this.selectionManager.toggleSelection(imageId, index);
                return;
            }
            
            // Shift+点击：范围选择
            if (e.shiftKey && this.selectionManager.lastSelectedIndex !== -1) {
                e.preventDefault();
                this.selectionManager.selectRange(this.selectionManager.lastSelectedIndex, index);
                return;
            }
            
            // 普通点击：打开模态框（原有逻辑）
        });
    }
}

// ==================== 滚轮导航增强 ====================
class WheelNavigationEnhancer {
    constructor() {
        this.wheelTimeout = null;
        this.init();
    }
    
    init() {
        // 增强模态框的滚轮事件
        const modal = document.getElementById('modal');
        if (modal) {
            modal.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        }
    }
    
    handleWheel(e) {
        // Ctrl+滚轮：缩放（保持原有功能）
        if (e.ctrlKey) {
            return; // 让原有的缩放逻辑处理
        }
        
        // 普通滚轮：导航
        e.preventDefault();
        
        // 防抖
        if (this.wheelTimeout) {
            clearTimeout(this.wheelTimeout);
        }
        
        this.wheelTimeout = setTimeout(() => {
            if (e.deltaY < 0) {
                // 向上滚动：上一张
                if (typeof prevImage === 'function') {
                    prevImage();
                }
            } else if (e.deltaY > 0) {
                // 向下滚动：下一张
                if (typeof nextImage === 'function') {
                    nextImage();
                }
            }
        }, 100);
    }
}

// ==================== 初始化所有功能 ====================
function initAdvancedFeatures() {
    console.log('🚀 初始化高级功能...');
    
    // 创建选择管理器
    window.selectionManager = new SelectionManager();
    console.log('✅ 多选功能已启用');
    
    // 创建批量操作工具栏
    window.batchToolbar = new BatchToolbar(window.selectionManager);
    console.log('✅ 批量操作工具栏已创建');
    
    // 增强图片卡片
    window.imageCardEnhancer = new ImageCardEnhancer(window.selectionManager);
    console.log('✅ 图片卡片已增强');
    
    // 增强滚轮导航
    window.wheelNavigationEnhancer = new WheelNavigationEnhancer();
    console.log('✅ 滚轮导航已增强');
    
    console.log('🎉 所有高级功能初始化完成！');
}

// 等待 DOM 加载完成
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdvancedFeatures);
} else {
    initAdvancedFeatures();
}

/**
 * SelectionManager - 多选管理器
 * 
 * 功能：
 * - 单选/多选图片
 * - Ctrl+点击切换选中
 * - Shift+点击范围选择
 * - Ctrl+A 全选
 * - 批量操作（删除、收藏、下载）
 */

class SelectionManager {
    constructor() {
        this.selectedImages = new Set();  // 选中的图片 ID
        this.lastSelectedIndex = -1;      // 最后选中的索引（用于范围选择）
        this.imageList = [];              // 当前显示的图片列表
        this.listeners = new Map();       // 事件监听器
        this.isSelectionMode = false;     // 是否处于选择模式
        
        this.init();
    }
    
    init() {
        this.bindGlobalEvents();
    }
    
    /**
     * 绑定全局事件
     */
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
    
    /**
     * 设置图片列表
     * @param {Array} images - 图片列表
     */
    setImageList(images) {
        this.imageList = images;
    }
    
    /**
     * 处理图片点击事件
     * @param {number} imageId - 图片 ID
     * @param {number} index - 图片索引
     * @param {Event} event - 点击事件
     */
    handleImageClick(imageId, index, event) {
        // Ctrl+点击：切换选中状态
        if (event.ctrlKey || event.metaKey) {
            this.toggleSelection(imageId, index);
            return;
        }
        
        // Shift+点击：范围选择
        if (event.shiftKey && this.lastSelectedIndex !== -1) {
            this.selectRange(this.lastSelectedIndex, index);
            return;
        }
        
        // 普通点击：单选
        if (this.isSelectionMode) {
            this.toggleSelection(imageId, index);
        } else {
            // 如果不在选择模式，清空选择并选中当前图片
            this.clearSelection();
            this.select(imageId, index);
        }
    }
    
    /**
     * 选中图片
     * @param {number} imageId - 图片 ID
     * @param {number} index - 图片索引
     */
    select(imageId, index) {
        this.selectedImages.add(imageId);
        this.lastSelectedIndex = index;
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    /**
     * 取消选中图片
     * @param {number} imageId - 图片 ID
     */
    deselect(imageId) {
        this.selectedImages.delete(imageId);
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    /**
     * 切换选中状态
     * @param {number} imageId - 图片 ID
     * @param {number} index - 图片索引
     */
    toggleSelection(imageId, index) {
        if (this.selectedImages.has(imageId)) {
            this.deselect(imageId);
        } else {
            this.select(imageId, index);
        }
    }
    
    /**
     * 范围选择
     * @param {number} startIndex - 起始索引
     * @param {number} endIndex - 结束索引
     */
    selectRange(startIndex, endIndex) {
        const start = Math.min(startIndex, endIndex);
        const end = Math.max(startIndex, endIndex);
        
        for (let i = start; i <= end; i++) {
            if (i < this.imageList.length) {
                const image = this.imageList[i];
                if (image && image.id) {
                    this.selectedImages.add(image.id);
                }
            }
        }
        
        this.lastSelectedIndex = endIndex;
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    /**
     * 全选
     */
    selectAll() {
        this.imageList.forEach(image => {
            if (image && image.id) {
                this.selectedImages.add(image.id);
            }
        });
        
        this.emit('selectionChanged', {
            selectedImages: Array.from(this.selectedImages),
            count: this.selectedImages.size
        });
    }
    
    /**
     * 清空选择
     */
    clearSelection() {
        this.selectedImages.clear();
        this.lastSelectedIndex = -1;
        this.emit('selectionChanged', {
            selectedImages: [],
            count: 0
        });
    }
    
    /**
     * 检查图片是否被选中
     * @param {number} imageId - 图片 ID
     * @returns {boolean}
     */
    isSelected(imageId) {
        return this.selectedImages.has(imageId);
    }
    
    /**
     * 获取选中的图片 ID 列表
     * @returns {Array<number>}
     */
    getSelectedImages() {
        return Array.from(this.selectedImages);
    }
    
    /**
     * 获取选中的图片数量
     * @returns {number}
     */
    getSelectionCount() {
        return this.selectedImages.size;
    }
    
    /**
     * 进入选择模式
     */
    enterSelectionMode() {
        this.isSelectionMode = true;
        this.emit('selectionModeChanged', { isSelectionMode: true });
    }
    
    /**
     * 退出选择模式
     */
    exitSelectionMode() {
        this.isSelectionMode = false;
        this.clearSelection();
        this.emit('selectionModeChanged', { isSelectionMode: false });
    }
    
    /**
     * 切换选择模式
     */
    toggleSelectionMode() {
        if (this.isSelectionMode) {
            this.exitSelectionMode();
        } else {
            this.enterSelectionMode();
        }
    }
    
    /**
     * 注册事件监听器
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }
    
    /**
     * 移除事件监听器
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    off(event, callback) {
        if (!this.listeners.has(event)) return;
        
        const callbacks = this.listeners.get(event);
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }
    }
    
    /**
     * 触发事件
     * @param {string} event - 事件名称
     * @param {*} data - 事件数据
     */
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

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SelectionManager;
}

// 全局变量（用于浏览器环境）
if (typeof window !== 'undefined') {
    window.SelectionManager = SelectionManager;
}

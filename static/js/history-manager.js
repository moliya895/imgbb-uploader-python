/**
 * HistoryManager - 操作历史管理器
 * 
 * 功能：
 * - 记录用户操作历史
 * - 支持撤销（Undo）和重做（Redo）
 * - 维护历史栈大小限制
 * - 支持多种操作类型（删除、重命名、修改描述、修改标签）
 */

// 操作类型常量
const ACTION_TYPES = {
    DELETE_IMAGE: 'delete_image',
    RENAME_IMAGE: 'rename_image',
    UPDATE_DESCRIPTION: 'update_description',
    UPDATE_TAGS: 'update_tags'
};

class HistoryManager {
    constructor(maxHistorySize = 50) {
        // 撤销栈
        this.undoStack = [];
        
        // 重做栈
        this.redoStack = [];
        
        // 最大历史记录数
        this.maxHistorySize = maxHistorySize;
        
        // 事件监听器
        this.listeners = {
            change: []
        };
    }
    
    /**
     * 记录操作
     * @param {Object} action - 操作对象
     * @param {string} action.type - 操作类型
     * @param {Object} action.data - 操作数据
     */
    recordAction(action) {
        // 验证操作对象
        if (!action || !action.type) {
            console.error('Invalid action:', action);
            return;
        }
        
        // 创建完整的操作记录
        const record = {
            id: this.generateId(),
            type: action.type,
            timestamp: Date.now(),
            data: {
                imageId: action.data?.imageId || null,
                oldValue: action.data?.oldValue,
                newValue: action.data?.newValue,
                position: action.data?.position
            }
        };
        
        // 添加到撤销栈
        this.undoStack.push(record);
        
        // 限制栈大小
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift(); // 删除最早的记录
        }
        
        // 清空重做栈
        this.redoStack = [];
        
        // 触发变化事件
        this.emit('change');
    }
    
    /**
     * 撤销操作
     * @returns {Object|null} 撤销的操作记录
     */
    undo() {
        if (this.undoStack.length === 0) {
            return null;
        }
        
        // 从撤销栈弹出
        const action = this.undoStack.pop();
        
        // 添加到重做栈
        this.redoStack.push(action);
        
        // 触发变化事件
        this.emit('change');
        
        return action;
    }
    
    /**
     * 重做操作
     * @returns {Object|null} 重做的操作记录
     */
    redo() {
        if (this.redoStack.length === 0) {
            return null;
        }
        
        // 从重做栈弹出
        const action = this.redoStack.pop();
        
        // 添加回撤销栈
        this.undoStack.push(action);
        
        // 触发变化事件
        this.emit('change');
        
        return action;
    }
    
    /**
     * 清空历史
     */
    clear() {
        this.undoStack = [];
        this.redoStack = [];
        this.emit('change');
    }
    
    /**
     * 获取历史状态
     * @returns {Object} 历史状态
     */
    getState() {
        return {
            canUndo: this.undoStack.length > 0,
            canRedo: this.redoStack.length > 0,
            undoCount: this.undoStack.length,
            redoCount: this.redoStack.length
        };
    }
    
    /**
     * 生成唯一 ID
     * @returns {string} 唯一 ID
     */
    generateId() {
        return `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    /**
     * 添加事件监听器
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    on(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event].push(callback);
        }
    }
    
    /**
     * 移除事件监听器
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    off(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        }
    }
    
    /**
     * 触发事件
     * @param {string} event - 事件名称
     * @param {*} data - 事件数据
     */
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    /**
     * 获取最近的操作
     * @param {number} count - 数量
     * @returns {Array} 操作列表
     */
    getRecentActions(count = 10) {
        return this.undoStack.slice(-count);
    }
    
    /**
     * 根据类型获取操作
     * @param {string} type - 操作类型
     * @returns {Array} 操作列表
     */
    getActionsByType(type) {
        return this.undoStack.filter(action => action.type === type);
    }
    
    /**
     * 根据图片 ID 获取操作
     * @param {string} imageId - 图片 ID
     * @returns {Array} 操作列表
     */
    getActionsByImageId(imageId) {
        return this.undoStack.filter(action => action.data.imageId === imageId);
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HistoryManager, ACTION_TYPES };
}

/**
 * HistoryManager 单元测试
 * 测试边界条件和错误处理
 */

import { describe, test, expect, beforeEach } from '@jest/globals';

const ACTION_TYPES = {
    DELETE_IMAGE: 'delete_image',
    RENAME_IMAGE: 'rename_image',
    UPDATE_DESCRIPTION: 'update_description',
    UPDATE_TAGS: 'update_tags'
};

class HistoryManager {
    constructor(maxHistorySize = 50) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = maxHistorySize;
    }
    
    recordAction(action) {
        if (!action || !action.type) {
            console.error('Invalid action:', action);
            return;
        }
        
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
        
        this.undoStack.push(record);
        
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }
        
        this.redoStack = [];
    }
    
    undo() {
        if (this.undoStack.length === 0) {
            return null;
        }
        
        const action = this.undoStack.pop();
        this.redoStack.push(action);
        
        return action;
    }
    
    redo() {
        if (this.redoStack.length === 0) {
            return null;
        }
        
        const action = this.redoStack.pop();
        this.undoStack.push(action);
        
        return action;
    }
    
    clear() {
        this.undoStack = [];
        this.redoStack = [];
    }
    
    getState() {
        return {
            canUndo: this.undoStack.length > 0,
            canRedo: this.redoStack.length > 0,
            undoCount: this.undoStack.length,
            redoCount: this.redoStack.length
        };
    }
    
    generateId() {
        return `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

describe('HistoryManager 单元测试 - 边界条件', () => {
    let history;
    
    beforeEach(() => {
        history = new HistoryManager(50);
    });
    
    describe('空栈操作', () => {
        test('空栈撤销应该返回 null', () => {
            const result = history.undo();
            expect(result).toBeNull();
        });
        
        test('空栈重做应该返回 null', () => {
            const result = history.redo();
            expect(result).toBeNull();
        });
        
        test('空栈状态应该正确', () => {
            const state = history.getState();
            expect(state.canUndo).toBe(false);
            expect(state.canRedo).toBe(false);
            expect(state.undoCount).toBe(0);
            expect(state.redoCount).toBe(0);
        });
    });
    
    describe('栈大小限制', () => {
        test('超过最大大小时应该删除最早的记录', () => {
            const maxSize = 5;
            const history = new HistoryManager(maxSize);
            
            // 添加 10 个操作
            for (let i = 0; i < 10; i++) {
                history.recordAction({
                    type: ACTION_TYPES.DELETE_IMAGE,
                    data: { imageId: `image_${i}` }
                });
            }
            
            expect(history.undoStack.length).toBe(maxSize);
            
            // 验证最早的记录被删除
            const firstAction = history.undoStack[0];
            expect(firstAction.data.imageId).toBe('image_5');
        });
        
        test('最大大小为 1 时应该只保留最新的记录', () => {
            const history = new HistoryManager(1);
            
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_1' }
            });
            
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_2' }
            });
            
            expect(history.undoStack.length).toBe(1);
            expect(history.undoStack[0].data.imageId).toBe('image_2');
        });
    });
    
    describe('无效操作处理', () => {
        test('记录 null 操作应该不抛出错误', () => {
            expect(() => history.recordAction(null)).not.toThrow();
            expect(history.undoStack.length).toBe(0);
        });
        
        test('记录 undefined 操作应该不抛出错误', () => {
            expect(() => history.recordAction(undefined)).not.toThrow();
            expect(history.undoStack.length).toBe(0);
        });
        
        test('记录没有 type 的操作应该不抛出错误', () => {
            expect(() => history.recordAction({ data: {} })).not.toThrow();
            expect(history.undoStack.length).toBe(0);
        });
        
        test('记录没有 data 的操作应该正常工作', () => {
            history.recordAction({ type: ACTION_TYPES.DELETE_IMAGE });
            expect(history.undoStack.length).toBe(1);
            expect(history.undoStack[0].data.imageId).toBeNull();
        });
    });
    
    describe('撤销重做边界', () => {
        test('连续撤销直到空栈', () => {
            // 添加 3 个操作
            for (let i = 0; i < 3; i++) {
                history.recordAction({
                    type: ACTION_TYPES.DELETE_IMAGE,
                    data: { imageId: `image_${i}` }
                });
            }
            
            // 撤销所有操作
            let result;
            result = history.undo();
            expect(result).not.toBeNull();
            
            result = history.undo();
            expect(result).not.toBeNull();
            
            result = history.undo();
            expect(result).not.toBeNull();
            
            // 再次撤销应该返回 null
            result = history.undo();
            expect(result).toBeNull();
        });
        
        test('连续重做直到空栈', () => {
            // 添加并撤销 3 个操作
            for (let i = 0; i < 3; i++) {
                history.recordAction({
                    type: ACTION_TYPES.DELETE_IMAGE,
                    data: { imageId: `image_${i}` }
                });
            }
            
            history.undo();
            history.undo();
            history.undo();
            
            // 重做所有操作
            let result;
            result = history.redo();
            expect(result).not.toBeNull();
            
            result = history.redo();
            expect(result).not.toBeNull();
            
            result = history.redo();
            expect(result).not.toBeNull();
            
            // 再次重做应该返回 null
            result = history.redo();
            expect(result).toBeNull();
        });
    });
    
    describe('清空操作', () => {
        test('清空后两个栈都应该为空', () => {
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_1' }
            });
            
            history.undo();
            
            history.clear();
            
            expect(history.undoStack.length).toBe(0);
            expect(history.redoStack.length).toBe(0);
        });
        
        test('清空后状态应该正确', () => {
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_1' }
            });
            
            history.clear();
            
            const state = history.getState();
            expect(state.canUndo).toBe(false);
            expect(state.canRedo).toBe(false);
        });
    });
});

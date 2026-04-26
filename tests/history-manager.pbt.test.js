/**
 * HistoryManager 属性基础测试
 * 使用 fast-check 进行属性测试
 */

import { describe, test, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';

// 操作类型常量
const ACTION_TYPES = {
    DELETE_IMAGE: 'delete_image',
    RENAME_IMAGE: 'rename_image',
    UPDATE_DESCRIPTION: 'update_description',
    UPDATE_TAGS: 'update_tags'
};

// 模拟 HistoryManager 类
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

describe('HistoryManager 属性基础测试', () => {
    /**
     * 属性 5：历史栈操作完整性
     * **验证需求：4.1, 4.2, 4.3**
     * 
     * 对于任何用户操作序列，历史管理器应该正确记录操作类型、数据和时间戳，
     * 并维护栈大小限制
     */
    test('属性 5：历史栈操作完整性', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        type: fc.constantFrom(...Object.values(ACTION_TYPES)),
                        imageId: fc.string(),
                        oldValue: fc.anything(),
                        newValue: fc.anything()
                    }),
                    { minLength: 1, maxLength: 60 }
                ),
                (actions) => {
                    const history = new HistoryManager(50);
                    
                    actions.forEach(action => {
                        history.recordAction({
                            type: action.type,
                            data: {
                                imageId: action.imageId,
                                oldValue: action.oldValue,
                                newValue: action.newValue
                            }
                        });
                    });
                    
                    // 验证栈大小限制
                    expect(history.undoStack.length).toBeLessThanOrEqual(50);
                    
                    // 验证最新的操作在栈顶
                    if (actions.length > 0) {
                        const expectedCount = Math.min(actions.length, 50);
                        expect(history.undoStack.length).toBe(expectedCount);
                        
                        const lastAction = actions[actions.length - 1];
                        const stackTop = history.undoStack[history.undoStack.length - 1];
                        expect(stackTop.type).toBe(lastAction.type);
                        // imageId 可能为空字符串或 null，都是有效的
                        expect(stackTop.data.imageId).toBe(lastAction.imageId || null);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
    
    /**
     * 属性 6：撤销重做状态一致性
     * **验证需求：5.1, 5.2, 5.3, 5.4, 5.5, 5.6**
     * 
     * 对于任何操作历史状态，撤销和重做操作应该保持数据一致性，
     * 撤销后重做应该恢复到原状态
     */
    test('属性 6：撤销重做状态一致性', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        type: fc.constantFrom(...Object.values(ACTION_TYPES)),
                        imageId: fc.string(),
                        oldValue: fc.string(),
                        newValue: fc.string()
                    }),
                    { minLength: 1, maxLength: 10 }
                ),
                (actions) => {
                    const history = new HistoryManager(50);
                    
                    // 记录所有操作
                    actions.forEach(action => {
                        history.recordAction({
                            type: action.type,
                            data: {
                                imageId: action.imageId,
                                oldValue: action.oldValue,
                                newValue: action.newValue
                            }
                        });
                    });
                    
                    const initialUndoCount = history.undoStack.length;
                    
                    // 撤销所有操作
                    const undoneActions = [];
                    while (history.undoStack.length > 0) {
                        const action = history.undo();
                        undoneActions.push(action);
                    }
                    
                    expect(history.undoStack.length).toBe(0);
                    expect(history.redoStack.length).toBe(initialUndoCount);
                    
                    // 重做所有操作
                    while (history.redoStack.length > 0) {
                        history.redo();
                    }
                    
                    // 验证恢复到原状态
                    expect(history.undoStack.length).toBe(initialUndoCount);
                    expect(history.redoStack.length).toBe(0);
                }
            ),
            { numRuns: 100 }
        );
    });
    
    /**
     * 属性 7：重做栈清理逻辑
     * **验证需求：4.4**
     * 
     * 对于任何历史状态，执行新操作后应该清空重做栈
     */
    test('属性 7：重做栈清理逻辑', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        type: fc.constantFrom(...Object.values(ACTION_TYPES)),
                        imageId: fc.string(),
                        oldValue: fc.string(),
                        newValue: fc.string()
                    }),
                    { minLength: 2, maxLength: 10 }
                ),
                (actions) => {
                    const history = new HistoryManager(50);
                    
                    // 记录前 n-1 个操作
                    for (let i = 0; i < actions.length - 1; i++) {
                        history.recordAction({
                            type: actions[i].type,
                            data: {
                                imageId: actions[i].imageId,
                                oldValue: actions[i].oldValue,
                                newValue: actions[i].newValue
                            }
                        });
                    }
                    
                    // 撤销一些操作
                    const undoCount = Math.min(3, history.undoStack.length);
                    for (let i = 0; i < undoCount; i++) {
                        history.undo();
                    }
                    
                    // 验证重做栈不为空
                    expect(history.redoStack.length).toBeGreaterThan(0);
                    
                    // 执行新操作
                    const lastAction = actions[actions.length - 1];
                    history.recordAction({
                        type: lastAction.type,
                        data: {
                            imageId: lastAction.imageId,
                            oldValue: lastAction.oldValue,
                            newValue: lastAction.newValue
                        }
                    });
                    
                    // 验证重做栈已清空
                    expect(history.redoStack.length).toBe(0);
                }
            ),
            { numRuns: 100 }
        );
    });
    
    /**
     * 属性 8：空栈操作安全性
     * **验证需求：5.7, 5.8**
     * 
     * 对于空的历史栈，撤销和重做操作应该返回 null 而不是抛出错误
     */
    test('属性 8：空栈操作安全性', () => {
        fc.assert(
            fc.property(
                fc.integer({ min: 0, max: 10 }),
                (undoCount) => {
                    const history = new HistoryManager(50);
                    
                    // 尝试撤销空栈
                    const undoResult = history.undo();
                    expect(undoResult).toBeNull();
                    
                    // 尝试重做空栈
                    const redoResult = history.redo();
                    expect(redoResult).toBeNull();
                    
                    // 验证状态
                    const state = history.getState();
                    expect(state.canUndo).toBe(false);
                    expect(state.canRedo).toBe(false);
                }
            ),
            { numRuns: 50 }
        );
    });
});

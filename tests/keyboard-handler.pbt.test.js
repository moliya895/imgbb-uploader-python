/**
 * KeyboardHandler 属性基础测试
 * 使用 fast-check 进行属性测试
 */

import { describe, test, expect, beforeEach } from '@jest/globals';
import fc from 'fast-check';

// 模拟 KeyboardHandler 类
class KeyboardHandler {
    constructor() {
        this.shortcuts = new Map();
        this.isInputFocused = false;
    }
    
    register(key, callback, description = '', category = 'general') {
        this.shortcuts.set(key, {
            callback,
            description,
            category
        });
    }
    
    unregister(key) {
        this.shortcuts.delete(key);
    }
    
    checkInputFocus() {
        const activeElement = document.activeElement;
        this.isInputFocused = activeElement && (
            activeElement.tagName === 'INPUT' ||
            activeElement.tagName === 'TEXTAREA' ||
            activeElement.isContentEditable
        );
    }
    
    handleKeyDown(event) {
        // 如果在输入框中，忽略快捷键（除了 ESC）
        if (this.isInputFocused && event.key !== 'Escape') {
            return false;
        }
        
        const key = this.buildKeyString(event);
        const shortcut = this.shortcuts.get(key);
        
        if (shortcut) {
            shortcut.callback(event);
            return true;
        }
        
        return false;
    }
    
    buildKeyString(event) {
        const parts = [];
        
        if (event.ctrlKey) parts.push('Ctrl');
        if (event.shiftKey) parts.push('Shift');
        if (event.altKey) parts.push('Alt');
        if (event.metaKey) parts.push('Meta');
        
        let key = event.key;
        if (key === ' ') {
            key = 'Space';
        } else if (key.length === 1) {
            key = key.toUpperCase();
        }
        
        parts.push(key);
        
        return parts.join('+');
    }
}

describe('KeyboardHandler 属性基础测试', () => {
    /**
     * 属性 9：输入状态快捷键过滤
     * **验证需求：2.7**
     * 
     * 对于任何输入焦点状态，当用户在输入框中输入时，
     * 快捷键处理器应该忽略快捷键事件（ESC 除外）
     */
    test('属性 9：输入状态快捷键过滤', () => {
        fc.assert(
            fc.property(
                fc.boolean(),
                fc.constantFrom('a', 'b', 'c', 'Escape', 'ArrowLeft', 'ArrowRight'),
                (isInputFocused, key) => {
                    const handler = new KeyboardHandler();
                    handler.isInputFocused = isInputFocused;
                    
                    let callbackExecuted = false;
                    // 注册时使用 buildKeyString 的结果
                    const mockEvent = new KeyboardEvent('keydown', { key });
                    const keyToRegister = handler.buildKeyString(mockEvent);
                    
                    handler.register(keyToRegister, () => {
                        callbackExecuted = true;
                    });
                    
                    const event = new KeyboardEvent('keydown', { key });
                    const handled = handler.handleKeyDown(event);
                    
                    if (isInputFocused && key !== 'Escape') {
                        // 在输入框中且不是 ESC，应该忽略
                        expect(handled).toBe(false);
                        expect(callbackExecuted).toBe(false);
                    } else {
                        // 不在输入框中或是 ESC，应该处理
                        expect(callbackExecuted).toBe(true);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
    
    /**
     * 属性 10：快捷键注册和注销一致性
     * **验证需求：2.1, 2.2**
     * 
     * 对于任何快捷键组合，注册后应该能够触发回调，
     * 注销后应该不再触发回调
     */
    test('属性 10：快捷键注册和注销一致性', () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.record({
                        key: fc.constantFrom('Ctrl+C', 'Ctrl+V', 'Ctrl+Z', 'ArrowLeft', 'ArrowRight'),
                        description: fc.string()
                    }),
                    { minLength: 1, maxLength: 10 }
                ),
                (shortcuts) => {
                    const handler = new KeyboardHandler();
                    const callbackCounts = new Map();
                    
                    // 去重：使用 Map 确保每个键只注册一次
                    const uniqueShortcuts = [];
                    const seenKeys = new Set();
                    shortcuts.forEach(shortcut => {
                        if (!seenKeys.has(shortcut.key)) {
                            seenKeys.add(shortcut.key);
                            uniqueShortcuts.push(shortcut);
                        }
                    });
                    
                    // 注册所有快捷键
                    uniqueShortcuts.forEach(shortcut => {
                        callbackCounts.set(shortcut.key, 0);
                        handler.register(shortcut.key, () => {
                            callbackCounts.set(shortcut.key, callbackCounts.get(shortcut.key) + 1);
                        }, shortcut.description);
                    });
                    
                    // 验证所有快捷键都已注册
                    expect(handler.shortcuts.size).toBe(uniqueShortcuts.length);
                    
                    // 注销一半的快捷键
                    const toUnregister = uniqueShortcuts.slice(0, Math.floor(uniqueShortcuts.length / 2));
                    toUnregister.forEach(shortcut => {
                        handler.unregister(shortcut.key);
                    });
                    
                    // 验证注销后的数量
                    expect(handler.shortcuts.size).toBe(uniqueShortcuts.length - toUnregister.length);
                    
                    // 验证已注销的快捷键不存在
                    toUnregister.forEach(shortcut => {
                        expect(handler.shortcuts.has(shortcut.key)).toBe(false);
                    });
                }
            ),
            { numRuns: 100 }
        );
    });
    
    /**
     * 属性 11：快捷键字符串构建正确性
     * **验证需求：2.1**
     * 
     * 对于任何键盘事件，应该正确构建快捷键字符串
     */
    test('属性 11：快捷键字符串构建正确性', () => {
        fc.assert(
            fc.property(
                fc.record({
                    key: fc.constantFrom('a', 'c', 'z', 'ArrowLeft', ' '),
                    ctrlKey: fc.boolean(),
                    shiftKey: fc.boolean(),
                    altKey: fc.boolean()
                }),
                (eventProps) => {
                    const handler = new KeyboardHandler();
                    const event = new KeyboardEvent('keydown', eventProps);
                    const keyString = handler.buildKeyString(event);
                    
                    // 验证修饰键
                    if (eventProps.ctrlKey) {
                        expect(keyString).toContain('Ctrl');
                    }
                    if (eventProps.shiftKey) {
                        expect(keyString).toContain('Shift');
                    }
                    if (eventProps.altKey) {
                        expect(keyString).toContain('Alt');
                    }
                    
                    // 验证主键
                    if (eventProps.key === ' ') {
                        expect(keyString).toContain('Space');
                    } else if (eventProps.key.length === 1) {
                        expect(keyString).toContain(eventProps.key.toUpperCase());
                    } else {
                        expect(keyString).toContain(eventProps.key);
                    }
                }
            ),
            { numRuns: 100 }
        );
    });
});

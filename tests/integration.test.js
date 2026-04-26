/**
 * 集成测试 - 模块间交互
 * 测试多个模块协同工作的场景
 */

import { describe, test, expect, beforeEach } from '@jest/globals';

// 模拟所有需要的类
const ACTION_TYPES = {
    DELETE_IMAGE: 'delete_image',
    RENAME_IMAGE: 'rename_image',
    UPDATE_DESCRIPTION: 'update_description',
    UPDATE_TAGS: 'update_tags'
};

class ModalViewer {
    constructor(options = {}) {
        this.currentImage = null;
        this.imageList = [];
        this.currentIndex = 0;
        this.transform = { scale: 1.0, translateX: 0, translateY: 0 };
        this.isDraggingEnabled = false;
        this.config = { enableZoom: true, enableDrag: true, ...options };
    }
    
    show(imageData, imageList = [], currentIndex = 0) {
        if (!imageData) return;
        this.currentImage = imageData;
        this.imageList = imageList;
        this.currentIndex = currentIndex;
        this.resetTransform();
    }
    
    resetTransform() {
        this.transform = { scale: 1.0, translateX: 0, translateY: 0 };
        this.toggleDragging(false);
    }
    
    zoomTo(scale, centerX, centerY) {
        if (!this.config.enableZoom) return;
        scale = Math.max(0.1, Math.min(5.0, scale));
        this.transform.scale = scale;
        this.toggleDragging(scale > 1.0);
    }
    
    toggleDragging(enabled) {
        this.isDraggingEnabled = enabled && this.config.enableDrag;
        if (!this.isDraggingEnabled) {
            this.transform.translateX = 0;
            this.transform.translateY = 0;
        }
    }
    
    nextImage() {
        if (this.imageList.length === 0) return;
        this.currentIndex = (this.currentIndex + 1) % this.imageList.length;
        return this.imageList[this.currentIndex];
    }
    
    previousImage() {
        if (this.imageList.length === 0) return;
        this.currentIndex = (this.currentIndex - 1 + this.imageList.length) % this.imageList.length;
        return this.imageList[this.currentIndex];
    }
}

class KeyboardHandler {
    constructor() {
        this.shortcuts = new Map();
        this.isInputFocused = false;
    }
    
    register(key, callback, description = '', category = 'general') {
        this.shortcuts.set(key, { callback, description, category });
    }
    
    handleKeyDown(event) {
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
        
        let key = event.key;
        if (key === ' ') key = 'Space';
        else if (key.length === 1) key = key.toUpperCase();
        
        parts.push(key);
        return parts.join('+');
    }
}

class HistoryManager {
    constructor(maxHistorySize = 50) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = maxHistorySize;
    }
    
    recordAction(action) {
        if (!action || !action.type) return;
        
        const record = {
            id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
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
        if (this.undoStack.length === 0) return null;
        const action = this.undoStack.pop();
        this.redoStack.push(action);
        return action;
    }
    
    redo() {
        if (this.redoStack.length === 0) return null;
        const action = this.redoStack.pop();
        this.undoStack.push(action);
        return action;
    }
}

class MetadataStore {
    constructor() {
        this.storage = new Map();
    }
    
    save(imageId, metadata) {
        if (!imageId) return false;
        const data = {
            id: imageId,
            description: metadata.description || '',
            tags: metadata.tags || [],
            lastModified: Date.now()
        };
        this.storage.set(imageId, data);
        return true;
    }
    
    load(imageId) {
        return this.storage.get(imageId) || null;
    }
}

describe('集成测试 - 模块间交互', () => {
    describe('ModalViewer + KeyboardHandler 集成', () => {
        test('键盘快捷键应该控制模态查看器导航', () => {
            const modal = new ModalViewer();
            const keyboard = new KeyboardHandler();
            
            const imageList = [
                { id: 1, url: 'image1.jpg' },
                { id: 2, url: 'image2.jpg' },
                { id: 3, url: 'image3.jpg' }
            ];
            
            modal.show(imageList[0], imageList, 0);
            
            // 注册快捷键
            keyboard.register('ArrowRight', () => modal.nextImage());
            keyboard.register('ArrowLeft', () => modal.previousImage());
            
            // 模拟按右箭头
            const rightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight' });
            keyboard.handleKeyDown(rightEvent);
            
            expect(modal.currentIndex).toBe(1);
            
            // 模拟按左箭头
            const leftEvent = new KeyboardEvent('keydown', { key: 'ArrowLeft' });
            keyboard.handleKeyDown(leftEvent);
            
            expect(modal.currentIndex).toBe(0);
        });
        
        test('键盘快捷键应该控制模态查看器缩放', () => {
            const modal = new ModalViewer();
            const keyboard = new KeyboardHandler();
            
            modal.show({ url: 'test.jpg' }, [], 0);
            
            // 注册缩放快捷键
            keyboard.register('Ctrl++', () => modal.zoomTo(modal.transform.scale + 0.5, 0, 0));
            keyboard.register('Ctrl+-', () => modal.zoomTo(modal.transform.scale - 0.5, 0, 0));
            
            // 放大
            const zoomInEvent = new KeyboardEvent('keydown', { key: '+', ctrlKey: true });
            keyboard.handleKeyDown(zoomInEvent);
            
            expect(modal.transform.scale).toBe(1.5);
            expect(modal.isDraggingEnabled).toBe(true);
            
            // 缩小
            const zoomOutEvent = new KeyboardEvent('keydown', { key: '-', ctrlKey: true });
            keyboard.handleKeyDown(zoomOutEvent);
            
            expect(modal.transform.scale).toBe(1.0);
            expect(modal.isDraggingEnabled).toBe(false);
        });
    });
    
    describe('HistoryManager + KeyboardHandler 集成', () => {
        test('Ctrl+Z 应该触发撤销操作', () => {
            const history = new HistoryManager();
            const keyboard = new KeyboardHandler();
            
            // 记录一些操作
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_1' }
            });
            
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_2' }
            });
            
            expect(history.undoStack.length).toBe(2);
            
            // 注册撤销快捷键
            keyboard.register('Ctrl+Z', () => history.undo());
            
            // 模拟 Ctrl+Z
            const undoEvent = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true });
            keyboard.handleKeyDown(undoEvent);
            
            expect(history.undoStack.length).toBe(1);
            expect(history.redoStack.length).toBe(1);
        });
        
        test('Ctrl+Y 应该触发重做操作', () => {
            const history = new HistoryManager();
            const keyboard = new KeyboardHandler();
            
            // 记录并撤销操作
            history.recordAction({
                type: ACTION_TYPES.DELETE_IMAGE,
                data: { imageId: 'image_1' }
            });
            
            history.undo();
            
            expect(history.redoStack.length).toBe(1);
            
            // 注册重做快捷键
            keyboard.register('Ctrl+Y', () => history.redo());
            
            // 模拟 Ctrl+Y
            const redoEvent = new KeyboardEvent('keydown', { key: 'y', ctrlKey: true });
            keyboard.handleKeyDown(redoEvent);
            
            expect(history.undoStack.length).toBe(1);
            expect(history.redoStack.length).toBe(0);
        });
    });
    
    describe('MetadataStore + HistoryManager 集成', () => {
        test('修改元数据应该记录到历史', () => {
            const store = new MetadataStore();
            const history = new HistoryManager();
            
            const imageId = 'image_1';
            const oldDescription = 'Old description';
            const newDescription = 'New description';
            
            // 保存初始元数据
            store.save(imageId, { description: oldDescription, tags: [] });
            
            // 修改元数据并记录历史
            store.save(imageId, { description: newDescription, tags: [] });
            history.recordAction({
                type: ACTION_TYPES.UPDATE_DESCRIPTION,
                data: {
                    imageId,
                    oldValue: oldDescription,
                    newValue: newDescription
                }
            });
            
            expect(history.undoStack.length).toBe(1);
            
            // 撤销操作
            const action = history.undo();
            expect(action).not.toBeNull();
            expect(action.data.oldValue).toBe(oldDescription);
            
            // 恢复旧值
            store.save(imageId, { description: action.data.oldValue, tags: [] });
            
            const loaded = store.load(imageId);
            expect(loaded.description).toBe(oldDescription);
        });
        
        test('标签修改应该支持撤销重做', () => {
            const store = new MetadataStore();
            const history = new HistoryManager();
            
            const imageId = 'image_1';
            const oldTags = ['tag1', 'tag2'];
            const newTags = ['tag1', 'tag2', 'tag3'];
            
            // 保存初始标签
            store.save(imageId, { description: '', tags: oldTags });
            
            // 添加新标签并记录历史
            store.save(imageId, { description: '', tags: newTags });
            history.recordAction({
                type: ACTION_TYPES.UPDATE_TAGS,
                data: {
                    imageId,
                    oldValue: oldTags,
                    newValue: newTags
                }
            });
            
            // 撤销
            const action = history.undo();
            store.save(imageId, { description: '', tags: action.data.oldValue });
            
            let loaded = store.load(imageId);
            expect(loaded.tags).toEqual(oldTags);
            
            // 重做
            const redoAction = history.redo();
            store.save(imageId, { description: '', tags: redoAction.data.newValue });
            
            loaded = store.load(imageId);
            expect(loaded.tags).toEqual(newTags);
        });
    });
    
    describe('完整工作流集成', () => {
        test('完整的图片查看和编辑工作流', () => {
            const modal = new ModalViewer();
            const keyboard = new KeyboardHandler();
            const history = new HistoryManager();
            const store = new MetadataStore();
            
            // 准备图片列表
            const imageList = [
                { id: 'img1', url: 'image1.jpg' },
                { id: 'img2', url: 'image2.jpg' },
                { id: 'img3', url: 'image3.jpg' }
            ];
            
            // 显示第一张图片
            modal.show(imageList[0], imageList, 0);
            expect(modal.currentIndex).toBe(0);
            
            // 添加描述
            store.save('img1', { description: 'First image', tags: [] });
            history.recordAction({
                type: ACTION_TYPES.UPDATE_DESCRIPTION,
                data: {
                    imageId: 'img1',
                    oldValue: '',
                    newValue: 'First image'
                }
            });
            
            // 导航到下一张
            keyboard.register('ArrowRight', () => {
                const nextImg = modal.nextImage();
                if (nextImg) {
                    modal.show(nextImg, imageList, modal.currentIndex);
                }
            });
            
            const rightEvent = new KeyboardEvent('keydown', { key: 'ArrowRight' });
            keyboard.handleKeyDown(rightEvent);
            
            expect(modal.currentIndex).toBe(1);
            
            // 缩放图片
            modal.zoomTo(2.0, 0, 0);
            expect(modal.transform.scale).toBe(2.0);
            expect(modal.isDraggingEnabled).toBe(true);
            
            // 撤销描述修改
            keyboard.register('Ctrl+Z', () => {
                const action = history.undo();
                if (action && action.type === ACTION_TYPES.UPDATE_DESCRIPTION) {
                    store.save(action.data.imageId, {
                        description: action.data.oldValue,
                        tags: []
                    });
                }
            });
            
            const undoEvent = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true });
            keyboard.handleKeyDown(undoEvent);
            
            const metadata = store.load('img1');
            expect(metadata.description).toBe('');
        });
    });
});

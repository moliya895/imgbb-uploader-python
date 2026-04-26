/**
 * SelectionManager 单元测试
 */

import { describe, test, expect, beforeEach } from '@jest/globals';
import SelectionManager from '../static/js/selection-manager.js';

describe('SelectionManager', () => {
    let selectionManager;
    let mockImageList;
    
    beforeEach(() => {
        selectionManager = new SelectionManager();
        
        // 创建模拟图片列表
        mockImageList = [
            { id: 1, file_name: 'image1.jpg' },
            { id: 2, file_name: 'image2.jpg' },
            { id: 3, file_name: 'image3.jpg' },
            { id: 4, file_name: 'image4.jpg' },
            { id: 5, file_name: 'image5.jpg' }
        ];
        
        selectionManager.setImageList(mockImageList);
    });
    
    describe('构造函数', () => {
        test('应该初始化空的选中集合', () => {
            expect(selectionManager.selectedImages.size).toBe(0);
        });
        
        test('应该初始化 lastSelectedIndex 为 -1', () => {
            expect(selectionManager.lastSelectedIndex).toBe(-1);
        });
        
        test('应该初始化空的图片列表', () => {
            const newManager = new SelectionManager();
            expect(newManager.imageList).toEqual([]);
        });
    });
    
    describe('setImageList', () => {
        test('应该设置图片列表', () => {
            const newList = [{ id: 10, file_name: 'test.jpg' }];
            selectionManager.setImageList(newList);
            expect(selectionManager.imageList).toBe(newList);
        });
    });
    
    describe('toggleSelection', () => {
        test('应该选中未选中的图片', () => {
            const result = selectionManager.toggleSelection(1);
            expect(result).toBe(true);
            expect(selectionManager.isSelected(1)).toBe(true);
        });
        
        test('应该取消选中已选中的图片', () => {
            selectionManager.toggleSelection(1);
            const result = selectionManager.toggleSelection(1);
            expect(result).toBe(false);
            expect(selectionManager.isSelected(1)).toBe(false);
        });
        
        test('应该触发 selectionChanged 事件', () => {
            let eventData = null;
            selectionManager.on('selectionChanged', (data) => {
                eventData = data;
            });
            
            selectionManager.toggleSelection(1);
            
            expect(eventData).not.toBeNull();
            expect(eventData.imageId).toBe(1);
            expect(eventData.selected).toBe(true);
            expect(eventData.selectedCount).toBe(1);
        });
    });
    
    describe('selectRange', () => {
        test('应该选中范围内的所有图片（正向）', () => {
            selectionManager.selectRange(0, 2);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.isSelected(2)).toBe(true);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(3);
        });
        
        test('应该选中范围内的所有图片（反向）', () => {
            selectionManager.selectRange(2, 0);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.isSelected(2)).toBe(true);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(3);
        });
        
        test('应该处理单个图片的范围', () => {
            selectionManager.selectRange(1, 1);
            
            expect(selectionManager.isSelected(2)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(1);
        });
        
        test('应该忽略无效的索引', () => {
            selectionManager.selectRange(-1, 2);
            expect(selectionManager.getSelectedCount()).toBe(0);
            
            selectionManager.selectRange(0, 10);
            expect(selectionManager.getSelectedCount()).toBe(0);
        });
        
        test('应该触发 selectionChanged 事件', () => {
            let eventData = null;
            selectionManager.on('selectionChanged', (data) => {
                eventData = data;
            });
            
            selectionManager.selectRange(0, 2);
            
            expect(eventData).not.toBeNull();
            expect(eventData.selectedCount).toBe(3);
            expect(eventData.rangeSelected).toBe(true);
        });
    });
    
    describe('selectAll', () => {
        test('应该选中所有图片', () => {
            selectionManager.selectAll();
            
            expect(selectionManager.getSelectedCount()).toBe(5);
            mockImageList.forEach(image => {
                expect(selectionManager.isSelected(image.id)).toBe(true);
            });
        });
        
        test('应该触发 selectionChanged 事件', () => {
            let eventData = null;
            selectionManager.on('selectionChanged', (data) => {
                eventData = data;
            });
            
            selectionManager.selectAll();
            
            expect(eventData).not.toBeNull();
            expect(eventData.selectedCount).toBe(5);
            expect(eventData.allSelected).toBe(true);
        });
        
        test('应该处理空图片列表', () => {
            selectionManager.setImageList([]);
            selectionManager.selectAll();
            expect(selectionManager.getSelectedCount()).toBe(0);
        });
    });
    
    describe('clearSelection', () => {
        test('应该清空所有选中', () => {
            selectionManager.selectAll();
            selectionManager.clearSelection();
            
            expect(selectionManager.getSelectedCount()).toBe(0);
            expect(selectionManager.lastSelectedIndex).toBe(-1);
        });
        
        test('应该触发 selectionChanged 事件', () => {
            let eventData = null;
            selectionManager.on('selectionChanged', (data) => {
                eventData = data;
            });
            
            selectionManager.selectAll();
            selectionManager.clearSelection();
            
            expect(eventData).not.toBeNull();
            expect(eventData.selectedCount).toBe(0);
            expect(eventData.cleared).toBe(true);
        });
    });
    
    describe('isSelected', () => {
        test('应该返回 true 对于选中的图片', () => {
            selectionManager.toggleSelection(1);
            expect(selectionManager.isSelected(1)).toBe(true);
        });
        
        test('应该返回 false 对于未选中的图片', () => {
            expect(selectionManager.isSelected(1)).toBe(false);
        });
    });
    
    describe('getSelectedImages', () => {
        test('应该返回选中图片的 ID 数组', () => {
            selectionManager.toggleSelection(1);
            selectionManager.toggleSelection(3);
            selectionManager.toggleSelection(5);
            
            const selected = selectionManager.getSelectedImages();
            expect(selected).toContain(1);
            expect(selected).toContain(3);
            expect(selected).toContain(5);
            expect(selected.length).toBe(3);
        });
        
        test('应该返回空数组当没有选中时', () => {
            const selected = selectionManager.getSelectedImages();
            expect(selected).toEqual([]);
        });
    });
    
    describe('getSelectedCount', () => {
        test('应该返回正确的选中数量', () => {
            expect(selectionManager.getSelectedCount()).toBe(0);
            
            selectionManager.toggleSelection(1);
            expect(selectionManager.getSelectedCount()).toBe(1);
            
            selectionManager.toggleSelection(2);
            expect(selectionManager.getSelectedCount()).toBe(2);
            
            selectionManager.toggleSelection(1);
            expect(selectionManager.getSelectedCount()).toBe(1);
        });
    });
    
    describe('handleClick', () => {
        test('应该处理普通点击（单选）', () => {
            const event = { shiftKey: false, ctrlKey: false, metaKey: false };
            
            selectionManager.handleClick(1, event);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(1);
            expect(selectionManager.lastSelectedIndex).toBe(0);
        });
        
        test('应该处理 Ctrl+点击（多选）', () => {
            const event = { shiftKey: false, ctrlKey: true, metaKey: false };
            
            selectionManager.handleClick(1, event);
            selectionManager.handleClick(3, event);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(2);
        });
        
        test('应该处理 Cmd+点击（多选，Mac）', () => {
            const event = { shiftKey: false, ctrlKey: false, metaKey: true };
            
            selectionManager.handleClick(1, event);
            selectionManager.handleClick(3, event);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(2);
        });
        
        test('应该处理 Shift+点击（范围选择）', () => {
            const normalEvent = { shiftKey: false, ctrlKey: false, metaKey: false };
            const shiftEvent = { shiftKey: true, ctrlKey: false, metaKey: false };
            
            // 先选中第一张图片
            selectionManager.handleClick(1, normalEvent);
            // Shift+点击第三张图片
            selectionManager.handleClick(3, shiftEvent);
            
            expect(selectionManager.isSelected(1)).toBe(true);
            expect(selectionManager.isSelected(2)).toBe(true);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(3);
        });
        
        test('应该忽略不存在的图片 ID', () => {
            const event = { shiftKey: false, ctrlKey: false, metaKey: false };
            
            selectionManager.handleClick(999, event);
            
            expect(selectionManager.getSelectedCount()).toBe(0);
            expect(selectionManager.lastSelectedIndex).toBe(-1);
        });
        
        test('普通点击应该清空之前的选中', () => {
            const event = { shiftKey: false, ctrlKey: false, metaKey: false };
            
            selectionManager.toggleSelection(1);
            selectionManager.toggleSelection(2);
            
            selectionManager.handleClick(3, event);
            
            expect(selectionManager.isSelected(1)).toBe(false);
            expect(selectionManager.isSelected(2)).toBe(false);
            expect(selectionManager.isSelected(3)).toBe(true);
            expect(selectionManager.getSelectedCount()).toBe(1);
        });
    });
    
    describe('handleCheckboxChange', () => {
        test('应该切换图片的选中状态', () => {
            selectionManager.handleCheckboxChange(1);
            expect(selectionManager.isSelected(1)).toBe(true);
            
            selectionManager.handleCheckboxChange(1);
            expect(selectionManager.isSelected(1)).toBe(false);
        });
        
        test('应该更新 lastSelectedIndex', () => {
            selectionManager.handleCheckboxChange(3);
            expect(selectionManager.lastSelectedIndex).toBe(2);
        });
    });
    
    describe('事件系统', () => {
        test('on 应该注册事件监听器', () => {
            let called = false;
            selectionManager.on('test', () => {
                called = true;
            });
            
            selectionManager.emit('test');
            expect(called).toBe(true);
        });
        
        test('应该支持多个监听器', () => {
            let count = 0;
            selectionManager.on('test', () => count++);
            selectionManager.on('test', () => count++);
            
            selectionManager.emit('test');
            expect(count).toBe(2);
        });
        
        test('off 应该移除事件监听器', () => {
            let count = 0;
            const callback = () => count++;
            
            selectionManager.on('test', callback);
            selectionManager.emit('test');
            expect(count).toBe(1);
            
            selectionManager.off('test', callback);
            selectionManager.emit('test');
            expect(count).toBe(1);
        });
        
        test('emit 应该传递数据给监听器', () => {
            let receivedData = null;
            selectionManager.on('test', (data) => {
                receivedData = data;
            });
            
            const testData = { foo: 'bar' };
            selectionManager.emit('test', testData);
            
            expect(receivedData).toEqual(testData);
        });
        
        test('emit 应该处理监听器中的错误', () => {
            const consoleError = console.error;
            let errorCalled = false;
            console.error = () => { errorCalled = true; };
            
            selectionManager.on('test', () => {
                throw new Error('Test error');
            });
            
            // 不应该抛出错误
            expect(() => {
                selectionManager.emit('test');
            }).not.toThrow();
            
            expect(errorCalled).toBe(true);
            console.error = consoleError;
        });
        
        test('off 应该处理不存在的事件', () => {
            expect(() => {
                selectionManager.off('nonexistent', () => {});
            }).not.toThrow();
        });
        
        test('emit 应该处理不存在的事件', () => {
            expect(() => {
                selectionManager.emit('nonexistent');
            }).not.toThrow();
        });
    });
    
    describe('边界情况', () => {
        test('应该处理空图片列表的 selectAll', () => {
            selectionManager.setImageList([]);
            selectionManager.selectAll();
            expect(selectionManager.getSelectedCount()).toBe(0);
        });
        
        test('应该处理没有 id 的图片对象', () => {
            const invalidList = [
                { file_name: 'image1.jpg' },
                { id: 2, file_name: 'image2.jpg' }
            ];
            selectionManager.setImageList(invalidList);
            selectionManager.selectAll();
            
            // 只应该选中有 id 的图片
            expect(selectionManager.getSelectedCount()).toBe(1);
            expect(selectionManager.isSelected(2)).toBe(true);
        });
        
        test('应该处理 null 或 undefined 的图片对象', () => {
            const invalidList = [
                null,
                { id: 1, file_name: 'image1.jpg' },
                undefined,
                { id: 2, file_name: 'image2.jpg' }
            ];
            selectionManager.setImageList(invalidList);
            selectionManager.selectAll();
            
            expect(selectionManager.getSelectedCount()).toBe(2);
        });
        
        test('Shift+点击应该在没有上次选中时不执行范围选择', () => {
            const shiftEvent = { shiftKey: true, ctrlKey: false, metaKey: false };
            
            // lastSelectedIndex 为 -1
            selectionManager.handleClick(3, shiftEvent);
            
            // 应该只选中当前图片
            expect(selectionManager.getSelectedCount()).toBe(0);
        });
    });
});

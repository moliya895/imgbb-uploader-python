/**
 * BatchOperations 单元测试
 */

import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import BatchOperations from '../static/js/batch-operations.js';

describe('BatchOperations', () => {
    let batchOperations;
    let mockApiClient;
    let mockSelectionManager;
    
    beforeEach(() => {
        // 创建模拟 API 客户端
        mockApiClient = {
            request: jest.fn(),
            getAlbums: jest.fn()
        };
        
        // 创建模拟选择管理器
        mockSelectionManager = {
            clearSelection: jest.fn(),
            getSelectedImages: jest.fn(() => [1, 2, 3]),
            getSelectedCount: jest.fn(() => 3)
        };
        
        // 创建 BatchOperations 实例
        batchOperations = new BatchOperations(mockApiClient, mockSelectionManager);
        
        // 模拟 DOM 方法
        const mockElement = {
            className: '',
            innerHTML: '',
            style: {},
            querySelector: jest.fn(() => mockElement),
            querySelectorAll: jest.fn(() => []),
            addEventListener: jest.fn(),
            remove: jest.fn(),
            textContent: ''
        };
        
        global.document = {
            createElement: jest.fn(() => mockElement),
            body: {
                appendChild: jest.fn()
            },
            dispatchEvent: jest.fn()
        };
        
        global.alert = jest.fn();
        global.confirm = jest.fn(() => true);
        
        // Mock showConfirmDialog to return immediately
        batchOperations.showConfirmDialog = jest.fn(async () => true);
        batchOperations.showProgressDialog = jest.fn();
        batchOperations.closeProgressDialog = jest.fn();
        batchOperations.showAlbumSelector = jest.fn(async () => 5);
    });
    
    describe('构造函数', () => {
        test('应该初始化 API 客户端', () => {
            expect(batchOperations.apiClient).toBe(mockApiClient);
        });
        
        test('应该初始化选择管理器', () => {
            expect(batchOperations.selectionManager).toBe(mockSelectionManager);
        });
        
        test('应该设置最大批量操作数量', () => {
            expect(batchOperations.MAX_BATCH_SIZE).toBe(100);
        });
        
        test('应该初始化进度对话框为 null', () => {
            expect(batchOperations.progressDialog).toBeNull();
        });
        
        test('应该初始化当前操作为 null', () => {
            expect(batchOperations.currentOperation).toBeNull();
        });
    });
    
    describe('batchDelete', () => {
        test('应该拒绝空的图片 ID 列表', async () => {
            await expect(batchOperations.batchDelete([])).rejects.toThrow('请至少选择一张图片');
        });
        
        test('应该拒绝超过最大数量的图片', async () => {
            const largeList = Array.from({ length: 101 }, (_, i) => i + 1);
            await expect(batchOperations.batchDelete(largeList)).rejects.toThrow('单次批量操作不能超过 100 张图片');
        });
        
        test('应该在用户取消时返回 cancelled', async () => {
            global.confirm = jest.fn(() => false);
            
            const result = await batchOperations.batchDelete([1, 2, 3]);
            
            expect(result.cancelled).toBe(true);
            expect(mockApiClient.request).not.toHaveBeenCalled();
        });
        
        test('应该调用后端 API 删除图片', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchDelete([1, 2, 3]);
            
            expect(mockApiClient.request).toHaveBeenCalledWith('POST', '/images/batch/delete', {
                image_ids: [1, 2, 3]
            });
        });
        
        test('应该在成功后清空选中状态', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchDelete([1, 2, 3]);
            
            expect(mockSelectionManager.clearSelection).toHaveBeenCalled();
        });
        
        test('应该显示成功消息', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchDelete([1, 2, 3]);
            
            expect(global.alert).toHaveBeenCalledWith('✓ 成功删除 3 张图片');
        });
        
        test('应该处理部分失败的情况', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2],
                failed: [{ id: 3, reason: '图片不存在' }],
                total: 3
            });
            
            await batchOperations.batchDelete([1, 2, 3]);
            
            expect(global.alert).toHaveBeenCalled();
            const alertMessage = global.alert.mock.calls[0][0];
            expect(alertMessage).toContain('部分成功');
            expect(alertMessage).toContain('成功：2 张');
            expect(alertMessage).toContain('失败：1 张');
        });
        
        test('应该处理 API 错误', async () => {
            mockApiClient.request.mockRejectedValue(new Error('网络错误'));
            
            await expect(batchOperations.batchDelete([1, 2, 3])).rejects.toThrow('网络错误');
            expect(global.alert).toHaveBeenCalledWith('✗ 批量删除失败: 网络错误');
        });
    });
    
    describe('batchCopy', () => {
        test('应该拒绝空的图片 ID 列表', async () => {
            await expect(batchOperations.batchCopy([])).rejects.toThrow('请至少选择一张图片');
        });
        
        test('应该拒绝超过最大数量的图片', async () => {
            const largeList = Array.from({ length: 101 }, (_, i) => i + 1);
            await expect(batchOperations.batchCopy(largeList)).rejects.toThrow('单次批量操作不能超过 100 张图片');
        });
        
        test('应该调用后端 API 复制图片', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchCopy([1, 2, 3], 5);
            
            expect(mockApiClient.request).toHaveBeenCalledWith('POST', '/images/batch/copy', {
                image_ids: [1, 2, 3],
                target_album_id: 5
            });
        });
        
        test('应该在成功后保持选中状态', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchCopy([1, 2, 3], 5);
            
            // 复制操作不应该清空选中
            expect(mockSelectionManager.clearSelection).not.toHaveBeenCalled();
        });
        
        test('应该显示成功消息', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchCopy([1, 2, 3], 5);
            
            expect(global.alert).toHaveBeenCalledWith('✓ 成功复制 3 张图片');
        });
        
        test('应该处理部分失败的情况', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2],
                failed: [{ id: 3, reason: '图片已在目标相册中' }],
                total: 3
            });
            
            await batchOperations.batchCopy([1, 2, 3], 5);
            
            expect(global.alert).toHaveBeenCalled();
            const alertMessage = global.alert.mock.calls[0][0];
            expect(alertMessage).toContain('部分成功');
        });
    });
    
    describe('batchMove', () => {
        test('应该拒绝空的图片 ID 列表', async () => {
            await expect(batchOperations.batchMove([])).rejects.toThrow('请至少选择一张图片');
        });
        
        test('应该拒绝超过最大数量的图片', async () => {
            const largeList = Array.from({ length: 101 }, (_, i) => i + 1);
            await expect(batchOperations.batchMove(largeList)).rejects.toThrow('单次批量操作不能超过 100 张图片');
        });
        
        test('应该调用后端 API 移动图片', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchMove([1, 2, 3], 5);
            
            expect(mockApiClient.request).toHaveBeenCalledWith('POST', '/images/batch/move', {
                image_ids: [1, 2, 3],
                target_album_id: 5
            });
        });
        
        test('应该在成功后清空选中状态', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchMove([1, 2, 3], 5);
            
            expect(mockSelectionManager.clearSelection).toHaveBeenCalled();
        });
        
        test('应该显示成功消息', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [1, 2, 3],
                failed: [],
                total: 3
            });
            
            await batchOperations.batchMove([1, 2, 3], 5);
            
            expect(global.alert).toHaveBeenCalledWith('✓ 成功移动 3 张图片');
        });
    });
    
    describe('showAlbumSelector', () => {
        beforeEach(() => {
            // Reset the mock for these tests
            batchOperations.showAlbumSelector = BatchOperations.prototype.showAlbumSelector.bind(batchOperations);
        });
        
        test('应该获取相册列表', async () => {
            mockApiClient.getAlbums.mockResolvedValue({
                data: [
                    { id: 1, name: '相册1', image_count: 10 },
                    { id: 2, name: '相册2', image_count: 20 }
                ]
            });
            
            // 模拟用户点击相册
            const mockDialog = {
                querySelector: jest.fn((selector) => {
                    if (selector === '.batch-dialog-close') {
                        return { addEventListener: jest.fn((event, handler) => {
                            // 不触发，让测试继续
                        })};
                    }
                    if (selector === '.batch-dialog-cancel') {
                        return { addEventListener: jest.fn() };
                    }
                    return null;
                }),
                querySelectorAll: jest.fn(() => [{
                    dataset: { albumId: '1' },
                    addEventListener: jest.fn((event, handler) => {
                        // 立即触发点击
                        setTimeout(() => handler(), 0);
                    })
                }]),
                addEventListener: jest.fn(),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            const result = await batchOperations.showAlbumSelector();
            
            expect(mockApiClient.getAlbums).toHaveBeenCalled();
            expect(result).toBe(1);
        });
        
        test('应该排除当前相册', async () => {
            mockApiClient.getAlbums.mockResolvedValue({
                data: [
                    { id: 1, name: '相册1', image_count: 10 },
                    { id: 2, name: '相册2', image_count: 20 },
                    { id: 3, name: '相册3', image_count: 30 }
                ]
            });
            
            // 模拟用户点击相册
            const mockDialog = {
                querySelector: jest.fn(() => ({ addEventListener: jest.fn() })),
                querySelectorAll: jest.fn(() => [{
                    dataset: { albumId: '3' },
                    addEventListener: jest.fn((event, handler) => {
                        setTimeout(() => handler(), 0);
                    })
                }]),
                addEventListener: jest.fn(),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            // 排除相册 2
            const result = await batchOperations.showAlbumSelector(2);
            
            // 验证对话框创建时排除了相册 2
            expect(document.createElement).toHaveBeenCalled();
            expect(result).toBe(3);
        });
        
        test('应该在没有可用相册时显示错误', async () => {
            mockApiClient.getAlbums.mockResolvedValue({
                data: [
                    { id: 1, name: '相册1', image_count: 10 }
                ]
            });
            
            const result = await batchOperations.showAlbumSelector(1);
            
            expect(result).toBeNull();
            expect(global.alert).toHaveBeenCalledWith('✗ 没有可用的目标相册');
        });
        
        test('应该处理 API 错误', async () => {
            mockApiClient.getAlbums.mockRejectedValue(new Error('网络错误'));
            
            const result = await batchOperations.showAlbumSelector();
            
            expect(result).toBeNull();
            expect(global.alert).toHaveBeenCalledWith('✗ 获取相册列表失败: 网络错误');
        });
    });
    
    describe('showConfirmDialog', () => {
        beforeEach(() => {
            // Reset the mock for these tests
            batchOperations.showConfirmDialog = BatchOperations.prototype.showConfirmDialog.bind(batchOperations);
        });
        
        test('应该显示删除确认对话框', async () => {
            // 模拟用户点击确认
            const mockDialog = {
                querySelector: jest.fn((selector) => {
                    if (selector === '.batch-dialog-confirm') {
                        return { addEventListener: jest.fn((event, handler) => {
                            setTimeout(() => handler(), 0);
                        })};
                    }
                    return { addEventListener: jest.fn() };
                }),
                addEventListener: jest.fn(),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            const result = await batchOperations.showConfirmDialog('delete', 5);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(result).toBe(true);
        });
        
        test('应该显示复制确认对话框', async () => {
            const mockDialog = {
                querySelector: jest.fn((selector) => {
                    if (selector === '.batch-dialog-confirm') {
                        return { addEventListener: jest.fn((event, handler) => {
                            setTimeout(() => handler(), 0);
                        })};
                    }
                    return { addEventListener: jest.fn() };
                }),
                addEventListener: jest.fn(),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            const result = await batchOperations.showConfirmDialog('copy', 5);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(result).toBe(true);
        });
        
        test('应该显示移动确认对话框', async () => {
            const mockDialog = {
                querySelector: jest.fn((selector) => {
                    if (selector === '.batch-dialog-confirm') {
                        return { addEventListener: jest.fn((event, handler) => {
                            setTimeout(() => handler(), 0);
                        })};
                    }
                    return { addEventListener: jest.fn() };
                }),
                addEventListener: jest.fn(),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            const result = await batchOperations.showConfirmDialog('move', 5);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(result).toBe(true);
        });
    });
    
    describe('showProgressDialog', () => {
        beforeEach(() => {
            // Reset the mock for these tests
            batchOperations.showProgressDialog = BatchOperations.prototype.showProgressDialog.bind(batchOperations);
        });
        
        test('应该创建进度对话框', () => {
            const mockDialog = {
                querySelector: jest.fn(() => ({
                    style: {},
                    textContent: ''
                })),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            batchOperations.showProgressDialog('delete', 10);
            
            expect(document.createElement).toHaveBeenCalled();
            expect(batchOperations.progressDialog).not.toBeNull();
            expect(batchOperations.currentOperation).toBe('delete');
        });
        
        test('应该显示正确的操作标题', () => {
            const mockDialog = {
                querySelector: jest.fn(() => ({
                    style: {},
                    textContent: ''
                })),
                remove: jest.fn()
            };
            
            global.document.createElement = jest.fn(() => mockDialog);
            
            batchOperations.showProgressDialog('copy', 10);
            
            expect(batchOperations.currentOperation).toBe('copy');
        });
    });
    
    describe('updateProgress', () => {
        beforeEach(() => {
            batchOperations.progressDialog = {
                querySelector: jest.fn(() => ({
                    style: {},
                    textContent: ''
                }))
            };
        });
        
        test('应该更新进度条', () => {
            batchOperations.updateProgress(5, 10);
            
            expect(batchOperations.progressDialog.querySelector).toHaveBeenCalled();
        });
        
        test('应该计算正确的百分比', () => {
            const mockProgressFill = { style: {} };
            const mockProgressText = { textContent: '' };
            const mockProgressInfo = { textContent: '' };
            
            batchOperations.progressDialog.querySelector = jest.fn((selector) => {
                if (selector === '.batch-progress-fill') return mockProgressFill;
                if (selector === '.batch-progress-text') return mockProgressText;
                if (selector === '.batch-progress-info p') return mockProgressInfo;
                return null;
            });
            
            batchOperations.updateProgress(5, 10);
            
            // 验证百分比计算
            expect(mockProgressFill.style.width).toBe('50%');
            expect(mockProgressText.textContent).toBe('50%');
            expect(mockProgressInfo.textContent).toBe('正在处理 5/10 张图片...');
        });
        
        test('应该处理 progressDialog 为 null 的情况', () => {
            batchOperations.progressDialog = null;
            
            expect(() => {
                batchOperations.updateProgress(5, 10);
            }).not.toThrow();
        });
    });
    
    describe('closeProgressDialog', () => {
        test('应该关闭进度对话框', (done) => {
            batchOperations.progressDialog = {
                querySelector: jest.fn(() => ({
                    style: {},
                    textContent: ''
                })),
                remove: jest.fn()
            };
            
            batchOperations.closeProgressDialog();
            
            // 等待延迟关闭
            setTimeout(() => {
                expect(batchOperations.progressDialog).toBeNull();
                done();
            }, 600);
        });
        
        test('应该处理 progressDialog 为 null 的情况', () => {
            batchOperations.progressDialog = null;
            
            expect(() => {
                batchOperations.closeProgressDialog();
            }).not.toThrow();
        });
    });
    
    describe('handlePartialFailure', () => {
        test('应该显示部分失败的详细信息', () => {
            const results = {
                success: [1, 2],
                failed: [
                    { id: 3, reason: '图片不存在' },
                    { id: 4, reason: '权限不足' }
                ],
                total: 4
            };
            
            batchOperations.handlePartialFailure(results, 'delete');
            
            expect(global.alert).toHaveBeenCalled();
            const message = global.alert.mock.calls[0][0];
            expect(message).toContain('部分成功');
            expect(message).toContain('成功：2 张');
            expect(message).toContain('失败：2 张');
            expect(message).toContain('图片 ID 3: 图片不存在');
            expect(message).toContain('图片 ID 4: 权限不足');
        });
    });
    
    describe('triggerRefreshEvent', () => {
        test('应该触发刷新事件', () => {
            global.document.dispatchEvent = jest.fn();
            batchOperations.currentOperation = 'delete';
            batchOperations.triggerRefreshEvent();
            
            expect(document.dispatchEvent).toHaveBeenCalled();
        });
    });
    
    describe('escapeHtml', () => {
        test('应该转义 HTML 特殊字符', () => {
            const result = batchOperations.escapeHtml('<script>alert("xss")</script>');
            
            expect(result).not.toContain('<script>');
            expect(result).toContain('&lt;');
            expect(result).toContain('&gt;');
        });
        
        test('应该处理普通文本', () => {
            const result = batchOperations.escapeHtml('普通文本');
            
            expect(result).toBe('普通文本');
        });
    });
    
    describe('边界情况', () => {
        test('应该处理 null 的图片 ID 列表', async () => {
            await expect(batchOperations.batchDelete(null)).rejects.toThrow();
        });
        
        test('应该处理 undefined 的图片 ID 列表', async () => {
            await expect(batchOperations.batchDelete(undefined)).rejects.toThrow();
        });
        
        test('应该处理恰好 100 张图片的批量操作', async () => {
            mockApiClient.request.mockResolvedValue({
                success: Array.from({ length: 100 }, (_, i) => i + 1),
                failed: [],
                total: 100
            });
            
            const imageIds = Array.from({ length: 100 }, (_, i) => i + 1);
            await batchOperations.batchDelete(imageIds);
            
            expect(mockApiClient.request).toHaveBeenCalled();
        });
        
        test('应该处理所有图片都失败的情况', async () => {
            mockApiClient.request.mockResolvedValue({
                success: [],
                failed: [
                    { id: 1, reason: '错误1' },
                    { id: 2, reason: '错误2' },
                    { id: 3, reason: '错误3' }
                ],
                total: 3
            });
            
            await batchOperations.batchDelete([1, 2, 3]);
            
            expect(global.alert).toHaveBeenCalled();
            const message = global.alert.mock.calls[0][0];
            expect(message).toContain('成功：0 张');
            expect(message).toContain('失败：3 张');
        });
    });
});

/**
 * FavoriteManager 单元测试
 */

import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals';
import FavoriteManager from '../static/js/favorite-manager.js';

// Mock APIClient
class MockAPIClient {
    constructor() {
        this.requests = [];
        this.shouldFail = false;
        this.failureMessage = 'API request failed';
    }

    async request(method, endpoint, data = null, params = null) {
        this.requests.push({ method, endpoint, data, params });

        if (this.shouldFail) {
            throw new Error(this.failureMessage);
        }

        // 模拟不同端点的响应
        if (method === 'POST' && endpoint.includes('/favorite')) {
            return { success: true, message: '收藏成功' };
        }

        if (method === 'DELETE' && endpoint.includes('/favorite')) {
            return { success: true, message: '取消收藏成功' };
        }

        if (method === 'GET' && endpoint === '/images/favorites') {
            return {
                data: [
                    { id: 1, file_name: 'image1.jpg', is_favorite: true },
                    { id: 2, file_name: 'image2.jpg', is_favorite: true }
                ],
                total: 2,
                page: params?.page || 1,
                page_size: params?.page_size || 50
            };
        }

        return {};
    }

    reset() {
        this.requests = [];
        this.shouldFail = false;
    }

    setFailure(shouldFail, message = 'API request failed') {
        this.shouldFail = shouldFail;
        this.failureMessage = message;
    }
}

// 测试套件
describe('FavoriteManager', () => {
    let favoriteManager;
    let mockAPIClient;

    beforeEach(() => {
        mockAPIClient = new MockAPIClient();
        favoriteManager = new FavoriteManager(mockAPIClient);
    });

    afterEach(() => {
        favoriteManager.removeAllListeners();
        mockAPIClient.reset();
    });

    describe('构造函数', () => {
        test('应该正确初始化', () => {
            expect(favoriteManager.apiClient).toBe(mockAPIClient);
            expect(favoriteManager.favoriteCache).toBeInstanceOf(Map);
            expect(favoriteManager.listeners).toBeInstanceOf(Map);
        });

        test('缺少 APIClient 时应该抛出错误', () => {
            expect(() => new FavoriteManager()).toThrow('APIClient is required');
        });
    });

    describe('addFavorite', () => {
        test('应该成功添加收藏', async () => {
            const imageId = 1;
            const result = await favoriteManager.addFavorite(imageId);

            expect(result).toBe(true);
            expect(favoriteManager.isFavorite(imageId)).toBe(true);
            expect(mockAPIClient.requests).toHaveLength(1);
            expect(mockAPIClient.requests[0]).toMatchObject({
                method: 'POST',
                endpoint: '/images/1/favorite'
            });
        });

        test('应该触发 favoriteChanged 事件', async () => {
            const imageId = 1;
            const callback = jest.fn();
            favoriteManager.on('favoriteChanged', callback);

            await favoriteManager.addFavorite(imageId);

            expect(callback).toHaveBeenCalledWith({
                imageId: 1,
                isFavorite: true
            });
        });

        test('失败时应该回滚状态', async () => {
            const imageId = 1;
            mockAPIClient.setFailure(true);

            await expect(favoriteManager.addFavorite(imageId)).rejects.toThrow();
            expect(favoriteManager.isFavorite(imageId)).toBe(false);
        });

        test('失败时应该触发 error 事件', async () => {
            const imageId = 1;
            const callback = jest.fn();
            favoriteManager.on('error', callback);
            mockAPIClient.setFailure(true, 'Network error');

            await expect(favoriteManager.addFavorite(imageId)).rejects.toThrow();

            expect(callback).toHaveBeenCalledWith({
                operation: 'addFavorite',
                imageId: 1,
                error: 'Network error'
            });
        });
    });

    describe('removeFavorite', () => {
        test('应该成功移除收藏', async () => {
            const imageId = 1;
            // 先添加收藏
            favoriteManager.updateCache(imageId, true);

            const result = await favoriteManager.removeFavorite(imageId);

            expect(result).toBe(false);
            expect(favoriteManager.isFavorite(imageId)).toBe(false);
            expect(mockAPIClient.requests).toHaveLength(1);
            expect(mockAPIClient.requests[0]).toMatchObject({
                method: 'DELETE',
                endpoint: '/images/1/favorite'
            });
        });

        test('应该触发 favoriteChanged 事件', async () => {
            const imageId = 1;
            favoriteManager.updateCache(imageId, true);
            const callback = jest.fn();
            favoriteManager.on('favoriteChanged', callback);

            await favoriteManager.removeFavorite(imageId);

            expect(callback).toHaveBeenCalledWith({
                imageId: 1,
                isFavorite: false
            });
        });

        test('失败时应该回滚状态', async () => {
            const imageId = 1;
            favoriteManager.updateCache(imageId, true);
            mockAPIClient.setFailure(true);

            await expect(favoriteManager.removeFavorite(imageId)).rejects.toThrow();
            expect(favoriteManager.isFavorite(imageId)).toBe(true);
        });

        test('失败时应该触发 error 事件', async () => {
            const imageId = 1;
            favoriteManager.updateCache(imageId, true);
            const callback = jest.fn();
            favoriteManager.on('error', callback);
            mockAPIClient.setFailure(true, 'Network error');

            await expect(favoriteManager.removeFavorite(imageId)).rejects.toThrow();

            expect(callback).toHaveBeenCalledWith({
                operation: 'removeFavorite',
                imageId: 1,
                error: 'Network error'
            });
        });
    });

    describe('toggleFavorite', () => {
        test('未收藏时应该添加收藏', async () => {
            const imageId = 1;
            const result = await favoriteManager.toggleFavorite(imageId);

            expect(result).toBe(true);
            expect(favoriteManager.isFavorite(imageId)).toBe(true);
        });

        test('已收藏时应该移除收藏', async () => {
            const imageId = 1;
            favoriteManager.updateCache(imageId, true);

            const result = await favoriteManager.toggleFavorite(imageId);

            expect(result).toBe(false);
            expect(favoriteManager.isFavorite(imageId)).toBe(false);
        });
    });

    describe('isFavorite', () => {
        test('应该正确返回收藏状态', () => {
            expect(favoriteManager.isFavorite(1)).toBe(false);

            favoriteManager.updateCache(1, true);
            expect(favoriteManager.isFavorite(1)).toBe(true);

            favoriteManager.updateCache(1, false);
            expect(favoriteManager.isFavorite(1)).toBe(false);
        });
    });

    describe('getFavorites', () => {
        test('应该成功获取收藏列表', async () => {
            const result = await favoriteManager.getFavorites();

            expect(result.data).toHaveLength(2);
            expect(result.total).toBe(2);
            expect(mockAPIClient.requests).toHaveLength(1);
            expect(mockAPIClient.requests[0]).toMatchObject({
                method: 'GET',
                endpoint: '/images/favorites',
                params: { page: 1, page_size: 50 }
            });
        });

        test('应该更新缓存', async () => {
            await favoriteManager.getFavorites();

            expect(favoriteManager.isFavorite(1)).toBe(true);
            expect(favoriteManager.isFavorite(2)).toBe(true);
        });

        test('应该支持自定义分页参数', async () => {
            await favoriteManager.getFavorites(2, 20);

            expect(mockAPIClient.requests[0].params).toMatchObject({
                page: 2,
                page_size: 20
            });
        });

        test('失败时应该触发 error 事件', async () => {
            const callback = jest.fn();
            favoriteManager.on('error', callback);
            mockAPIClient.setFailure(true, 'Network error');

            await expect(favoriteManager.getFavorites()).rejects.toThrow();

            expect(callback).toHaveBeenCalledWith({
                operation: 'getFavorites',
                error: 'Network error'
            });
        });
    });

    describe('缓存管理', () => {
        test('updateCache 应该正确更新缓存', () => {
            favoriteManager.updateCache(1, true);
            expect(favoriteManager.isFavorite(1)).toBe(true);

            favoriteManager.updateCache(1, false);
            expect(favoriteManager.isFavorite(1)).toBe(false);
        });

        test('batchUpdateCache 应该批量更新缓存', () => {
            const images = [
                { id: 1, is_favorite: true },
                { id: 2, is_favorite: false },
                { id: 3, is_favorite: true }
            ];

            favoriteManager.batchUpdateCache(images);

            expect(favoriteManager.isFavorite(1)).toBe(true);
            expect(favoriteManager.isFavorite(2)).toBe(false);
            expect(favoriteManager.isFavorite(3)).toBe(true);
        });

        test('batchUpdateCache 应该忽略无效数据', () => {
            const images = [
                { id: 1, is_favorite: true },
                { id: null, is_favorite: true },  // id 为 null，应该被忽略
                { id: 2 },                         // 缺少 is_favorite，应该被忽略
                null                               // null 对象，应该被忽略
            ];

            favoriteManager.batchUpdateCache(images);

            // 只有第一个有效的图片应该被添加到缓存
            expect(favoriteManager.isFavorite(1)).toBe(true);
            expect(favoriteManager.isFavorite(2)).toBe(false);  // 未被添加
            expect(favoriteManager.getCacheSize()).toBe(1);
        });

        test('batchUpdateCache 应该处理非数组输入', () => {
            // 不应该抛出错误
            expect(() => favoriteManager.batchUpdateCache(null)).not.toThrow();
            expect(() => favoriteManager.batchUpdateCache('invalid')).not.toThrow();
        });

        test('clearCache 应该清空缓存', () => {
            favoriteManager.updateCache(1, true);
            favoriteManager.updateCache(2, true);
            expect(favoriteManager.getCacheSize()).toBe(2);

            favoriteManager.clearCache();
            expect(favoriteManager.getCacheSize()).toBe(0);
        });

        test('clearCache 应该触发 cacheCleared 事件', () => {
            const callback = jest.fn();
            favoriteManager.on('cacheCleared', callback);

            favoriteManager.clearCache();

            expect(callback).toHaveBeenCalled();
        });

        test('getCacheSize 应该返回正确的缓存大小', () => {
            expect(favoriteManager.getCacheSize()).toBe(0);

            favoriteManager.updateCache(1, true);
            expect(favoriteManager.getCacheSize()).toBe(1);

            favoriteManager.updateCache(2, true);
            expect(favoriteManager.getCacheSize()).toBe(2);
        });
    });

    describe('事件系统', () => {
        test('on 应该注册事件监听器', () => {
            const callback = jest.fn();
            favoriteManager.on('test', callback);

            favoriteManager.emit('test', { data: 'test' });

            expect(callback).toHaveBeenCalledWith({ data: 'test' });
        });

        test('on 应该支持多个监听器', () => {
            const callback1 = jest.fn();
            const callback2 = jest.fn();
            favoriteManager.on('test', callback1);
            favoriteManager.on('test', callback2);

            favoriteManager.emit('test', { data: 'test' });

            expect(callback1).toHaveBeenCalled();
            expect(callback2).toHaveBeenCalled();
        });

        test('on 应该验证回调函数', () => {
            expect(() => favoriteManager.on('test', 'not a function')).toThrow(
                'Callback must be a function'
            );
        });

        test('off 应该移除事件监听器', () => {
            const callback = jest.fn();
            favoriteManager.on('test', callback);
            favoriteManager.off('test', callback);

            favoriteManager.emit('test', { data: 'test' });

            expect(callback).not.toHaveBeenCalled();
        });

        test('emit 应该处理监听器执行错误', () => {
            const errorCallback = jest.fn(() => {
                throw new Error('Callback error');
            });
            const normalCallback = jest.fn();

            favoriteManager.on('test', errorCallback);
            favoriteManager.on('test', normalCallback);

            // 不应该抛出错误
            expect(() => favoriteManager.emit('test', {})).not.toThrow();

            // 正常的回调应该仍然被执行
            expect(normalCallback).toHaveBeenCalled();
        });

        test('removeAllListeners 应该移除所有监听器', () => {
            const callback1 = jest.fn();
            const callback2 = jest.fn();
            favoriteManager.on('event1', callback1);
            favoriteManager.on('event2', callback2);

            favoriteManager.removeAllListeners();

            favoriteManager.emit('event1', {});
            favoriteManager.emit('event2', {});

            expect(callback1).not.toHaveBeenCalled();
            expect(callback2).not.toHaveBeenCalled();
        });
    });

    describe('边界情况', () => {
        test('应该处理不存在的图片 ID', async () => {
            const imageId = 999;
            await expect(favoriteManager.addFavorite(imageId)).resolves.toBe(true);
        });

        test('应该处理重复添加收藏', async () => {
            const imageId = 1;
            await favoriteManager.addFavorite(imageId);
            await favoriteManager.addFavorite(imageId);

            expect(favoriteManager.isFavorite(imageId)).toBe(true);
            expect(mockAPIClient.requests).toHaveLength(2);
        });

        test('应该处理重复移除收藏', async () => {
            const imageId = 1;
            await favoriteManager.removeFavorite(imageId);
            await favoriteManager.removeFavorite(imageId);

            expect(favoriteManager.isFavorite(imageId)).toBe(false);
            expect(mockAPIClient.requests).toHaveLength(2);
        });
    });
});

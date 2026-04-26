/**
 * FavoriteManager - 收藏管理器
 * 
 * 负责管理图片的收藏状态，包括添加/移除收藏、缓存管理和事件通知
 */

class FavoriteManager {
    /**
     * 构造函数
     * @param {APIClient} apiClient - API 客户端实例
     */
    constructor(apiClient) {
        if (!apiClient) {
            throw new Error('APIClient is required');
        }
        
        this.apiClient = apiClient;
        this.favoriteCache = new Map();  // 收藏状态缓存: imageId -> boolean
        this.listeners = new Map();      // 事件监听器: eventName -> [callbacks]
    }

    /**
     * 切换图片的收藏状态
     * @param {number} imageId - 图片 ID
     * @returns {Promise<boolean>} 切换后的收藏状态
     */
    async toggleFavorite(imageId) {
        const currentState = this.isFavorite(imageId);
        
        if (currentState) {
            return await this.removeFavorite(imageId);
        } else {
            return await this.addFavorite(imageId);
        }
    }

    /**
     * 添加收藏
     * @param {number} imageId - 图片 ID
     * @returns {Promise<boolean>} 是否成功添加收藏
     */
    async addFavorite(imageId) {
        // 保存原始状态用于回滚
        const originalState = this.favoriteCache.get(imageId);
        
        try {
            // 乐观更新：先更新缓存
            this.updateCache(imageId, true);
            
            // 调用 API
            await this.apiClient.request('POST', `/images/${imageId}/favorite`);
            
            // 触发收藏变化事件
            this.emit('favoriteChanged', { imageId, isFavorite: true });
            
            return true;
        } catch (error) {
            console.error('添加收藏失败:', error);
            
            // 回滚状态
            if (originalState === undefined) {
                this.favoriteCache.delete(imageId);
            } else {
                this.updateCache(imageId, originalState);
            }
            
            // 触发错误事件
            this.emit('error', { 
                operation: 'addFavorite', 
                imageId, 
                error: error.message 
            });
            
            throw error;
        }
    }

    /**
     * 移除收藏
     * @param {number} imageId - 图片 ID
     * @returns {Promise<boolean>} 是否成功移除收藏
     */
    async removeFavorite(imageId) {
        // 保存原始状态用于回滚
        const originalState = this.favoriteCache.get(imageId);
        
        try {
            // 乐观更新：先更新缓存
            this.updateCache(imageId, false);
            
            // 调用 API
            await this.apiClient.request('DELETE', `/images/${imageId}/favorite`);
            
            // 触发收藏变化事件
            this.emit('favoriteChanged', { imageId, isFavorite: false });
            
            return false;
        } catch (error) {
            console.error('移除收藏失败:', error);
            
            // 回滚状态
            if (originalState === undefined) {
                this.favoriteCache.delete(imageId);
            } else {
                this.updateCache(imageId, originalState);
            }
            
            // 触发错误事件
            this.emit('error', { 
                operation: 'removeFavorite', 
                imageId, 
                error: error.message 
            });
            
            throw error;
        }
    }

    /**
     * 检查图片是否已收藏（从缓存中检查）
     * @param {number} imageId - 图片 ID
     * @returns {boolean} 是否已收藏
     */
    isFavorite(imageId) {
        return this.favoriteCache.get(imageId) === true;
    }

    /**
     * 获取所有收藏的图片
     * @param {number} page - 页码（默认 1）
     * @param {number} pageSize - 每页数量（默认 50）
     * @returns {Promise<Object>} 收藏图片列表和分页信息
     */
    async getFavorites(page = 1, pageSize = 50) {
        try {
            const result = await this.apiClient.request('GET', '/images/favorites', null, {
                page,
                page_size: pageSize
            });
            
            // 更新缓存
            if (result.data && Array.isArray(result.data)) {
                result.data.forEach(image => {
                    if (image.id) {
                        this.updateCache(image.id, true);
                    }
                });
            }
            
            return result;
        } catch (error) {
            console.error('获取收藏列表失败:', error);
            
            // 触发错误事件
            this.emit('error', { 
                operation: 'getFavorites', 
                error: error.message 
            });
            
            throw error;
        }
    }

    /**
     * 更新缓存
     * @param {number} imageId - 图片 ID
     * @param {boolean} isFavorite - 是否收藏
     */
    updateCache(imageId, isFavorite) {
        if (isFavorite) {
            this.favoriteCache.set(imageId, true);
        } else {
            this.favoriteCache.set(imageId, false);
        }
    }

    /**
     * 批量更新缓存（用于初始化或刷新）
     * @param {Array<Object>} images - 图片列表，每个图片对象包含 id 和 is_favorite 字段
     */
    batchUpdateCache(images) {
        if (!Array.isArray(images)) {
            console.warn('batchUpdateCache: images 必须是数组');
            return;
        }
        
        images.forEach(image => {
            // 检查 image 是否为 null 或 undefined，以及 id 和 is_favorite 是否有效
            if (image && 
                image.id !== undefined && image.id !== null &&
                image.is_favorite !== undefined) {
                this.updateCache(image.id, image.is_favorite);
            }
        });
    }

    /**
     * 清空缓存
     */
    clearCache() {
        this.favoriteCache.clear();
        this.emit('cacheCleared');
    }

    /**
     * 获取缓存大小
     * @returns {number} 缓存中的图片数量
     */
    getCacheSize() {
        return this.favoriteCache.size;
    }

    /**
     * 注册事件监听器
     * @param {string} event - 事件名称（favoriteChanged, error, cacheCleared）
     * @param {Function} callback - 回调函数
     */
    on(event, callback) {
        if (typeof callback !== 'function') {
            throw new Error('Callback must be a function');
        }
        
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
        if (!this.listeners.has(event)) {
            return;
        }
        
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
        if (!this.listeners.has(event)) {
            return;
        }
        
        const callbacks = this.listeners.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`事件处理器执行失败 (${event}):`, error);
            }
        });
    }

    /**
     * 移除所有事件监听器
     */
    removeAllListeners() {
        this.listeners.clear();
    }
}

// 导出（ES6 模块）
export default FavoriteManager;

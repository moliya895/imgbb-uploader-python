/**
 * API 客户端
 * 
 * 封装所有后端 API 调用
 */

class APIClient {
    constructor(baseURL = '/api') {
        this.baseURL = baseURL;
        this.defaultTimeout = 30000; // 默认超时 30 秒
        this.maxRetries = 3; // 最大重试次数
        this.retryDelay = 1000; // 重试延迟（毫秒）
    }

    /**
     * 发送 HTTP 请求
     * @param {string} method - HTTP 方法
     * @param {string} endpoint - API 端点
     * @param {Object} data - 请求数据
     * @param {Object} params - 查询参数
     * @param {Object} options - 额外选项（timeout, retries）
     * @returns {Promise<Object>} 响应数据
     */
    async request(method, endpoint, data = null, params = null, options = {}) {
        const {
            timeout = this.defaultTimeout,
            retries = this.maxRetries,
            retryOn = [408, 429, 500, 502, 503, 504] // 可重试的状态码
        } = options;

        let lastError;
        
        // 重试循环
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                // 如果不是第一次尝试，等待一段时间
                if (attempt > 0) {
                    await this._delay(this.retryDelay * attempt);
                    console.log(`重试请求 (${attempt}/${retries}): ${method} ${endpoint}`);
                }

                const result = await this._executeRequest(method, endpoint, data, params, timeout);
                return result;
                
            } catch (error) {
                lastError = error;
                
                // 检查是否应该重试
                const shouldRetry = this._shouldRetry(error, retryOn, attempt, retries);
                
                if (!shouldRetry) {
                    break;
                }
            }
        }

        // 所有重试都失败了
        console.error('API 请求失败（已重试）:', lastError);
        throw lastError;
    }

    /**
     * 执行单次请求
     * @private
     */
    async _executeRequest(method, endpoint, data, params, timeout) {
        const url = new URL(`${this.baseURL}${endpoint}`, window.location.origin);

        // 添加查询参数
        if (params) {
            Object.keys(params).forEach(key => {
                if (params[key] !== null && params[key] !== undefined) {
                    url.searchParams.append(key, params[key]);
                }
            });
        }

        const fetchOptions = {
            method,
            headers: {}
        };

        // 添加请求体（非 GET 请求）
        if (data && method !== 'GET') {
            if (data instanceof FormData) {
                fetchOptions.body = data;
            } else {
                fetchOptions.headers['Content-Type'] = 'application/json';
                fetchOptions.body = JSON.stringify(data);
            }
        }

        // 创建超时控制器
        const controller = new AbortController();
        fetchOptions.signal = controller.signal;

        const timeoutId = setTimeout(() => {
            controller.abort();
        }, timeout);

        try {
            const response = await fetch(url, fetchOptions);
            clearTimeout(timeoutId);

            const result = await response.json();

            if (!response.ok) {
                const error = new Error(result.error?.message || result.detail || '请求失败');
                error.status = response.status;
                error.response = result;
                throw error;
            }

            return result;
            
        } catch (error) {
            clearTimeout(timeoutId);
            
            // 处理超时错误
            if (error.name === 'AbortError') {
                const timeoutError = new Error('请求超时');
                timeoutError.status = 408;
                timeoutError.isTimeout = true;
                throw timeoutError;
            }
            
            // 处理网络错误
            if (error instanceof TypeError && error.message.includes('fetch')) {
                const networkError = new Error('网络连接失败');
                networkError.isNetworkError = true;
                throw networkError;
            }
            
            throw error;
        }
    }

    /**
     * 判断是否应该重试
     * @private
     */
    _shouldRetry(error, retryOn, attempt, maxRetries) {
        // 已达到最大重试次数
        if (attempt >= maxRetries) {
            return false;
        }

        // 网络错误或超时错误应该重试
        if (error.isNetworkError || error.isTimeout) {
            return true;
        }

        // 检查状态码是否在可重试列表中
        if (error.status && retryOn.includes(error.status)) {
            return true;
        }

        return false;
    }

    /**
     * 延迟函数
     * @private
     */
    _delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ==================== 相册 API ====================

    /**
     * 获取相册列表
     * @param {Object} params - 查询参数
     * @returns {Promise<Object>} 相册列表
     */
    async getAlbums(params = {}) {
        return this.request('GET', '/albums', null, params);
    }

    /**
     * 获取相册详情
     * @param {number} albumId - 相册 ID
     * @returns {Promise<Object>} 相册详情
     */
    async getAlbum(albumId) {
        return this.request('GET', `/albums/${albumId}`);
    }

    /**
     * 创建相册
     * @param {string} name - 相册名称
     * @returns {Promise<Object>} 创建的相册
     */
    async createAlbum(name) {
        return this.request('POST', '/albums', { name });
    }

    /**
     * 删除相册
     * @param {number} albumId - 相册 ID
     * @returns {Promise<Object>} 删除结果
     */
    async deleteAlbum(albumId) {
        return this.request('DELETE', `/albums/${albumId}`);
    }

    // ==================== 图片 API ====================

    /**
     * 获取图片列表
     * @param {Object} params - 查询参数
     * @returns {Promise<Object>} 图片列表
     */
    async getImages(params = {}) {
        return this.request('GET', '/images', null, params);
    }

    /**
     * 删除图片
     * @param {number} imageId - 图片 ID
     * @returns {Promise<Object>} 删除结果
     */
    async deleteImage(imageId) {
        return this.request('DELETE', `/images/${imageId}`);
    }

    // ==================== 上传 API ====================

    /**
     * 上传单张图片
     * @param {File} file - 图片文件
     * @param {string} albumName - 目标相册名称
     * @param {number} expiration - 过期时间（秒）
     * @returns {Promise<Object>} 上传结果
     */
    async uploadImage(file, albumName, expiration = null) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('album_name', albumName);
        if (expiration) {
            formData.append('expiration', expiration);
        }

        return this.request('POST', '/upload', formData);
    }

    /**
     * 批量上传图片
     * @param {File[]} files - 图片文件列表
     * @param {string} albumName - 目标相册名称
     * @returns {Promise<Object>} 批量上传结果
     */
    async uploadImages(files, albumName) {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('files', file);
        });
        formData.append('album_name', albumName);

        return this.request('POST', '/upload/batch', formData);
    }

    // ==================== 收藏 API ====================

    /**
     * 添加收藏
     * @param {number} imageId - 图片 ID
     * @returns {Promise<Object>} 收藏结果
     */
    async addFavorite(imageId) {
        return this.request('POST', `/images/${imageId}/favorite`);
    }

    /**
     * 移除收藏
     * @param {number} imageId - 图片 ID
     * @returns {Promise<Object>} 移除结果
     */
    async removeFavorite(imageId) {
        return this.request('DELETE', `/images/${imageId}/favorite`);
    }

    /**
     * 获取收藏列表
     * @param {number} page - 页码
     * @param {number} pageSize - 每页数量
     * @returns {Promise<Object>} 收藏图片列表
     */
    async getFavorites(page = 1, pageSize = 50) {
        return this.request('GET', '/images/favorites', null, { page, page_size: pageSize });
    }

    // ==================== 批量操作 API ====================

    /**
     * 批量删除图片
     * @param {number[]} imageIds - 图片 ID 列表
     * @returns {Promise<Object>} 批量删除结果
     */
    async batchDelete(imageIds) {
        return this.request('POST', '/images/batch/delete', { image_ids: imageIds });
    }

    /**
     * 批量复制图片
     * @param {number[]} imageIds - 图片 ID 列表
     * @param {number} targetAlbumId - 目标相册 ID
     * @returns {Promise<Object>} 批量复制结果
     */
    async batchCopy(imageIds, targetAlbumId) {
        return this.request('POST', '/images/batch/copy', {
            image_ids: imageIds,
            target_album_id: targetAlbumId
        });
    }

    /**
     * 批量移动图片
     * @param {number[]} imageIds - 图片 ID 列表
     * @param {number} targetAlbumId - 目标相册 ID
     * @returns {Promise<Object>} 批量移动结果
     */
    async batchMove(imageIds, targetAlbumId) {
        return this.request('POST', '/images/batch/move', {
            image_ids: imageIds,
            target_album_id: targetAlbumId
        });
    }

    // ==================== 统计 API ====================

    /**
     * 获取统计信息
     * @returns {Promise<Object>} 统计信息
     */
    async getStats() {
        return this.request('GET', '/stats');
    }

    // ==================== 健康检查 API ====================

    /**
     * 健康检查
     * @returns {Promise<Object>} 健康状态
     */
    async healthCheck() {
        return this.request('GET', '/health');
    }
}

// 创建全局 API 客户端实例
const apiClient = new APIClient();

/**
 * SearchManager - 搜索管理器
 * 
 * 功能：
 * - 实时搜索（防抖）
 * - 按文件名搜索
 * - 按日期范围搜索
 * - 搜索历史记录
 * - 搜索结果高亮
 */

class SearchManager {
    constructor(apiClient) {
        if (!apiClient) {
            throw new Error('APIClient is required');
        }
        
        this.apiClient = apiClient;
        this.searchHistory = [];
        this.maxHistorySize = 10;
        this.listeners = new Map();
        this.searchTimeout = null;
        this.debounceDelay = 300; // 防抖延迟（毫秒）
        
        this.init();
    }
    
    init() {
        this.loadSearchHistory();
    }
    
    /**
     * 搜索图片
     * @param {Object} params - 搜索参数
     * @param {string} params.keyword - 搜索关键词
     * @param {number} params.albumId - 相册 ID（可选）
     * @param {string} params.startDate - 开始日期（可选）
     * @param {string} params.endDate - 结束日期（可选）
     * @param {number} params.page - 页码
     * @param {number} params.pageSize - 每页数量
     * @returns {Promise<Object>} 搜索结果
     */
    async search(params) {
        const {
            keyword = '',
            albumId = null,
            startDate = null,
            endDate = null,
            page = 1,
            pageSize = 50
        } = params;
        
        try {
            // 构建查询参数
            const queryParams = {
                page,
                page_size: pageSize
            };
            
            if (keyword) {
                queryParams.search = keyword;
            }
            
            if (albumId) {
                queryParams.album_id = albumId;
            }
            
            if (startDate) {
                queryParams.start_date = startDate;
            }
            
            if (endDate) {
                queryParams.end_date = endDate;
            }
            
            // 调用 API
            const result = await this.apiClient.request('GET', '/images', null, queryParams);
            
            // 保存搜索历史
            if (keyword) {
                this.addToHistory(keyword);
            }
            
            // 触发搜索完成事件
            this.emit('searchCompleted', {
                keyword,
                results: result.data,
                total: result.total,
                page,
                pageSize
            });
            
            return result;
        } catch (error) {
            console.error('搜索失败:', error);
            
            // 触发错误事件
            this.emit('error', {
                operation: 'search',
                error: error.message
            });
            
            throw error;
        }
    }
    
    /**
     * 实时搜索（带防抖）
     * @param {Object} params - 搜索参数
     * @returns {Promise<void>}
     */
    searchWithDebounce(params) {
        // 清除之前的定时器
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }
        
        // 触发搜索开始事件
        this.emit('searchStarted', { keyword: params.keyword });
        
        // 设置新的定时器
        return new Promise((resolve, reject) => {
            this.searchTimeout = setTimeout(async () => {
                try {
                    const result = await this.search(params);
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            }, this.debounceDelay);
        });
    }
    
    /**
     * 取消搜索
     */
    cancelSearch() {
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = null;
        }
        
        this.emit('searchCancelled');
    }
    
    /**
     * 添加到搜索历史
     * @param {string} keyword - 搜索关键词
     */
    addToHistory(keyword) {
        if (!keyword || keyword.trim() === '') return;
        
        // 移除重复项
        this.searchHistory = this.searchHistory.filter(item => item !== keyword);
        
        // 添加到开头
        this.searchHistory.unshift(keyword);
        
        // 限制历史记录数量
        if (this.searchHistory.length > this.maxHistorySize) {
            this.searchHistory = this.searchHistory.slice(0, this.maxHistorySize);
        }
        
        // 保存到 localStorage
        this.saveSearchHistory();
        
        // 触发历史更新事件
        this.emit('historyUpdated', { history: this.searchHistory });
    }
    
    /**
     * 获取搜索历史
     * @returns {Array<string>}
     */
    getHistory() {
        return [...this.searchHistory];
    }
    
    /**
     * 清空搜索历史
     */
    clearHistory() {
        this.searchHistory = [];
        this.saveSearchHistory();
        this.emit('historyCleared');
    }
    
    /**
     * 从搜索历史中删除指定项
     * @param {string} keyword - 要删除的关键词
     */
    removeFromHistory(keyword) {
        this.searchHistory = this.searchHistory.filter(item => item !== keyword);
        this.saveSearchHistory();
        this.emit('historyUpdated', { history: this.searchHistory });
    }
    
    /**
     * 保存搜索历史到 localStorage
     */
    saveSearchHistory() {
        try {
            localStorage.setItem('searchHistory', JSON.stringify(this.searchHistory));
        } catch (error) {
            console.error('保存搜索历史失败:', error);
        }
    }
    
    /**
     * 从 localStorage 加载搜索历史
     */
    loadSearchHistory() {
        try {
            const history = localStorage.getItem('searchHistory');
            if (history) {
                this.searchHistory = JSON.parse(history);
            }
        } catch (error) {
            console.error('加载搜索历史失败:', error);
            this.searchHistory = [];
        }
    }
    
    /**
     * 高亮搜索关键词
     * @param {string} text - 原始文本
     * @param {string} keyword - 搜索关键词
     * @returns {string} 高亮后的 HTML
     */
    highlightKeyword(text, keyword) {
        if (!keyword || !text) return text;
        
        const regex = new RegExp(`(${this.escapeRegex(keyword)})`, 'gi');
        return text.replace(regex, '<mark class="search-highlight">$1</mark>');
    }
    
    /**
     * 转义正则表达式特殊字符
     * @param {string} str - 原始字符串
     * @returns {string} 转义后的字符串
     */
    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    
    /**
     * 注册事件监听器
     * @param {string} event - 事件名称
     * @param {Function} callback - 回调函数
     */
    on(event, callback) {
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
        if (!this.listeners.has(event)) return;
        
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
        if (!this.listeners.has(event)) return;
        
        const callbacks = this.listeners.get(event);
        callbacks.forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`事件处理器执行失败 (${event}):`, error);
            }
        });
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchManager;
}

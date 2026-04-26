/**
 * 错误处理器
 * 统一处理应用中的各种错误，提供友好的用户提示和降级方案
 */

// 错误类型定义
const ErrorTypes = {
    CLIPBOARD_NOT_SUPPORTED: 'clipboard_not_supported',
    CLIPBOARD_PERMISSION_DENIED: 'clipboard_permission_denied',
    EXIF_PARSE_ERROR: 'exif_parse_error',
    STORAGE_QUOTA_EXCEEDED: 'storage_quota_exceeded',
    INVALID_IMAGE_FORMAT: 'invalid_image_format',
    NETWORK_ERROR: 'network_error',
    BROWSER_NOT_SUPPORTED: 'browser_not_supported',
    FEATURE_NOT_AVAILABLE: 'feature_not_available'
};

class ErrorHandler {
    constructor() {
        this.toastContainer = null;
        this.initToastContainer();
    }

    /**
     * 初始化 Toast 提示容器
     */
    initToastContainer() {
        // 检查是否已存在
        this.toastContainer = document.getElementById('toast-container');
        if (!this.toastContainer) {
            this.toastContainer = document.createElement('div');
            this.toastContainer.id = 'toast-container';
            this.toastContainer.className = 'toast-container';
            document.body.appendChild(this.toastContainer);
        }
    }

    /**
     * 处理错误
     * @param {Error|Object} error - 错误对象
     * @param {string} context - 错误上下文
     */
    handle(error, context = '') {
        console.error(`[ErrorHandler] ${context}:`, error);

        // 获取错误类型
        const errorType = error.type || error.name || 'unknown';

        // 根据错误类型处理
        switch (errorType) {
            case ErrorTypes.CLIPBOARD_NOT_SUPPORTED:
                this.showToast('您的浏览器不支持剪贴板功能', 'warning');
                break;

            case ErrorTypes.CLIPBOARD_PERMISSION_DENIED:
                this.showToast('剪贴板权限被拒绝，请手动保存图片', 'error');
                break;

            case ErrorTypes.EXIF_PARSE_ERROR:
                // EXIF 解析失败静默处理，不显示错误提示
                console.warn('EXIF 数据解析失败:', error.message);
                break;

            case ErrorTypes.STORAGE_QUOTA_EXCEEDED:
                this.showToast('存储空间不足，请清理缓存', 'error');
                this.handleStorageQuotaExceeded();
                break;

            case ErrorTypes.INVALID_IMAGE_FORMAT:
                this.showToast('不支持的图片格式', 'error');
                break;

            case ErrorTypes.NETWORK_ERROR:
                this.showToast('网络错误，请检查网络连接', 'error');
                break;

            case ErrorTypes.BROWSER_NOT_SUPPORTED:
                this.showToast('您的浏览器版本过低，部分功能可能无法使用', 'warning');
                break;

            case ErrorTypes.FEATURE_NOT_AVAILABLE:
                this.showToast('该功能暂不可用', 'info');
                break;

            case 'NotAllowedError':
                this.showToast('操作被拒绝，请检查浏览器权限设置', 'error');
                break;

            case 'QuotaExceededError':
                this.showToast('存储空间不足，请清理缓存', 'error');
                this.handleStorageQuotaExceeded();
                break;

            default:
                this.showToast('操作失败，请重试', 'error');
                console.error('未处理的错误:', error);
        }
    }

    /**
     * 显示 Toast 提示
     * @param {string} message - 提示消息
     * @param {string} type - 提示类型：info, success, warning, error
     * @param {number} duration - 显示时长（毫秒）
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        // 添加图标
        const icon = this.getToastIcon(type);
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        `;

        this.toastContainer.appendChild(toast);

        // 触发动画
        setTimeout(() => {
            toast.classList.add('toast-show');
        }, 10);

        // 自动移除
        setTimeout(() => {
            toast.classList.remove('toast-show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    }

    /**
     * 获取 Toast 图标
     * @param {string} type - 提示类型
     * @returns {string} 图标 HTML
     */
    getToastIcon(type) {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        };
        return icons[type] || icons.info;
    }

    /**
     * 处理存储配额超出错误
     */
    handleStorageQuotaExceeded() {
        try {
            // 尝试清理旧数据
            this.cleanupOldData();
            this.showToast('已自动清理部分旧数据', 'info');
        } catch (e) {
            console.error('清理数据失败:', e);
        }
    }

    /**
     * 清理旧数据
     */
    cleanupOldData() {
        const cutoffTime = Date.now() - (30 * 24 * 60 * 60 * 1000); // 30 天前

        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);
            if (key && key.startsWith('image_metadata_')) {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (data.lastModified && data.lastModified < cutoffTime) {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    // 删除损坏的数据
                    localStorage.removeItem(key);
                }
            }
        }
    }

    /**
     * 检查浏览器兼容性
     * @returns {Object} 兼容性检查结果
     */
    static checkBrowserCompatibility() {
        const compatibility = {
            clipboard: !!navigator.clipboard,
            indexedDB: !!window.indexedDB,
            localStorage: !!window.localStorage,
            requestAnimationFrame: !!window.requestAnimationFrame,
            fetch: !!window.fetch,
            promises: typeof Promise !== 'undefined',
            es6: (function() {
                try {
                    eval('const test = () => {};');
                    return true;
                } catch (e) {
                    return false;
                }
            })()
        };

        return compatibility;
    }

    /**
     * 检查是否支持某个功能
     * @param {string} feature - 功能名称
     * @returns {boolean} 是否支持
     */
    static isFeatureSupported(feature) {
        const compatibility = ErrorHandler.checkBrowserCompatibility();
        return compatibility[feature] || false;
    }

    /**
     * 获取降级方案
     * @param {string} feature - 功能名称
     * @returns {Function|null} 降级方案函数
     */
    static getFallback(feature) {
        const fallbacks = {
            requestAnimationFrame: function(callback) {
                return setTimeout(callback, 16); // ~60fps
            },
            fetch: function(url, options) {
                return new Promise((resolve, reject) => {
                    const xhr = new XMLHttpRequest();
                    xhr.open(options.method || 'GET', url);
                    xhr.onload = () => resolve({
                        ok: xhr.status >= 200 && xhr.status < 300,
                        status: xhr.status,
                        json: () => Promise.resolve(JSON.parse(xhr.responseText)),
                        text: () => Promise.resolve(xhr.responseText)
                    });
                    xhr.onerror = () => reject(new Error('Network error'));
                    xhr.send(options.body);
                });
            }
        };

        return fallbacks[feature] || null;
    }

    /**
     * 检测性能并决定是否降级
     * @returns {boolean} 是否为低性能设备
     */
    static isLowPerformance() {
        // 检查硬件并发数（CPU 核心数）
        const cores = navigator.hardwareConcurrency || 2;
        
        // 检查设备内存（如果可用）
        const memory = navigator.deviceMemory || 4;
        
        // 低性能判断：核心数少于 4 或内存少于 4GB
        return cores < 4 || memory < 4;
    }

    /**
     * 创建错误对象
     * @param {string} type - 错误类型
     * @param {string} message - 错误消息
     * @param {Object} details - 错误详情
     * @returns {Error} 错误对象
     */
    static createError(type, message, details = {}) {
        const error = new Error(message);
        error.type = type;
        error.details = details;
        return error;
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ErrorHandler, ErrorTypes };
}

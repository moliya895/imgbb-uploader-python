/**
 * 错误处理系统初始化
 * 
 * 功能：
 * - 初始化全局错误处理器
 * - 检查浏览器兼容性
 * - 设置全局错误捕获
 * - 提供降级方案
 */

(function() {
    'use strict';

    // 创建全局错误处理器实例
    window.errorHandler = new ErrorHandler();

    /**
     * 初始化错误处理系统
     */
    function initErrorHandler() {
        // 检查浏览器兼容性
        checkBrowserCompatibility();

        // 设置全局错误捕获
        setupGlobalErrorHandlers();

        // 设置 polyfills
        setupPolyfills();

        console.log('[ErrorHandler] 错误处理系统已初始化');
    }

    /**
     * 检查浏览器兼容性
     */
    function checkBrowserCompatibility() {
        const compatibility = ErrorHandler.checkBrowserCompatibility();

        // 记录兼容性信息
        console.log('[ErrorHandler] 浏览器兼容性检查:', compatibility);

        // 检查关键功能
        const criticalFeatures = ['localStorage', 'promises', 'es6'];
        const missingFeatures = criticalFeatures.filter(feature => !compatibility[feature]);

        if (missingFeatures.length > 0) {
            const error = ErrorHandler.createError(
                ErrorTypes.BROWSER_NOT_SUPPORTED,
                '您的浏览器版本过低，部分功能可能无法使用',
                { missingFeatures }
            );
            errorHandler.handle(error, 'Browser Compatibility Check');
        }

        // 检查可选功能
        if (!compatibility.clipboard) {
            console.warn('[ErrorHandler] 剪贴板功能不可用');
        }

        if (!compatibility.indexedDB) {
            console.warn('[ErrorHandler] IndexedDB 不可用，将使用 localStorage');
        }
    }

    /**
     * 设置全局错误处理器
     */
    function setupGlobalErrorHandlers() {
        // 捕获未处理的错误
        window.addEventListener('error', (event) => {
            console.error('[Global Error]', event.error);
            
            // 避免显示过多的错误提示
            if (!event.error || event.error.handled) {
                return;
            }

            // 标记为已处理
            if (event.error) {
                event.error.handled = true;
            }

            // 只在开发环境显示错误
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                errorHandler.showToast('发生错误，请查看控制台', 'error');
            }
        });

        // 捕获未处理的 Promise 拒绝
        window.addEventListener('unhandledrejection', (event) => {
            console.error('[Unhandled Promise Rejection]', event.reason);
            
            // 避免显示过多的错误提示
            if (!event.reason || event.reason.handled) {
                return;
            }

            // 标记为已处理
            if (event.reason) {
                event.reason.handled = true;
            }

            // 只在开发环境显示错误
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                errorHandler.showToast('异步操作失败，请查看控制台', 'error');
            }
        });

        // 捕获资源加载错误
        window.addEventListener('error', (event) => {
            if (event.target !== window && (event.target.tagName === 'IMG' || event.target.tagName === 'SCRIPT')) {
                console.warn('[Resource Load Error]', event.target.src || event.target.href);
                // 资源加载错误不显示提示
            }
        }, true);
    }

    /**
     * 设置 Polyfills
     */
    function setupPolyfills() {
        // requestAnimationFrame polyfill
        if (!window.requestAnimationFrame) {
            window.requestAnimationFrame = ErrorHandler.getFallback('requestAnimationFrame');
            console.log('[ErrorHandler] 使用 requestAnimationFrame polyfill');
        }

        // fetch polyfill
        if (!window.fetch) {
            window.fetch = ErrorHandler.getFallback('fetch');
            console.log('[ErrorHandler] 使用 fetch polyfill');
        }

        // Promise polyfill (如果需要)
        if (typeof Promise === 'undefined') {
            console.error('[ErrorHandler] Promise 不可用，某些功能将无法使用');
        }
    }

    /**
     * 安全执行函数
     * @param {Function} fn - 要执行的函数
     * @param {string} context - 上下文描述
     * @param {*} defaultValue - 默认返回值
     * @returns {*} 函数返回值或默认值
     */
    window.safeExecute = function(fn, context = '', defaultValue = null) {
        try {
            return fn();
        } catch (error) {
            console.error(`[Safe Execute] ${context}:`, error);
            errorHandler.handle(error, context);
            return defaultValue;
        }
    };

    /**
     * 安全执行异步函数
     * @param {Function} fn - 要执行的异步函数
     * @param {string} context - 上下文描述
     * @param {*} defaultValue - 默认返回值
     * @returns {Promise<*>} 函数返回值或默认值
     */
    window.safeExecuteAsync = async function(fn, context = '', defaultValue = null) {
        try {
            return await fn();
        } catch (error) {
            console.error(`[Safe Execute Async] ${context}:`, error);
            errorHandler.handle(error, context);
            return defaultValue;
        }
    };

    /**
     * 显示成功提示
     * @param {string} message - 提示消息
     */
    window.showSuccess = function(message) {
        errorHandler.showToast(message, 'success');
    };

    /**
     * 显示信息提示
     * @param {string} message - 提示消息
     */
    window.showInfo = function(message) {
        errorHandler.showToast(message, 'info');
    };

    /**
     * 显示警告提示
     * @param {string} message - 提示消息
     */
    window.showWarning = function(message) {
        errorHandler.showToast(message, 'warning');
    };

    /**
     * 显示错误提示
     * @param {string} message - 提示消息
     */
    window.showError = function(message) {
        errorHandler.showToast(message, 'error');
    };

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initErrorHandler);
    } else {
        initErrorHandler();
    }

})();

/**
 * ClipboardManager - 剪贴板管理器
 * 
 * 功能：
 * - 复制图片到剪贴板
 * - 处理跨域图片（通过 Canvas 转换）
 * - 浏览器兼容性检测
 * - 错误处理和降级
 * 
 * 依赖：ErrorHandler, ErrorTypes
 */

class ClipboardManager {
    /**
     * 检查浏览器是否支持剪贴板 API
     * @returns {boolean} 是否支持
     */
    static isSupported() {
        return !!(navigator.clipboard && navigator.clipboard.write);
    }
    
    /**
     * 复制图片到剪贴板
     * @param {string} imageUrl - 图片 URL
     * @returns {Promise<Object>} 结果对象 { success: boolean, error?: string }
     */
    static async copyImage(imageUrl) {
        try {
            // 检查浏览器支持
            if (!this.isSupported()) {
                const error = ErrorHandler.createError(
                    ErrorTypes.CLIPBOARD_NOT_SUPPORTED,
                    '您的浏览器不支持剪贴板功能'
                );
                throw error;
            }
            
            // 获取图片 Blob
            const blob = await this.fetchImageAsBlob(imageUrl);
            
            // 写入剪贴板
            await navigator.clipboard.write([
                new ClipboardItem({
                    [blob.type]: blob
                })
            ]);
            
            return {
                success: true,
                message: '图片已复制到剪贴板'
            };
            
        } catch (error) {
            return this.handleError(error);
        }
    }
    
    /**
     * 获取图片为 Blob
     * @param {string} imageUrl - 图片 URL
     * @returns {Promise<Blob>} 图片 Blob
     */
    static async fetchImageAsBlob(imageUrl) {
        try {
            // 尝试直接 fetch
            const response = await fetch(imageUrl);
            
            if (!response.ok) {
                throw ErrorHandler.createError(
                    ErrorTypes.NETWORK_ERROR,
                    '图片加载失败'
                );
            }
            
            const blob = await response.blob();
            
            // 验证是否为图片
            if (!blob.type.startsWith('image/')) {
                throw ErrorHandler.createError(
                    ErrorTypes.INVALID_IMAGE_FORMAT,
                    '不支持的图片格式'
                );
            }
            
            return blob;
            
        } catch (error) {
            // 如果 fetch 失败（可能是跨域），尝试通过 Canvas 转换
            if (error.name === 'TypeError' || error.message.includes('CORS')) {
                return await this.convertImageViaCanvas(imageUrl);
            }
            throw error;
        }
    }
    
    /**
     * 通过 Canvas 转换图片（处理跨域）
     * @param {string} imageUrl - 图片 URL
     * @returns {Promise<Blob>} 图片 Blob
     */
    static async convertImageViaCanvas(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            // 设置跨域属性
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                try {
                    // 创建 Canvas
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    // 绘制图片
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    
                    // 转换为 Blob
                    canvas.toBlob((blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(ErrorHandler.createError(
                                ErrorTypes.INVALID_IMAGE_FORMAT,
                                '图片转换失败'
                            ));
                        }
                    }, 'image/png');
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            img.onerror = () => {
                reject(ErrorHandler.createError(
                    ErrorTypes.NETWORK_ERROR,
                    '图片加载失败'
                ));
            };
            
            img.src = imageUrl;
        });
    }
    
    /**
     * 复制文本到剪贴板
     * @param {string} text - 文本内容
     * @returns {Promise<Object>} 结果对象
     */
    static async copyText(text) {
        try {
            if (!navigator.clipboard) {
                // 降级到 execCommand
                return this.copyTextFallback(text);
            }
            
            await navigator.clipboard.writeText(text);
            
            return {
                success: true,
                message: '文本已复制到剪贴板'
            };
            
        } catch (error) {
            return this.handleError(error);
        }
    }
    
    /**
     * 复制文本（降级方案）
     * @param {string} text - 文本内容
     * @returns {Object} 结果对象
     */
    static copyTextFallback(text) {
        try {
            // 创建临时文本框
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            
            // 选择并复制
            textarea.select();
            const success = document.execCommand('copy');
            
            // 清理
            document.body.removeChild(textarea);
            
            if (success) {
                return {
                    success: true,
                    message: '文本已复制到剪贴板'
                };
            } else {
                throw ErrorHandler.createError(
                    ErrorTypes.CLIPBOARD_NOT_SUPPORTED,
                    '复制失败'
                );
            }
            
        } catch (error) {
            return this.handleError(error);
        }
    }
    
    /**
     * 处理错误
     * @param {Error} error - 错误对象
     * @returns {Object} 结果对象
     */
    static handleError(error) {
        let errorType = error.type || 'unknown_error';
        let message = error.message || '复制失败，请重试';
        
        // 特殊处理权限错误
        if (error.name === 'NotAllowedError') {
            errorType = ErrorTypes.CLIPBOARD_PERMISSION_DENIED;
            message = '剪贴板权限被拒绝，请手动保存图片';
        }
        
        console.error('Clipboard error:', error);
        
        return {
            success: false,
            error: errorType,
            message
        };
    }
    
    /**
     * 请求剪贴板权限
     * @returns {Promise<boolean>} 是否授权
     */
    static async requestPermission() {
        try {
            const result = await navigator.permissions.query({ name: 'clipboard-write' });
            return result.state === 'granted' || result.state === 'prompt';
        } catch (error) {
            // 某些浏览器不支持权限查询
            return true;
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ClipboardManager };
} else {
    window.ClipboardManager = ClipboardManager;
}

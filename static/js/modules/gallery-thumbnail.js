/**
 * Gallery Thumbnail - 缩略图生成和缓存管理
 * 
 * 负责缩略图的生成、缓存和懒加载
 */

class GalleryThumbnail {
    constructor(config) {
        this.config = config;
    }
    
    /**
     * 设置懒加载观察器
     */
    setupLazyLoad() {
        this.config.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const canvas = entry.target;
                    if (canvas.dataset.src && canvas.dataset.loaded !== 'true') {
                        canvas.dataset.loading = 'true';
                        const loader = canvas.parentElement.querySelector('.loading-indicator');
                        if (loader) loader.classList.remove('hidden');

                        // 获取 imageId
                        const imageId = canvas.dataset.imageId || canvas.dataset.src;
                        const maxSize = parseInt(canvas.dataset.maxSize) || this.config.thumbnailQuality;

                        // 加载并生成缩略图
                        this.generate(canvas, canvas.dataset.src, maxSize, imageId)
                            .then(() => {
                                canvas.dataset.loaded = 'true';
                                canvas.dataset.loading = 'false';
                                if (loader) loader.classList.add('hidden');
                                this.config.observer.unobserve(canvas);
                            })
                            .catch(() => {
                                canvas.dataset.loading = 'false';
                                if (loader) loader.classList.add('hidden');
                            });
                    }
                }
            });
        }, { rootMargin: '200px', threshold: 0 });
    }
    
    /**
     * 生成缩略图（保持原图比例）
     * @param {HTMLCanvasElement} canvas - Canvas 元素
     * @param {string} imageUrl - 图片 URL
     * @param {number} maxSize - 最大尺寸
     * @param {string} imageId - 图片 ID
     * @returns {Promise}
     */
    async generate(canvas, imageUrl, maxSize, imageId) {
        // 先检查 IndexedDB 缓存
        try {
            const cached = await getThumbnailFromDB(imageId, maxSize);
            if (cached && cached.blob) {
                // 从缓存恢复
                const img = new Image();
                img.src = URL.createObjectURL(cached.blob);
                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                });
                
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);
                URL.revokeObjectURL(img.src);
                
                // 移除加载状态
                canvas.dataset.loading = 'false';
                const loader = canvas.parentElement.querySelector('.loading-indicator');
                if (loader) loader.classList.add('hidden');
                
                console.log('[Thumbnail] 从缓存加载:', imageId);
                return;
            }
        } catch (e) {
            console.warn('[Thumbnail] 缓存读取失败:', e);
        }
        
        // 生成新缩略图
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                const ctx = canvas.getContext('2d');
                
                // 计算缩放比例（保持原图比例）
                const scale = Math.min(maxSize / img.width, maxSize / img.height);
                const width = Math.floor(img.width * scale);
                const height = Math.floor(img.height * scale);
                
                // 设置 canvas 尺寸
                canvas.width = width;
                canvas.height = height;
                
                // 绘制图片
                ctx.drawImage(img, 0, 0, width, height);
                
                // 保存到 IndexedDB
                canvas.toBlob(blob => {
                    if (blob) {
                        saveThumbnailToDB({
                            id: `${imageId}_${maxSize}`,
                            blob: blob,
                            width: maxSize,
                            timestamp: Date.now(),
                            imageId: imageId
                        });
                        console.log('[Thumbnail] 已保存到缓存:', imageId);
                    }
                }, 'image/jpeg', 0.8);
                
                // 移除加载状态
                canvas.dataset.loading = 'false';
                const loader = canvas.parentElement.querySelector('.loading-indicator');
                if (loader) loader.classList.add('hidden');
                
                resolve();
            };
            
            img.onerror = () => {
                canvas.dataset.loading = 'false';
                const loader = canvas.parentElement.querySelector('.loading-indicator');
                if (loader) loader.classList.add('hidden');
                reject(new Error('图片加载失败'));
            };
            
            img.src = imageUrl;
        });
    }
    
    /**
     * 加载所有缩略图（关闭懒加载时使用）
     */
    loadAll() {
        const allCanvases = document.querySelectorAll('.thumbnail-canvas[data-loading="true"]');
        allCanvases.forEach(canvas => {
            const imageUrl = canvas.dataset.imageUrl;
            const imageId = canvas.dataset.imageId;
            const maxSize = parseInt(canvas.dataset.maxSize) || this.config.thumbnailQuality;
            
            if (imageUrl && imageId) {
                this.generate(canvas, imageUrl, maxSize, imageId);
            }
        });
    }
    
    /**
     * 清除当前相册的缓存
     * @param {Array} images - 图片列表
     * @param {Function} reloadCallback - 重新加载的回调函数
     */
    clearCurrentCache(images, reloadCallback) {
        if (!this.config.currentAlbumId) {
            GalleryUtils.showToast('请先选择一个相册', 'warning');
            return;
        }
        
        // 清除当前相册的所有缩略图
        images.forEach(img => {
            [100, 200, 300, 400, 500, 600, 700, 800].forEach(size => {
                deleteThumbnail(`${img.id}_${size}`);
            });
        });
        
        // 重新加载图片
        if (reloadCallback) reloadCallback(this.config.currentAlbumId);
        if (typeof updateStorageUsage === 'function') updateStorageUsage();
        GalleryUtils.showToast('当前相册缓存已清除', 'success');
    }
    
    /**
     * 清除所有缓存
     * @param {Function} reloadCallback - 重新加载的回调函数
     */
    clearAllCache(reloadCallback) {
        // 清除所有缓存
        const keysToRemove = [];
        for (let key in localStorage) {
            if (key.startsWith('album_') && key.endsWith('_cache')) {
                keysToRemove.push(key);
            }
        }
        
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        // 重新加载当前相册
        if (this.config.currentAlbumId && reloadCallback) {
            reloadCallback(this.config.currentAlbumId);
        }
        
        if (typeof updateStorageUsage === 'function') updateStorageUsage();
        GalleryUtils.showToast('所有缓存已清除', 'success');
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryThumbnail;
}

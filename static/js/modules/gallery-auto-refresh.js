/**
 * Gallery Auto Refresh - 自动刷新管理器
 * 
 * 在进行收藏、删除等操作后，自动刷新相关数据
 */

class GalleryAutoRefresh {
    constructor(config) {
        this.config = config;
        this.refreshTimer = null;
        this.pendingRefresh = {
            albums: false,
            images: false,
            stats: false
        };
        this.refreshDelay = 3000; // 3秒延迟
    }
    
    /**
     * 标记需要刷新的内容
     * @param {string} type - 刷新类型：'albums', 'images', 'stats', 'all'
     */
    markForRefresh(type) {
        if (type === 'all') {
            this.pendingRefresh.albums = true;
            this.pendingRefresh.images = true;
            this.pendingRefresh.stats = true;
        } else if (type === 'albums') {
            this.pendingRefresh.albums = true;
            this.pendingRefresh.stats = true;
        } else if (type === 'images') {
            this.pendingRefresh.images = true;
            this.pendingRefresh.stats = true;
        } else if (type === 'stats') {
            this.pendingRefresh.stats = true;
        }
        
        // 取消之前的定时器
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
        }
        
        // 设置新的定时器
        this.refreshTimer = setTimeout(() => {
            this.executeRefresh();
        }, this.refreshDelay);
        
        console.log(`[AutoRefresh] 已标记刷新: ${type}，将在 ${this.refreshDelay}ms 后执行`);
    }
    
    /**
     * 立即刷新（不等待延迟）
     * @param {string} type - 刷新类型
     */
    async refreshNow(type) {
        // 取消定时器
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = null;
        }
        
        // 标记刷新
        this.markForRefresh(type);
        
        // 立即执行
        await this.executeRefresh();
    }
    
    /**
     * 执行刷新
     */
    async executeRefresh() {
        console.log('[AutoRefresh] 开始执行刷新...', this.pendingRefresh);
        
        try {
            // 刷新统计信息（最快）
            if (this.pendingRefresh.stats && window.galleryStats) {
                await window.galleryStats.load();
                console.log('[AutoRefresh] ✓ 统计信息已刷新');
            }
            
            // 刷新相册列表
            if (this.pendingRefresh.albums && window.galleryAlbums) {
                await window.galleryAlbums.load();
                console.log('[AutoRefresh] ✓ 相册列表已刷新');
            }
            
            // 刷新图片列表
            if (this.pendingRefresh.images && window.galleryImages) {
                if (this.config.currentAlbumId === null) {
                    // 全部图片视图
                    await window.galleryImages.loadAll();
                    console.log('[AutoRefresh] ✓ 全部图片已刷新');
                } else {
                    // 特定相册视图
                    await window.galleryImages.load(this.config.currentAlbumId);
                    console.log('[AutoRefresh] ✓ 相册图片已刷新');
                }
            }
            
            GalleryUtils.showToast('数据已更新', 'success');
            
        } catch (error) {
            console.error('[AutoRefresh] 刷新失败:', error);
            GalleryUtils.showToast('数据更新失败', 'error');
        } finally {
            // 重置标记
            this.pendingRefresh = {
                albums: false,
                images: false,
                stats: false
            };
        }
    }
    
    /**
     * 取消待处理的刷新
     */
    cancel() {
        if (this.refreshTimer) {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = null;
        }
        
        this.pendingRefresh = {
            albums: false,
            images: false,
            stats: false
        };
        
        console.log('[AutoRefresh] 已取消待处理的刷新');
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryAutoRefresh;
}

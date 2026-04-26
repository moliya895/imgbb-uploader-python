/**
 * Gallery Configuration - 全局配置和变量
 * 
 * 管理画廊应用的全局状态和配置
 */

class GalleryConfig {
    constructor() {
        // 相册和图片数据
        this.albums = [];
        this.currentAlbumId = null;
        this.allImages = [];
        this.currentImageIndex = -1;
        
        // UI 状态
        this.sidebarPinned = false;
        this.darkModeEnabled = false;
        this.lazyLoadEnabled = true;
        
        // 滚动区域
        this.scrollZoneSpeed = 2.0;
        this.scrollZoneInterval = null;
        this.scrollZoneActive = false;
        
        // 排序设置
        this.sortField = 'name'; // name, size, date
        this.sortDirection = 'asc'; // asc, desc
        
        // 缩略图设置
        this.thumbnailQuality = 400; // 分辨率（px）
        
        // 观察器
        this.observer = null;
    }
    
    /**
     * 重置所有状态
     */
    reset() {
        this.currentAlbumId = null;
        this.allImages = [];
        this.currentImageIndex = -1;
    }
}

// 导出单例
const galleryConfig = new GalleryConfig();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = galleryConfig;
}

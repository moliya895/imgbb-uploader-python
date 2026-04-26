/**
 * Gallery Preferences - 用户偏好设置管理
 * 
 * 管理用户的偏好设置，包括暗夜模式、懒加载等
 */

class GalleryPreferences {
    constructor(config) {
        this.config = config;
    }
    
    /**
     * 加载用户偏好设置
     */
    load() {
        // 从 localStorage 加载设置
        const savedLazyLoad = localStorage.getItem('lazyLoadEnabled');
        const savedDarkMode = localStorage.getItem('darkModeEnabled');
        
        this.config.lazyLoadEnabled = savedLazyLoad !== 'false'; // 默认启用
        this.config.darkModeEnabled = savedDarkMode === 'true'; // 默认禁用
        
        // 应用暗夜模式
        if (this.config.darkModeEnabled) {
            document.body.classList.add('dark-mode');
        }
        
        // 更新图标状态
        this.updateDarkModeIcon(this.config.darkModeEnabled);
        this.updateLazyLoadIcon(this.config.lazyLoadEnabled);
        
        console.log('[Preferences] 懒加载:', this.config.lazyLoadEnabled, '暗夜模式:', this.config.darkModeEnabled);
    }
    
    /**
     * 切换暗夜模式
     */
    toggleDarkMode() {
        this.config.darkModeEnabled = !this.config.darkModeEnabled;
        document.body.classList.toggle('dark-mode', this.config.darkModeEnabled);
        localStorage.setItem('darkModeEnabled', this.config.darkModeEnabled);
        this.updateDarkModeIcon(this.config.darkModeEnabled);
        GalleryUtils.showToast(
            this.config.darkModeEnabled ? '已启用暗夜模式' : '已关闭暗夜模式', 
            'success'
        );
    }
    
    /**
     * 更新暗夜模式图标
     * @param {boolean} enabled - 是否启用
     */
    updateDarkModeIcon(enabled) {
        const icon = document.getElementById('darkModeIcon');
        if (icon) {
            icon.className = enabled ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
        }
    }
    
    /**
     * 切换懒加载
     * @param {Function} loadAllCallback - 加载所有缩略图的回调函数
     * @param {Function} setupLazyLoadCallback - 设置懒加载的回调函数
     */
    toggleLazyLoad(loadAllCallback, setupLazyLoadCallback) {
        this.config.lazyLoadEnabled = !this.config.lazyLoadEnabled;
        localStorage.setItem('lazyLoadEnabled', this.config.lazyLoadEnabled);
        this.updateLazyLoadIcon(this.config.lazyLoadEnabled);
        
        if (!this.config.lazyLoadEnabled) {
            // 关闭懒加载，立即加载所有图片
            if (loadAllCallback) loadAllCallback();
            GalleryUtils.showToast('已关闭懒加载，正在加载所有图片...', 'info');
        } else {
            // 启用懒加载，重新设置观察器
            if (setupLazyLoadCallback) setupLazyLoadCallback();
            GalleryUtils.showToast('已启用懒加载', 'success');
        }
    }
    
    /**
     * 更新懒加载图标
     * @param {boolean} enabled - 是否启用
     */
    updateLazyLoadIcon(enabled) {
        const icon = document.getElementById('lazyLoadIcon');
        if (icon) {
            icon.className = enabled ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryPreferences;
}

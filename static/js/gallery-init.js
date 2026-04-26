/**
 * Gallery Init - 应用初始化和模块协调
 * 
 * 这是新的主入口文件，负责初始化所有模块并协调它们之间的通信
 */

(function() {
    'use strict';
    
    // 全局变量（用于向后兼容）
    let galleryConfig = null;
    let galleryPreferences = null;
    let galleryThumbnail = null;
    let galleryScroll = null;
    let galleryAlbums = null;
    let galleryImages = null;
    let galleryStats = null;
    let galleryModal = null;
    let galleryContextMenu = null;
    let gallerySettings = null;
    let gallerySidebar = null;
    let gallerySearch = null;
    let galleryAutoRefresh = null;
    
    /**
     * 初始化应用
     */
    async function initApp() {
        console.log('[Gallery] 开始初始化应用...');
        
        try {
            // 1. 初始化 IndexedDB
            await initDB();
            console.log('[Gallery] IndexedDB 初始化成功');
            
            // 2. 创建配置实例
            if (typeof GalleryConfig !== 'undefined') {
                galleryConfig = new GalleryConfig();
                console.log('[Gallery] 配置模块已加载');
            } else {
                console.error('[Gallery] GalleryConfig 未定义');
                return;
            }
            
            // 3. 初始化用户偏好设置
            if (typeof GalleryPreferences !== 'undefined') {
                galleryPreferences = new GalleryPreferences(galleryConfig);
                galleryPreferences.load();
                console.log('[Gallery] 偏好设置模块已加载');
            }
            
            // 4. 初始化缩略图管理器
            if (typeof GalleryThumbnail !== 'undefined') {
                galleryThumbnail = new GalleryThumbnail(galleryConfig);
                galleryThumbnail.setupLazyLoad();
                console.log('[Gallery] 缩略图模块已加载');
            }
            
            // 5. 初始化滚动管理器
            if (typeof GalleryScroll !== 'undefined') {
                galleryScroll = new GalleryScroll(galleryConfig);
                galleryScroll.setup();
                console.log('[Gallery] 滚动模块已加载');
            }
            
            // 6. 初始化相册管理器
            if (typeof GalleryAlbums !== 'undefined') {
                galleryAlbums = new GalleryAlbums(galleryConfig);
                console.log('[Gallery] 相册模块已加载');
            }
            
            // 7. 初始化图片管理器
            if (typeof GalleryImages !== 'undefined') {
                galleryImages = new GalleryImages(galleryConfig, galleryThumbnail);
                console.log('[Gallery] 图片模块已加载');
            }
            
            // 8. 初始化统计模块
            if (typeof GalleryStats !== 'undefined') {
                galleryStats = new GalleryStats();
                console.log('[Gallery] 统计模块已加载');
            }
            
            // 9. 初始化模态框
            if (typeof GalleryModal !== 'undefined') {
                galleryModal = new GalleryModal(galleryConfig);
                console.log('[Gallery] 模态框模块已加载');
            }
            
            // 10. 初始化右键菜单
            if (typeof GalleryContextMenu !== 'undefined') {
                galleryContextMenu = new GalleryContextMenu(galleryConfig);
                console.log('[Gallery] 右键菜单模块已加载');
            }
            
            // 11. 初始化设置面板
            if (typeof GallerySettings !== 'undefined') {
                gallerySettings = new GallerySettings(galleryConfig, galleryThumbnail);
                console.log('[Gallery] 设置面板模块已加载');
            }
            
            // 12. 初始化侧边栏
            if (typeof GallerySidebar !== 'undefined') {
                gallerySidebar = new GallerySidebar(galleryConfig);
                console.log('[Gallery] 侧边栏模块已加载');
            }
            
            // 13. 初始化搜索功能
            if (typeof GallerySearch !== 'undefined') {
                gallerySearch = new GallerySearch();
                console.log('[Gallery] 搜索模块已加载');
            }
            
            // 14. 初始化自动刷新管理器
            if (typeof GalleryAutoRefresh !== 'undefined') {
                galleryAutoRefresh = new GalleryAutoRefresh(galleryConfig);
                console.log('[Gallery] 自动刷新管理器已加载');
            }
            
            // 15. 暴露到全局作用域（用于向后兼容和其他脚本访问）
            window.galleryConfig = galleryConfig;
            window.galleryPreferences = galleryPreferences;
            window.galleryThumbnail = galleryThumbnail;
            window.galleryScroll = galleryScroll;
            window.galleryAlbums = galleryAlbums;
            window.galleryImages = galleryImages;
            window.galleryStats = galleryStats;
            window.galleryModal = galleryModal;
            window.galleryContextMenu = galleryContextMenu;
            window.gallerySettings = gallerySettings;
            window.gallerySidebar = gallerySidebar;
            window.gallerySearch = gallerySearch;
            window.galleryAutoRefresh = galleryAutoRefresh;
            
            // 16. 加载初始数据
            await loadInitialData();
            
            console.log('[Gallery] ✅ 应用初始化完成');
            
        } catch (error) {
            console.error('[Gallery] ❌ 初始化失败:', error);
            GalleryUtils.showToast('应用初始化失败: ' + error.message, 'error');
        }
    }
    
    /**
     * 加载初始数据
     */
    async function loadInitialData() {
        try {
            // 加载相册列表
            if (galleryAlbums) {
                await galleryAlbums.load();
                console.log('[Gallery] 相册列表已加载');
            }
            
            // 加载统计信息
            if (galleryStats) {
                await galleryStats.load();
                console.log('[Gallery] 统计信息已加载');
            }
            
            // 默认加载全部图片（延迟 500ms）
            setTimeout(() => {
                if (galleryImages) {
                    galleryImages.loadAll();
                    console.log('[Gallery] 开始加载全部图片');
                }
            }, 500);
            
        } catch (error) {
            console.error('[Gallery] 加载初始数据失败:', error);
            throw error;
        }
    }
    
    /**
     * 向后兼容的全局函数
     */
    
    // 重新绑定收藏按钮（在 favorite-integration.js 加载后调用）
    window.rebindFavoriteButton = function() {
        if (galleryModal) {
            galleryModal.setupFavoriteButton();
            console.log('[Gallery] 收藏按钮已重新绑定');
        }
    };
    
    // 选择相册
    window.selectAlbum = function(albumId) {
        if (galleryAlbums) {
            galleryAlbums.select(albumId);
        }
    };
    
    // 打开模态框
    window.openModal = function(imgData, index) {
        if (galleryModal) {
            galleryModal.open(imgData, index);
        }
    };
    
    // 关闭模态框
    window.closeModal = function() {
        if (galleryModal) {
            galleryModal.close();
        }
    };
    
    // 上一张图片
    window.prevImage = function() {
        if (galleryModal) {
            galleryModal.prev();
        }
    };
    
    // 下一张图片
    window.nextImage = function() {
        if (galleryModal) {
            galleryModal.next();
        }
    };
    
    // 显示 Toast
    window.showToast = function(message, type) {
        GalleryUtils.showToast(message, type);
    };
    
    // 格式化文件大小
    window.formatFileSize = function(bytes) {
        return GalleryUtils.formatFileSize(bytes);
    };
    
    // 格式化日期
    window.formatDate = function(dateStr) {
        return GalleryUtils.formatDate(dateStr);
    };
    
    /**
     * 等待 DOM 加载完成后初始化
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
    
    console.log('[Gallery] 初始化脚本已加载');
    
})();

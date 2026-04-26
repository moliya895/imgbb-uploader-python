/**
 * Gallery Settings - 设置面板管理
 * 
 * 管理设置面板的显示、控件和缓存管理
 */

class GallerySettings {
    constructor(config, thumbnail) {
        this.config = config;
        this.thumbnail = thumbnail;
        this.settingBar = null;
        this.dragData = null;
        
        this.init();
    }
    
    /**
     * 初始化设置面板
     */
    init() {
        this.settingBar = document.getElementById('settingBar');
        if (!this.settingBar) {
            console.error('[GallerySettings] 设置面板元素未找到');
            return;
        }
        
        this.bindEvents();
        this.setupControls();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        const settingBtn = document.getElementById('settingBtn');
        if (!settingBtn) return;
        
        // 打开/关闭设置面板
        settingBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });

        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (this.settingBar.classList.contains('show') &&
                !this.settingBar.contains(e.target) &&
                e.target.id !== 'settingBtn') {
                this.hide();
            }
        });

        // 拖动功能
        const header = this.settingBar.querySelector('.settings-header');
        if (header) {
            header.addEventListener('mousedown', (e) => this.onDragStart(e));
        }

        document.addEventListener('mousemove', (e) => this.onDragMove(e));
        document.addEventListener('mouseup', () => this.onDragEnd());

        // 暗夜模式切换
        const darkModeLabel = document.getElementById('darkModeLabel');
        if (darkModeLabel && window.galleryPreferences) {
            darkModeLabel.addEventListener('click', () => {
                window.galleryPreferences.toggleDarkMode();
            });
        }

        // 懒加载切换
        const lazyLoadLabel = document.getElementById('lazyLoadLabel');
        if (lazyLoadLabel && window.galleryPreferences) {
            lazyLoadLabel.addEventListener('click', () => {
                window.galleryPreferences.toggleLazyLoad(
                    () => this.thumbnail.loadAll(),
                    () => this.thumbnail.setupLazyLoad()
                );
            });
        }

        // 缓存管理按钮
        this.bindCacheButtons();
    }
    
    /**
     * 设置控件
     */
    setupControls() {
        // 排序方式选择
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.config.sortField = e.target.value;
                this.reloadCurrentView();
            });
        }

        // 排序方向切换
        const sortToggleBtn = document.getElementById('sortToggleBtn');
        if (sortToggleBtn) {
            sortToggleBtn.addEventListener('click', () => {
                this.toggleSortDirection();
                this.reloadCurrentView();
            });
        }

        // 列数滑块
        const colCountSlider = document.getElementById('colCountSlider');
        if (colCountSlider) {
            colCountSlider.addEventListener('input', (e) => {
                const colCountValue = document.getElementById('colCountValue');
                if (colCountValue) {
                    colCountValue.textContent = e.target.value + ' 列';
                }
                this.reloadCurrentView();
            });
        }

        // 缩略图质量滑块
        const thumbSizeSlider = document.getElementById('thumbSizeSlider');
        if (thumbSizeSlider) {
            thumbSizeSlider.addEventListener('input', (e) => {
                this.config.thumbnailQuality = parseInt(e.target.value);
                const thumbSizeValue = document.getElementById('thumbSizeValue');
                if (thumbSizeValue) {
                    thumbSizeValue.textContent = this.config.thumbnailQuality + ' px';
                }
                this.reloadCurrentView();
            });
        }

        // 滚动速度滑块
        const scrollSpeedSlider = document.getElementById('scrollSpeedSlider');
        if (scrollSpeedSlider) {
            scrollSpeedSlider.addEventListener('input', (e) => {
                this.config.scrollZoneSpeed = parseFloat(e.target.value);
                const scrollSpeedValue = document.getElementById('scrollSpeedValue');
                if (scrollSpeedValue) {
                    scrollSpeedValue.textContent = this.config.scrollZoneSpeed.toFixed(1) + 'x';
                }
            });
        }
    }
    
    /**
     * 绑定缓存管理按钮
     */
    bindCacheButtons() {
        // 清除当前相册缓存
        const clearCurrentBtn = document.getElementById('clearCurrentBtn');
        if (clearCurrentBtn) {
            clearCurrentBtn.addEventListener('click', () => {
                this.thumbnail.clearCurrentCache(
                    this.config.allImages,
                    (albumId) => {
                        if (window.galleryImages) {
                            window.galleryImages.load(albumId);
                        }
                    }
                );
            });
        }

        // 清理过期缓存
        const cleanOldBtn = document.getElementById('cleanOldBtn');
        if (cleanOldBtn) {
            cleanOldBtn.addEventListener('click', () => {
                if (typeof cleanOldCache === 'function') {
                    cleanOldCache(20); // 清理20天未访问的缓存
                }
            });
        }

        // 清空所有缓存
        const clearAllBtn = document.getElementById('clearAllBtn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                if (confirm('确定要清空所有缩略图缓存吗？')) {
                    this.thumbnail.clearAllCache((albumId) => {
                        if (window.galleryImages) {
                            window.galleryImages.load(albumId);
                        }
                    });
                }
            });
        }
    }
    
    /**
     * 切换排序方向
     */
    toggleSortDirection() {
        this.config.sortDirection = this.config.sortDirection === 'asc' ? 'desc' : 'asc';
        const btn = document.getElementById('sortToggleBtn');
        if (btn) {
            const icon = btn.querySelector('i');
            if (icon) {
                if (this.config.sortDirection === 'asc') {
                    icon.className = 'fas fa-arrow-down-short-wide';
                } else {
                    icon.className = 'fas fa-arrow-up-wide-short';
                }
            }
        }
    }
    
    /**
     * 重新加载当前视图
     */
    reloadCurrentView() {
        // 检查是否在收藏相册视图
        const favoriteAlbum = document.querySelector('.favorite-album.active');
        if (favoriteAlbum) {
            // 重新加载收藏列表
            if (window.favoriteIntegration) {
                window.favoriteIntegration.loadFavorites();
            }
            return;
        }
        
        if (this.config.currentAlbumId !== undefined) {
            if (this.config.currentAlbumId === null) {
                // 全部图片视图
                if (window.galleryImages) {
                    window.galleryImages.loadAll();
                }
            } else {
                // 特定相册视图
                if (window.galleryImages) {
                    window.galleryImages.load(this.config.currentAlbumId);
                }
            }
        }
    }
    
    /**
     * 切换设置面板
     */
    toggle() {
        if (this.settingBar.classList.contains('show')) {
            this.hide();
        } else {
            this.show();
        }
    }
    
    /**
     * 显示设置面板
     */
    show() {
        const settingBtn = document.getElementById('settingBtn');
        if (!settingBtn) return;
        
        // 更新缓存信息
        if (typeof updateStorageUsage === 'function') {
            updateStorageUsage();
        }
        
        this.settingBar.classList.remove('hidden');
        this.settingBar.classList.add('show');

        // 定位到按钮附近
        const btnRect = settingBtn.getBoundingClientRect();
        const modalRect = this.settingBar.getBoundingClientRect();
        let top = btnRect.bottom + 10;
        let left = btnRect.right - modalRect.width;
        
        if (top + modalRect.height > window.innerHeight) {
            top = btnRect.top - modalRect.height - 10;
        }
        if (left < 20) {
            left = 20;
        }
        
        this.settingBar.style.top = `${top}px`;
        this.settingBar.style.left = `${left}px`;
    }
    
    /**
     * 隐藏设置面板
     */
    hide() {
        this.settingBar.classList.remove('show');
        this.settingBar.classList.add('hidden');
    }
    
    /**
     * 开始拖动
     * @param {MouseEvent} e - 鼠标事件
     */
    onDragStart(e) {
        e.preventDefault();
        const rect = this.settingBar.getBoundingClientRect();
        this.dragData = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        this.settingBar.style.cursor = 'grabbing';
    }
    
    /**
     * 拖动中
     * @param {MouseEvent} e - 鼠标事件
     */
    onDragMove(e) {
        if (!this.dragData) return;
        e.preventDefault();
        const newX = e.clientX - this.dragData.x;
        const newY = e.clientY - this.dragData.y;
        const maxX = window.innerWidth - this.settingBar.offsetWidth;
        const maxY = window.innerHeight - this.settingBar.offsetHeight;
        this.settingBar.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
        this.settingBar.style.top = `${Math.max(0, Math.min(newY, maxY))}px`;
    }
    
    /**
     * 结束拖动
     */
    onDragEnd() {
        this.dragData = null;
        if (this.settingBar) {
            this.settingBar.style.cursor = '';
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GallerySettings;
}

/**
 * 图片管理模块
 * 
 * 负责图片网格的加载、渲染、搜索、删除和懒加载
 */

class ImageManager {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.images = [];
        this.currentAlbumId = null;
        this.searchQuery = '';
        this.page = 1;
        this.pageSize = 50;
        this.total = 0;
        this.loading = false;
        this.observer = null;
    }

    /**
     * 初始化图片管理器
     */
    async init() {
        this.bindEvents();
        this.setupLazyLoading();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 监听相册选择事件
        document.addEventListener('albumSelected', (e) => {
            this.currentAlbumId = e.detail.albumId;
            this.page = 1;
            this.loadImages();
        });

        // 任务 13.6: 监听收藏相册选择事件
        document.addEventListener('favoritesAlbumSelected', (e) => {
            this.currentAlbumId = -1; // 标记为收藏相册
            this.images = e.detail.images || [];
            this.showSourceAlbum = e.detail.showSourceAlbum || false;
            this.renderImages();
        });

        // 搜索框
        const searchInput = document.getElementById('image-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.page = 1;
                this.loadImages();
            });
        }

        // 刷新按钮
        const refreshBtn = document.getElementById('refresh-images-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.page = 1;
                this.loadImages();
            });
        }
    }

    /**
     * 设置懒加载
     */
    setupLazyLoading() {
        const options = {
            root: null,
            rootMargin: '50px',
            threshold: 0.1
        };

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.dataset.src;
                    if (src) {
                        img.src = src;
                        img.removeAttribute('data-src');
                        this.observer.unobserve(img);
                    }
                }
            });
        }, options);
    }

    /**
     * 加载图片列表
     */
    async loadImages() {
        if (this.loading) return;

        this.loading = true;
        this.showLoading();

        try {
            const params = {
                page: this.page,
                page_size: this.pageSize
            };

            if (this.currentAlbumId) {
                params.album_id = this.currentAlbumId;
            }

            if (this.searchQuery) {
                params.search = this.searchQuery;
            }

            const response = await this.apiClient.getImages(params);
            this.images = response.data || [];
            this.total = response.total || 0;

            this.renderImages();
        } catch (error) {
            console.error('加载图片失败:', error);
            this.showError('加载图片失败: ' + error.message);
        } finally {
            this.loading = false;
            this.hideLoading();
        }
    }

    /**
     * 渲染图片网格
     * 任务 13.6: 在收藏相册视图中显示图片来源相册
     */
    renderImages() {
        const container = document.getElementById('image-grid');
        if (!container) return;

        if (this.images.length === 0) {
            container.innerHTML = '<div class="empty-state">暂无图片</div>';
            return;
        }

        container.innerHTML = this.images.map(image => `
            <div class="image-card" data-image-id="${image.id}">
                <div class="image-wrapper">
                    <!-- 复选框 -->
                    <div class="image-checkbox">
                        <input type="checkbox" 
                               id="checkbox-${image.id}" 
                               class="checkbox-input"
                               data-image-id="${image.id}"
                               onclick="event.stopPropagation()">
                        <label for="checkbox-${image.id}" class="checkbox-label">
                            <i class="fas fa-check"></i>
                        </label>
                    </div>
                    
                    <!-- 收藏图标 -->
                    ${image.is_favorite ? '<div class="favorite-badge"><i class="fas fa-heart"></i></div>' : ''}
                    
                    <!-- 任务 13.6: 来源相册标签（仅在收藏相册视图中显示） -->
                    ${this.showSourceAlbum && image.album_name ? `<div class="source-album-badge">${this.escapeHtml(image.album_name)}</div>` : ''}
                    
                    <img data-src="${image.url}" 
                         alt="${this.escapeHtml(image.file_name)}"
                         class="lazy-image"
                         onclick="imageManager.openPreview(${image.id})">
                    <div class="image-overlay">
                        <button class="btn-icon" onclick="imageManager.deleteImage(${image.id}, '${this.escapeHtml(image.file_name)}')" 
                                title="删除图片">
                            <i class="icon-delete">🗑️</i>
                        </button>
                    </div>
                </div>
                <div class="image-info">
                    <div class="image-name" title="${this.escapeHtml(image.file_name)}">
                        ${this.escapeHtml(image.file_name)}
                    </div>
                    <div class="image-meta">
                        <span>${this.formatFileSize(image.size)}</span>
                        <span>${this.formatDate(image.uploaded_at)}</span>
                    </div>
                </div>
            </div>
        `).join('');

        // 启用懒加载
        this.enableLazyLoading();

        // 更新分页信息
        this.updatePagination();
        
        // 绑定选择事件
        this.bindSelectionEvents();
    }

    /**
     * 启用懒加载
     */
    enableLazyLoading() {
        const lazyImages = document.querySelectorAll('.lazy-image');
        lazyImages.forEach(img => {
            this.observer.observe(img);
        });
    }

    /**
     * 打开图片预览
     * @param {number} imageId - 图片 ID
     */
    openPreview(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (!image) return;

        // 触发自定义事件，由增强功能模块处理预览
        const event = new CustomEvent('imagePreview', { 
            detail: { 
                images: this.images,
                currentIndex: this.images.findIndex(img => img.id === imageId)
            } 
        });
        document.dispatchEvent(event);
    }

    /**
     * 删除图片
     * @param {number} imageId - 图片 ID
     * @param {string} fileName - 文件名
     */
    async deleteImage(imageId, fileName) {
        if (!confirm(`确定要删除图片"${fileName}"吗？\n\n注意：这只会删除数据库记录，不会删除 ImgBB 上的图片。`)) {
            return;
        }

        try {
            const response = await this.apiClient.deleteImage(imageId);
            this.showSuccess('图片删除成功');

            // 显示删除链接
            if (response.delete_url) {
                console.log('ImgBB 删除链接:', response.delete_url);
            }

            // 任务 21.4: 触发图片删除事件
            const event = new CustomEvent('imageDeleted', {
                detail: { imageId }
            });
            document.dispatchEvent(event);

            // 重新加载图片列表
            await this.loadImages();
        } catch (error) {
            console.error('删除图片失败:', error);
            this.showError('删除图片失败: ' + error.message);
        }
    }

    /**
     * 更新分页信息
     */
    updatePagination() {
        const info = document.getElementById('pagination-info');
        if (info) {
            const start = (this.page - 1) * this.pageSize + 1;
            const end = Math.min(this.page * this.pageSize, this.total);
            info.textContent = `显示 ${start}-${end} / 共 ${this.total} 张图片`;
        }
    }

    /**
     * 绑定选择事件
     */
    bindSelectionEvents() {
        // 确保 selectionManager 存在
        if (typeof selectionManager === 'undefined') {
            console.warn('SelectionManager 未初始化');
            return;
        }

        // 更新 selectionManager 的图片列表
        selectionManager.setImageList(this.images);

        // 绑定复选框点击事件
        const checkboxes = document.querySelectorAll('.checkbox-input');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const imageId = parseInt(e.target.dataset.imageId);
                selectionManager.handleCheckboxChange(imageId);
            });
        });

        // 绑定图片卡片点击事件（支持 Ctrl/Shift）
        const imageCards = document.querySelectorAll('.image-card');
        imageCards.forEach(card => {
            card.addEventListener('click', (e) => {
                // 如果点击的是复选框或删除按钮，不处理
                if (e.target.closest('.checkbox-input') || 
                    e.target.closest('.btn-icon') ||
                    e.target.closest('.lazy-image')) {
                    return;
                }

                const imageId = parseInt(card.dataset.imageId);
                selectionManager.handleClick(imageId, e);
            });
        });

        // 监听选择状态变化，更新 UI
        selectionManager.on('selectionChanged', (data) => {
            this.updateSelectionUI();
        });
    }

    /**
     * 更新选择状态的 UI
     */
    updateSelectionUI() {
        if (typeof selectionManager === 'undefined') return;

        const imageCards = document.querySelectorAll('.image-card');
        imageCards.forEach(card => {
            const imageId = parseInt(card.dataset.imageId);
            const isSelected = selectionManager.isSelected(imageId);
            const checkbox = card.querySelector('.checkbox-input');

            // 更新复选框状态
            if (checkbox) {
                checkbox.checked = isSelected;
            }

            // 更新卡片选中样式
            if (isSelected) {
                card.classList.add('selected');
            } else {
                card.classList.remove('selected');
            }
        });
    }

    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的大小
     */
    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    /**
     * 格式化日期
     * @param {string} dateString - ISO 日期字符串
     * @returns {string} 格式化后的日期
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;

        // 小于 1 天
        if (diff < 24 * 60 * 60 * 1000) {
            const hours = Math.floor(diff / (60 * 60 * 1000));
            if (hours < 1) {
                const minutes = Math.floor(diff / (60 * 1000));
                return `${minutes} 分钟前`;
            }
            return `${hours} 小时前`;
        }

        // 小于 7 天
        if (diff < 7 * 24 * 60 * 60 * 1000) {
            const days = Math.floor(diff / (24 * 60 * 60 * 1000));
            return `${days} 天前`;
        }

        // 显示日期
        return date.toLocaleDateString('zh-CN');
    }

    /**
     * 转义 HTML 特殊字符
     * @param {string} text - 文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 显示加载状态
     */
    showLoading() {
        const container = document.getElementById('image-grid');
        if (container) {
            container.innerHTML = '<div class="loading-state">加载中...</div>';
        }
    }

    /**
     * 隐藏加载状态
     */
    hideLoading() {
        // 加载完成后会调用 renderImages，所以这里不需要做什么
    }

    /**
     * 显示成功消息
     * @param {string} message - 消息内容
     */
    showSuccess(message) {
        alert(message);
    }

    /**
     * 显示错误消息
     * @param {string} message - 消息内容
     */
    showError(message) {
        alert('错误: ' + message);
    }
}

// 创建全局图片管理器实例
let imageManager;

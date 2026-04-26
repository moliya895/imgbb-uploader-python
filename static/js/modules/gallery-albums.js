/**
 * Gallery Albums - 相册列表管理
 * 
 * 负责相册的加载、渲染、选择和删除
 */

class GalleryAlbums {
    constructor(config) {
        this.config = config;
    }
    
    /**
     * 加载相册列表
     * @returns {Promise}
     */
    async load() {
        try {
            const response = await fetch('/api/albums');
            const data = await response.json();
            this.config.albums = data.data || [];
            this.render();
            return this.config.albums;
        } catch (error) {
            console.error('加载相册失败:', error);
            throw error;
        }
    }
    
    /**
     * 渲染相册列表
     */
    render() {
        const container = document.getElementById('album-list');
        if (!container) return;
        
        if (this.config.albums.length === 0) {
            container.innerHTML = '<div class="empty-state" style="color: #7f8c8d; padding: 2rem 0;">暂无相册</div>';
            
            // 重新添加收藏相册
            if (window.favoriteIntegration) {
                window.favoriteIntegration.addFavoriteAlbum();
            }
            
            // 添加全部图片选项
            this.addAllImagesAlbum();
            return;
        }
        
        container.innerHTML = this.config.albums.map(album => `
            <div class="album-item ${album.id === this.config.currentAlbumId ? 'active' : ''}" 
                 data-album-id="${album.id}"
                 data-album-name="${GalleryUtils.escapeHtml(album.name)}"
                 data-image-count="${album.image_count}">
                <div class="album-name">${GalleryUtils.escapeHtml(album.name)}</div>
                <div class="album-count"><i class="fas fa-image"></i> ${album.image_count} 张图片</div>
            </div>
        `).join('');
        
        // 添加点击事件监听器（不使用 onclick 属性）
        container.querySelectorAll('.album-item').forEach(item => {
            const albumId = parseInt(item.dataset.albumId);
            if (albumId) {
                item.addEventListener('click', (e) => {
                    // 只有在非拖拽状态下才响应点击
                    if (!item.classList.contains('drag-over')) {
                        this.select(albumId);
                    }
                });
            }
        });
        
        // 重新添加收藏相册
        if (window.favoriteIntegration) {
            window.favoriteIntegration.addFavoriteAlbum();
        }
        
        // 添加全部图片选项
        this.addAllImagesAlbum();
    }
    
    /**
     * 添加"全部图片"选项
     */
    addAllImagesAlbum() {
        const container = document.getElementById('album-list');
        if (!container) return;
        
        // 检查是否已存在
        let existingAllAlbum = container.querySelector('.all-images-album');
        if (existingAllAlbum) {
            existingAllAlbum.remove();
        }
        
        // 创建全部图片选项
        const allImagesAlbum = document.createElement('div');
        allImagesAlbum.className = 'album-item all-images-album' + (this.config.currentAlbumId === null ? ' active' : '');
        allImagesAlbum.dataset.albumId = 'all';
        allImagesAlbum.innerHTML = `
            <div class="album-name">
                <i class="fas fa-images" style="color: #667eea; margin-right: 0.5rem;"></i>
                全部图片
            </div>
            <div class="album-count" id="all-images-count">加载中...</div>
        `;
        
        // 点击加载全部图片
        allImagesAlbum.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (window.galleryImages) {
                window.galleryImages.loadAll();
            }
        });
        
        // 插入到收藏相册后面
        const favoriteAlbum = container.querySelector('.favorite-album');
        if (favoriteAlbum && favoriteAlbum.nextSibling) {
            container.insertBefore(allImagesAlbum, favoriteAlbum.nextSibling);
        } else {
            container.insertBefore(allImagesAlbum, container.firstChild);
        }
        
        // 更新全部图片数量
        this.updateAllImagesCount();
    }
    
    /**
     * 更新全部图片数量
     */
    async updateAllImagesCount() {
        try {
            const response = await fetch('/api/images?page=1&page_size=1');
            const data = await response.json();
            const count = data.total || 0;
            
            const countElement = document.getElementById('all-images-count');
            if (countElement) {
                countElement.innerHTML = `<i class="fas fa-image"></i> ${count} 张图片`;
            }
        } catch (error) {
            console.error('更新全部图片数量失败:', error);
        }
    }
    
    /**
     * 选择相册
     * @param {number} albumId - 相册 ID
     */
    async select(albumId) {
        this.config.currentAlbumId = albumId;
        this.render();
        
        // 触发图片加载
        if (window.galleryImages) {
            await window.galleryImages.load(albumId);
        }
    }
    
    /**
     * 删除相册
     * @param {number} albumId - 相册 ID
     * @param {string} albumName - 相册名称
     */
    async delete(albumId, albumName) {
        try {
            GalleryUtils.showToast('正在删除相册...', 'info');
            
            const response = await fetch(`/api/albums/${albumId}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (response.ok) {
                GalleryUtils.showToast(
                    `相册"${albumName}"删除成功！已删除 ${result.deleted_images || 0} 条图片记录。`, 
                    'success'
                );
                
                // 如果删除的是当前选中的相册，清空显示
                if (this.config.currentAlbumId === albumId) {
                    this.config.currentAlbumId = null;
                    const container = document.getElementById('gallery-container');
                    if (container) {
                        container.innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-folder-open"></i>
                                <p>请选择相册查看图片</p>
                            </div>
                        `;
                    }
                }
                
                // 使用自动刷新管理器（3秒后刷新相册列表和统计）
                if (window.galleryAutoRefresh) {
                    window.galleryAutoRefresh.markForRefresh('albums');
                }
            } else {
                GalleryUtils.showToast(
                    result.error?.message || result.detail || '删除失败', 
                    'error'
                );
            }
        } catch (error) {
            console.error('删除相册失败:', error);
            GalleryUtils.showToast('删除相册失败: ' + error.message, 'error');
        }
    }
    
    /**
     * 搜索相册
     * @param {string} searchTerm - 搜索词
     */
    filter(searchTerm) {
        const albumItems = document.querySelectorAll('.album-item');
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        albumItems.forEach(item => {
            const albumName = item.querySelector('.album-name').textContent.toLowerCase();
            if (albumName.includes(lowerSearchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryAlbums;
}

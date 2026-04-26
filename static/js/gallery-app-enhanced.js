/**
 * GalleryAppEnhanced - 增强版相册应用
 * 
 * 集成功能：
 * 1. 高性能图片查看器
 * 2. 收藏管理
 * 3. 多选功能
 * 4. 搜索功能
 * 5. 全部相册查看
 */

class GalleryAppEnhanced {
    constructor() {
        // API 客户端
        this.apiClient = null;
        
        // 管理器实例
        this.favoriteManager = null;
        this.selectionManager = null;
        this.searchManager = null;
        this.modalViewer = null;
        
        // 状态
        this.currentAlbumId = null;
        this.currentImages = [];
        this.allAlbums = [];
        
        // DOM 元素
        this.elements = {};
        
        this.init();
    }
    
    async init() {
        // 初始化 API 客户端
        this.apiClient = new APIClient('/api');
        
        // 初始化管理器
        this.favoriteManager = new FavoriteManager(this.apiClient);
        this.selectionManager = new SelectionManager();
        this.searchManager = new SearchManager(this.apiClient);
        this.modalViewer = new ModalViewer();
        
        // 获取 DOM 元素
        this.initElements();
        
        // 绑定事件
        this.bindEvents();
        
        // 加载初始数据
        await this.loadInitialData();
    }
    
    initElements() {
        this.elements = {
            // 侧边栏
            albumList: document.getElementById('album-list'),
            allAlbumsBtn: document.getElementById('all-albums-btn'),
            favoritesBtn: document.getElementById('favorites-btn'),
            
            // 搜索
            searchInput: document.getElementById('search-input'),
            searchSuggestions: document.getElementById('search-suggestions'),
            
            // 画廊
            galleryGrid: document.getElementById('gallery-grid'),
            
            // 工具栏
            selectionToolbar: document.getElementById('selection-toolbar'),
            selectionCount: document.getElementById('selection-count'),
            selectAllBtn: document.getElementById('select-all-btn'),
            deselectAllBtn: document.getElementById('deselect-all-btn'),
            favoriteSelectedBtn: document.getElementById('favorite-selected-btn'),
            deleteSelectedBtn: document.getElementById('delete-selected-btn'),
            
            // 选择模式指示器
            selectionModeIndicator: document.getElementById('selection-mode-indicator'),
            toggleSelectionModeBtn: document.getElementById('toggle-selection-mode-btn')
        };
    }
    
    bindEvents() {
        // 搜索事件
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }
        
        // 全部相册按钮
        if (this.elements.allAlbumsBtn) {
            this.elements.allAlbumsBtn.addEventListener('click', () => {
                this.loadAllImages();
            });
        }
        
        // 收藏按钮
        if (this.elements.favoritesBtn) {
            this.elements.favoritesBtn.addEventListener('click', () => {
                this.loadFavorites();
            });
        }
        
        // 选择模式切换
        if (this.elements.toggleSelectionModeBtn) {
            this.elements.toggleSelectionModeBtn.addEventListener('click', () => {
                this.selectionManager.toggleSelectionMode();
            });
        }
        
        // 工具栏按钮
        if (this.elements.selectAllBtn) {
            this.elements.selectAllBtn.addEventListener('click', () => {
                this.selectionManager.selectAll();
            });
        }
        
        if (this.elements.deselectAllBtn) {
            this.elements.deselectAllBtn.addEventListener('click', () => {
                this.selectionManager.clearSelection();
            });
        }
        
        if (this.elements.favoriteSelectedBtn) {
            this.elements.favoriteSelectedBtn.addEventListener('click', () => {
                this.batchFavorite();
            });
        }
        
        if (this.elements.deleteSelectedBtn) {
            this.elements.deleteSelectedBtn.addEventListener('click', () => {
                this.batchDelete();
            });
        }
        
        // 选择管理器事件
        this.selectionManager.on('selectionChanged', (data) => {
            this.updateSelectionUI(data);
        });
        
        this.selectionManager.on('selectionModeChanged', (data) => {
            this.updateSelectionModeUI(data.isSelectionMode);
        });
        
        // 收藏管理器事件
        this.favoriteManager.on('favoriteChanged', (data) => {
            this.updateImageFavoriteUI(data.imageId, data.isFavorite);
        });
        
        // 搜索管理器事件
        this.searchManager.on('searchCompleted', (data) => {
            this.displaySearchResults(data);
        });
    }
    
    async loadInitialData() {
        try {
            // 加载相册列表
            await this.loadAlbums();
            
            // 加载全部图片
            await this.loadAllImages();
        } catch (error) {
            console.error('加载初始数据失败:', error);
            this.showError('加载数据失败: ' + error.message);
        }
    }
    
    async loadAlbums() {
        try {
            const result = await this.apiClient.request('GET', '/albums');
            this.allAlbums = result.data || [];
            this.renderAlbumList();
        } catch (error) {
            console.error('加载相册列表失败:', error);
            throw error;
        }
    }
    
    renderAlbumList() {
        if (!this.elements.albumList) return;
        
        this.elements.albumList.innerHTML = '';
        
        this.allAlbums.forEach(album => {
            const albumItem = document.createElement('div');
            albumItem.className = 'album-item';
            albumItem.dataset.albumId = album.id;
            albumItem.innerHTML = `
                <div class="album-name">${album.name}</div>
                <div class="album-count">${album.image_count || 0} 张图片</div>
            `;
            
            albumItem.addEventListener('click', () => {
                this.loadAlbumImages(album.id);
            });
            
            this.elements.albumList.appendChild(albumItem);
        });
    }
    
    async loadAllImages(page = 1, pageSize = 50) {
        try {
            this.currentAlbumId = null;
            
            const result = await this.apiClient.request('GET', '/images', null, {
                page,
                page_size: pageSize
            });
            
            this.currentImages = result.data || [];
            this.selectionManager.setImageList(this.currentImages);
            
            // 更新收藏缓存
            this.favoriteManager.batchUpdateCache(this.currentImages);
            
            this.renderGallery();
            this.updateActiveAlbum(null);
        } catch (error) {
            console.error('加载全部图片失败:', error);
            this.showError('加载图片失败: ' + error.message);
        }
    }
    
    async loadAlbumImages(albumId, page = 1, pageSize = 50) {
        try {
            this.currentAlbumId = albumId;
            
            const result = await this.apiClient.request('GET', '/images', null, {
                album_id: albumId,
                page,
                page_size: pageSize
            });
            
            this.currentImages = result.data || [];
            this.selectionManager.setImageList(this.currentImages);
            
            // 更新收藏缓存
            this.favoriteManager.batchUpdateCache(this.currentImages);
            
            this.renderGallery();
            this.updateActiveAlbum(albumId);
        } catch (error) {
            console.error('加载相册图片失败:', error);
            this.showError('加载图片失败: ' + error.message);
        }
    }
    
    async loadFavorites(page = 1, pageSize = 50) {
        try {
            this.currentAlbumId = 'favorites';
            
            const result = await this.favoriteManager.getFavorites(page, pageSize);
            
            this.currentImages = result.data || [];
            this.selectionManager.setImageList(this.currentImages);
            
            this.renderGallery();
            this.updateActiveAlbum('favorites');
        } catch (error) {
            console.error('加载收藏失败:', error);
            this.showError('加载收藏失败: ' + error.message);
        }
    }
    
    async handleSearch(keyword) {
        if (!keyword || keyword.trim() === '') {
            // 如果搜索框为空，重新加载当前视图
            if (this.currentAlbumId === 'favorites') {
                await this.loadFavorites();
            } else if (this.currentAlbumId) {
                await this.loadAlbumImages(this.currentAlbumId);
            } else {
                await this.loadAllImages();
            }
            return;
        }
        
        try {
            await this.searchManager.searchWithDebounce({
                keyword: keyword.trim(),
                albumId: this.currentAlbumId === 'favorites' ? null : this.currentAlbumId,
                page: 1,
                pageSize: 50
            });
        } catch (error) {
            console.error('搜索失败:', error);
            this.showError('搜索失败: ' + error.message);
        }
    }
    
    displaySearchResults(data) {
        this.currentImages = data.results || [];
        this.selectionManager.setImageList(this.currentImages);
        
        // 更新收藏缓存
        this.favoriteManager.batchUpdateCache(this.currentImages);
        
        this.renderGallery(data.keyword);
    }
    
    renderGallery(highlightKeyword = null) {
        if (!this.elements.galleryGrid) return;
        
        this.elements.galleryGrid.innerHTML = '';
        
        if (this.currentImages.length === 0) {
            this.elements.galleryGrid.innerHTML = `
                <div class="empty-state">
                    <i>📷</i>
                    <p>暂无图片</p>
                </div>
            `;
            return;
        }
        
        // 使用瀑布流布局（3列）
        const columns = [[], [], []];
        
        this.currentImages.forEach((image, index) => {
            const columnIndex = index % 3;
            columns[columnIndex].push({ image, index });
        });
        
        columns.forEach((column, colIndex) => {
            const colDiv = document.createElement('div');
            colDiv.className = 'masonry-col';
            
            column.forEach(({ image, index }) => {
                const card = this.createImageCard(image, index, highlightKeyword);
                colDiv.appendChild(card);
            });
            
            this.elements.galleryGrid.appendChild(colDiv);
        });
    }
    
    createImageCard(image, index, highlightKeyword = null) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.dataset.imageId = image.id;
        card.dataset.index = index;
        
        // 检查是否被选中
        if (this.selectionManager.isSelected(image.id)) {
            card.classList.add('selected');
        }
        
        // 文件名（可能高亮）
        let fileName = image.file_name;
        if (highlightKeyword) {
            fileName = this.searchManager.highlightKeyword(fileName, highlightKeyword);
        }
        
        // 收藏状态
        const isFavorite = this.favoriteManager.isFavorite(image.id);
        const favoriteIcon = isFavorite ? '♥' : '♡';
        const favoriteClass = isFavorite ? 'favorited' : '';
        
        card.innerHTML = `
            <div class="thumbnail-container">
                <img class="thumbnail-img lazy-image" 
                     data-src="${image.display_url}" 
                     alt="${image.file_name}">
                <div class="loading-indicator">⏳</div>
            </div>
            <div class="card-info-filename">
                <div class="file-name">${fileName}</div>
            </div>
            <div class="card-info-meta">
                <span class="file-size">${this.formatFileSize(image.size)}</span>
                <button class="favorite-btn ${favoriteClass}" data-image-id="${image.id}">
                    ${favoriteIcon}
                </button>
            </div>
        `;
        
        // 绑定事件
        card.addEventListener('click', (e) => {
            // 如果点击的是收藏按钮，不触发卡片点击
            if (e.target.classList.contains('favorite-btn')) {
                return;
            }
            
            this.handleImageCardClick(image, index, e);
        });
        
        // 收藏按钮事件
        const favoriteBtn = card.querySelector('.favorite-btn');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                await this.toggleImageFavorite(image.id);
            });
        }
        
        // 懒加载
        const img = card.querySelector('.lazy-image');
        if (img) {
            LazyLoader.observe(img);
        }
        
        return card;
    }
    
    handleImageCardClick(image, index, event) {
        if (this.selectionManager.isSelectionMode) {
            // 选择模式：切换选中状态
            this.selectionManager.handleImageClick(image.id, index, event);
        } else {
            // 普通模式：打开模态查看器
            this.modalViewer.show(image, this.currentImages, index);
        }
    }
    
    async toggleImageFavorite(imageId) {
        try {
            await this.favoriteManager.toggleFavorite(imageId);
        } catch (error) {
            console.error('切换收藏失败:', error);
            this.showError('操作失败: ' + error.message);
        }
    }
    
    updateImageFavoriteUI(imageId, isFavorite) {
        const card = document.querySelector(`.photo-card[data-image-id="${imageId}"]`);
        if (!card) return;
        
        const favoriteBtn = card.querySelector('.favorite-btn');
        if (favoriteBtn) {
            favoriteBtn.textContent = isFavorite ? '♥' : '♡';
            if (isFavorite) {
                favoriteBtn.classList.add('favorited');
            } else {
                favoriteBtn.classList.remove('favorited');
            }
        }
    }
    
    updateSelectionUI(data) {
        // 更新选中状态的卡片
        document.querySelectorAll('.photo-card').forEach(card => {
            const imageId = parseInt(card.dataset.imageId);
            if (data.selectedImages.includes(imageId)) {
                card.classList.add('selected');
            } else {
                card.classList.remove('selected');
            }
        });
        
        // 更新工具栏
        if (this.elements.selectionCount) {
            this.elements.selectionCount.textContent = data.count;
        }
        
        if (this.elements.selectionToolbar) {
            if (data.count > 0) {
                this.elements.selectionToolbar.classList.add('show');
                this.elements.selectionToolbar.classList.remove('hidden');
            } else {
                this.elements.selectionToolbar.classList.remove('show');
                this.elements.selectionToolbar.classList.add('hidden');
            }
        }
    }
    
    updateSelectionModeUI(isSelectionMode) {
        if (this.elements.selectionModeIndicator) {
            if (isSelectionMode) {
                this.elements.selectionModeIndicator.classList.remove('hidden');
            } else {
                this.elements.selectionModeIndicator.classList.add('hidden');
            }
        }
    }
    
    updateActiveAlbum(albumId) {
        // 移除所有活动状态
        document.querySelectorAll('.album-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // 添加活动状态
        if (albumId === null) {
            if (this.elements.allAlbumsBtn) {
                this.elements.allAlbumsBtn.classList.add('active');
            }
        } else if (albumId === 'favorites') {
            if (this.elements.favoritesBtn) {
                this.elements.favoritesBtn.classList.add('active');
            }
        } else {
            const albumItem = document.querySelector(`.album-item[data-album-id="${albumId}"]`);
            if (albumItem) {
                albumItem.classList.add('active');
            }
        }
    }
    
    async batchFavorite() {
        const selectedImages = this.selectionManager.getSelectedImages();
        if (selectedImages.length === 0) return;
        
        try {
            const promises = selectedImages.map(imageId => 
                this.favoriteManager.addFavorite(imageId)
            );
            
            await Promise.all(promises);
            
            this.showSuccess(`已收藏 ${selectedImages.length} 张图片`);
        } catch (error) {
            console.error('批量收藏失败:', error);
            this.showError('批量收藏失败: ' + error.message);
        }
    }
    
    async batchDelete() {
        const selectedImages = this.selectionManager.getSelectedImages();
        if (selectedImages.length === 0) return;
        
        if (!confirm(`确定要删除选中的 ${selectedImages.length} 张图片吗？`)) {
            return;
        }
        
        try {
            const promises = selectedImages.map(imageId => 
                this.apiClient.request('DELETE', `/images/${imageId}`)
            );
            
            await Promise.all(promises);
            
            this.showSuccess(`已删除 ${selectedImages.length} 张图片`);
            
            // 重新加载当前视图
            if (this.currentAlbumId === 'favorites') {
                await this.loadFavorites();
            } else if (this.currentAlbumId) {
                await this.loadAlbumImages(this.currentAlbumId);
            } else {
                await this.loadAllImages();
            }
            
            // 清空选择
            this.selectionManager.clearSelection();
        } catch (error) {
            console.error('批量删除失败:', error);
            this.showError('批量删除失败: ' + error.message);
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    showSuccess(message) {
        // 使用 Toast 通知（需要实现）
        console.log('✅', message);
        alert(message);
    }
    
    showError(message) {
        // 使用 Toast 通知（需要实现）
        console.error('❌', message);
        alert(message);
    }
}

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.galleryApp = new GalleryAppEnhanced();
});

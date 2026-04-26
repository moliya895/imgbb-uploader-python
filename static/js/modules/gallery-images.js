/**
 * Gallery Images - 图片加载和渲染
 * 
 * 负责图片的加载、渲染、排序和删除
 */

class GalleryImages {
    constructor(config, thumbnail) {
        this.config = config;
        this.thumbnail = thumbnail;
    }
    
    /**
     * 加载图片列表
     * @param {number} albumId - 相册 ID
     * @returns {Promise}
     */
    async load(albumId) {
        try {
            const response = await fetch(`/api/images?album_id=${albumId}&page=1&page_size=1000`);
            const data = await response.json();
            const images = data.data || [];
            this.render(images);
            return images;
        } catch (error) {
            console.error('加载图片失败:', error);
            throw error;
        }
    }
    
    /**
     * 加载全部图片
     * @returns {Promise}
     */
    async loadAll() {
        try {
            // 显示加载提示
            const galleryContainer = document.getElementById('gallery-container');
            if (galleryContainer) {
                galleryContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>正在加载全部图片...</p>
                    </div>
                `;
            }
            
            // 设置当前相册为 null（表示全部图片）
            this.config.currentAlbumId = null;
            
            // 更新相册列表激活状态
            document.querySelectorAll('.album-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector('.all-images-album')?.classList.add('active');
            
            // 获取所有图片（不传 album_id 参数）
            const response = await fetch('/api/images?page=1&page_size=1000');
            const data = await response.json();
            const images = data.data || [];
            const total = data.total || 0;
            
            console.log(`✓ 加载了 ${images.length}/${total} 张图片`);
            
            // 如果图片总数超过 1000，显示提示
            if (total > 1000) {
                console.warn(`⚠️ 图片总数 ${total} 超过单次加载限制 1000，仅显示前 1000 张`);
            }
            
            // 渲染图片
            if (images.length === 0) {
                if (galleryContainer) {
                    galleryContainer.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-image"></i>
                            <p>还没有任何图片</p>
                        </div>
                    `;
                }
            } else {
                this.config.allImages = images;
                this.render(images);
                
                // 如果有更多图片，显示提示
                if (total > 1000) {
                    setTimeout(() => {
                        GalleryUtils.showToast(`显示前 1000 张图片，共 ${total} 张`, 'info');
                    }, 500);
                }
            }
            
            return images;
        } catch (error) {
            console.error('加载全部图片失败:', error);
            const galleryContainer = document.getElementById('gallery-container');
            if (galleryContainer) {
                galleryContainer.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
                        <p>加载失败</p>
                        <p style="font-size: 0.9rem; opacity: 0.7;">${error.message}</p>
                    </div>
                `;
            }
            throw error;
        }
    }
    
    /**
     * 渲染图片画廊（瀑布流）
     * @param {Array} images - 图片列表
     */
    render(images) {
        const container = document.getElementById('gallery-container');
        if (!container) return;

        if (images.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-image"></i><p>该相册暂无图片</p></div>';
            return;
        }

        // 排序图片
        const sortedImages = this.sort([...images]);
        
        // 保存排序后的图片数据（用于模态框导航）
        this.config.allImages = sortedImages;

        // 创建瀑布流布局
        const colCount = parseInt(document.getElementById('colCountSlider')?.value) || 4;
        const wrapper = document.createElement('div');
        wrapper.className = 'gallery-grid';

        const columns = [];
        for (let i = 0; i < colCount; i++) {
            const col = document.createElement('div');
            col.className = 'masonry-col';
            columns.push(col);
        }

        sortedImages.forEach((img, index) => {
            const card = this.createCard(img, index);
            const colIndex = index % colCount;
            columns[colIndex].appendChild(card);
        });

        columns.forEach(col => wrapper.appendChild(col));
        container.innerHTML = '';
        container.appendChild(wrapper);
    }
    
    /**
     * 排序图片
     * @param {Array} images - 图片列表
     * @returns {Array} 排序后的图片列表
     */
    sort(images) {
        return images.sort((a, b) => {
            let comparison = 0;

            switch (this.config.sortField) {
                case 'name':
                    // 使用中文本地化排序
                    comparison = a.file_name.localeCompare(b.file_name, 'zh-CN');
                    break;
                case 'size':
                    // 按文件大小排序
                    comparison = a.size - b.size;
                    break;
                case 'date':
                    // 按上传日期排序
                    comparison = new Date(a.uploaded_at) - new Date(b.uploaded_at);
                    break;
            }

            // 根据排序方向返回结果
            return this.config.sortDirection === 'asc' ? comparison : -comparison;
        });
    }
    
    /**
     * 创建图片卡片
     * @param {Object} imgData - 图片数据
     * @param {number} index - 索引
     * @returns {HTMLElement} 图片卡片元素
     */
    createCard(imgData, index) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.dataset.imageId = imgData.id;
        card.dataset.imageIndex = index;
        
        // 修改点击事件，支持多选
        card.onclick = (e) => {
            // 如果点击的是复选框或收藏图标，不打开模态框
            if (e.target.closest('.image-checkbox') || e.target.closest('.card-favorite-icon')) {
                return;
            }
            
            // Ctrl+点击：切换选中
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                if (window.selectionManager) {
                    window.selectionManager.toggleSelection(imgData.id, index);
                }
                return;
            }
            
            // Shift+点击：范围选择
            if (e.shiftKey && window.selectionManager && window.selectionManager.lastSelectedIndex !== -1) {
                e.preventDefault();
                window.selectionManager.selectRange(window.selectionManager.lastSelectedIndex, index);
                return;
            }
            
            // 普通点击：打开模态框
            if (window.galleryModal) {
                window.galleryModal.open(imgData, index);
            }
        };

        const thumbContainer = document.createElement('div');
        thumbContainer.className = 'thumbnail-container';

        // 添加复选框
        const checkbox = document.createElement('div');
        checkbox.className = 'image-checkbox';
        checkbox.dataset.imageId = imgData.id;
        checkbox.onclick = (e) => {
            e.stopPropagation();
            if (window.selectionManager) {
                window.selectionManager.toggleSelection(imgData.id, index);
            }
        };
        thumbContainer.appendChild(checkbox);

        // 添加收藏图标
        const favoriteIcon = this.createFavoriteIcon(imgData);
        thumbContainer.appendChild(favoriteIcon);

        // 使用 Canvas 代替 img
        const canvas = document.createElement('canvas');
        canvas.className = 'thumbnail-canvas';
        canvas.dataset.src = imgData.url;
        canvas.dataset.loading = 'false';
        canvas.dataset.loaded = 'false';
        canvas.dataset.imageId = imgData.id;
        canvas.dataset.maxSize = this.config.thumbnailQuality;

        const loader = document.createElement('div');
        loader.className = 'loading-indicator hidden';
        loader.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

        // 缩略图尺寸显示
        const sizeBadge = document.createElement('div');
        sizeBadge.className = 'thumb-size-badge';
        sizeBadge.textContent = `${this.config.thumbnailQuality}px`;

        thumbContainer.appendChild(canvas);
        thumbContainer.appendChild(loader);
        thumbContainer.appendChild(sizeBadge);

        const infoName = document.createElement('div');
        infoName.className = 'card-info-filename';
        infoName.innerHTML = `<div class="file-name">${imgData.file_name}</div>`;

        const infoMeta = document.createElement('div');
        infoMeta.className = 'card-info-meta';
        infoMeta.innerHTML = `
            <span><i class="fas fa-hdd"></i> ${GalleryUtils.formatFileSize(imgData.size)}</span>
            <span><i class="far fa-calendar"></i> ${GalleryUtils.formatDate(imgData.uploaded_at)}</span>
        `;

        card.appendChild(thumbContainer);
        card.appendChild(infoName);
        card.appendChild(infoMeta);

        // 观察懒加载
        if (this.config.observer) {
            this.config.observer.observe(canvas);
        }

        return card;
    }
    
    /**
     * 创建收藏图标
     * @param {Object} imgData - 图片数据
     * @returns {HTMLElement} 收藏图标元素
     */
    createFavoriteIcon(imgData) {
        const favoriteIcon = document.createElement('div');
        favoriteIcon.className = 'card-favorite-icon';
        favoriteIcon.dataset.imageId = imgData.id;
        
        // 检查收藏状态并设置图标
        const isFavorited = (window.favoriteIntegration && window.favoriteIntegration.isFavorite(imgData.id)) || 
                           (imgData.is_favorite !== undefined && imgData.is_favorite);
        
        if (isFavorited) {
            favoriteIcon.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteIcon.classList.add('favorited');
        } else {
            favoriteIcon.innerHTML = '<i class="far fa-heart"></i>';
        }
        
        // 如果图片数据中包含收藏状态，更新缓存
        if (imgData.is_favorite !== undefined && window.favoriteIntegration) {
            window.favoriteIntegration.favoriteCache.set(imgData.id, imgData.is_favorite);
        }
        
        favoriteIcon.onclick = async (e) => {
            e.stopPropagation();
            console.log('🖱️ 点击收藏图标，图片 ID:', imgData.id);
            
            if (!window.favoriteIntegration) {
                console.error('❌ favoriteIntegration 未初始化');
                alert('收藏功能未初始化，请刷新页面');
                return;
            }
            
            try {
                await window.favoriteIntegration.toggleCardFavorite(imgData.id);
                
                // 手动更新当前图标状态和图标样式
                const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
                const heartIcon = favoriteIcon.querySelector('i');
                
                if (isFavorite) {
                    favoriteIcon.classList.add('favorited');
                    heartIcon.className = 'fas fa-heart';
                    console.log('✓ 已添加收藏');
                } else {
                    favoriteIcon.classList.remove('favorited');
                    heartIcon.className = 'far fa-heart';
                    console.log('✓ 已取消收藏');
                }
            } catch (error) {
                console.error('❌ 收藏操作失败:', error);
                alert('收藏操作失败: ' + error.message);
            }
        };
        
        return favoriteIcon;
    }
    
    /**
     * 删除图片
     * @param {Object} imageData - 图片数据
     */
    async delete(imageData) {
        try {
            const response = await fetch(`/api/images/${imageData.id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                GalleryUtils.showToast('图片已删除', 'success');
                
                // 从数组中移除
                const index = this.config.allImages.findIndex(img => img.id === imageData.id);
                if (index > -1) {
                    this.config.allImages.splice(index, 1);
                }
                
                // 重新渲染
                this.render(this.config.allImages);
                
                // 使用自动刷新管理器（3秒后刷新统计和相册列表）
                if (window.galleryAutoRefresh) {
                    window.galleryAutoRefresh.markForRefresh('albums');
                }
            } else {
                GalleryUtils.showToast('删除失败', 'error');
            }
        } catch (error) {
            console.error('删除图片失败:', error);
            GalleryUtils.showToast('删除失败', 'error');
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryImages;
}

/**
 * 收藏功能集成脚本
 * 用于在 scripts/gallery.html 中添加收藏功能
 */

// 收藏管理器
class FavoriteIntegration {
    constructor() {
        this.favoriteCache = new Map(); // 收藏状态缓存
        this.apiBaseUrl = '/api';
        this.init();
    }

    init() {
        console.log('📋 FavoriteIntegration.init() 开始');
        
        // 延迟执行 DOM 操作，确保元素已加载
        setTimeout(() => {
            try {
                // 添加收藏相册到侧边栏
                this.addFavoriteAlbum();
                
                // 在模态框中添加收藏按钮
                this.addModalFavoriteButton();
                
                console.log('✓ FavoriteIntegration UI 初始化完成');
            } catch (error) {
                console.error('❌ FavoriteIntegration UI 初始化失败:', error);
            }
        }, 100);
    }

    /**
     * 添加收藏相册到侧边栏
     */
    addFavoriteAlbum() {
        console.log('📁 尝试添加收藏相册...');
        const albumList = document.getElementById('album-list');
        if (!albumList) {
            console.warn('⚠️ 未找到 album-list 元素');
            return;
        }

        console.log('✓ 找到 album-list 元素');

        // 检查是否已存在收藏相册
        let existingFavoriteAlbum = albumList.querySelector('.favorite-album');
        if (existingFavoriteAlbum) {
            console.log('ℹ️ 收藏相册已存在，移除旧的');
            existingFavoriteAlbum.remove();
        }

        // 创建收藏相册项
        const favoriteAlbum = document.createElement('div');
        favoriteAlbum.className = 'album-item favorite-album';
        favoriteAlbum.dataset.albumId = 'favorites';
        favoriteAlbum.innerHTML = `
            <div class="album-name">
                <i class="fas fa-heart" style="color: #e74c3c; margin-right: 0.5rem;"></i>
                我的收藏
            </div>
            <div class="album-count" id="favorite-count">0 张图片</div>
        `;

        // 点击加载收藏图片
        favoriteAlbum.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🖱️ 点击了收藏相册');
            this.loadFavorites();
        });

        // 插入到列表顶部
        albumList.insertBefore(favoriteAlbum, albumList.firstChild);
        console.log('✓ 收藏相册已添加到侧边栏，事件已绑定');

        // 加载收藏数量
        this.updateFavoriteCount();
    }

    /**
     * 在模态框中添加收藏按钮（复用 HTML 中已有的按钮）
     */
    addModalFavoriteButton() {
        console.log('🖼️ 尝试添加模态框收藏按钮...');
        const modal = document.getElementById('modal');
        if (!modal) {
            console.warn('⚠️ 未找到 modal 元素');
            return;
        }

        // 检查是否已有按钮（HTML 中静态定义的）
        let favoriteBtn = document.getElementById('modalFavoriteBtn');
        
        if (favoriteBtn) {
            console.log('✓ 找到已有的模态框收藏按钮');
        } else {
            console.log('⚠️ 未找到按钮，创建新按钮');
            // 如果 HTML 中没有按钮，则动态创建
            favoriteBtn = document.createElement('button');
            favoriteBtn.id = 'modalFavoriteBtn';
            favoriteBtn.className = 'modal-favorite';
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i>';
            favoriteBtn.title = '收藏';
            modal.appendChild(favoriteBtn);
        }

        // 绑定点击事件
        favoriteBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            console.log('🖱️ 点击模态框收藏按钮');
            await this.toggleModalFavorite();
        });
        
        console.log('✓ 模态框收藏按钮已初始化');
    }

    /**
     * 切换模态框中的收藏状态
     */
    async toggleModalFavorite() {
        if (typeof currentImageIndex === 'undefined' || currentImageIndex < 0) return;
        if (typeof allImages === 'undefined' || !allImages[currentImageIndex]) return;

        const image = allImages[currentImageIndex];
        const imageId = image.id;

        await this.toggleFavorite(imageId);
    }

    /**
     * 切换卡片的收藏状态
     */
    async toggleCardFavorite(imageId) {
        await this.toggleFavorite(imageId);
    }

    /**
     * 切换收藏状态
     */
    async toggleFavorite(imageId) {
        console.log('🔄 切换收藏状态，图片 ID:', imageId);
        const isFavorite = this.isFavorite(imageId);
        console.log('当前状态:', isFavorite ? '已收藏' : '未收藏');

        try {
            if (isFavorite) {
                console.log('→ 执行移除收藏');
                await this.removeFavorite(imageId);
            } else {
                console.log('→ 执行添加收藏');
                await this.addFavorite(imageId);
            }
            console.log('✓ 收藏状态切换成功');
        } catch (error) {
            console.error('❌ 切换收藏失败:', error);
            alert('操作失败: ' + error.message);
        }
    }

    /**
     * 添加收藏
     */
    async addFavorite(imageId) {
        // 乐观更新
        this.favoriteCache.set(imageId, true);
        this.updateUI(imageId, true);

        try {
            const response = await fetch(`${this.apiBaseUrl}/images/${imageId}/favorite`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('添加收藏失败');
            }

            await this.updateFavoriteCount();
        } catch (error) {
            // 回滚
            this.favoriteCache.set(imageId, false);
            this.updateUI(imageId, false);
            throw error;
        }
    }

    /**
     * 移除收藏
     */
    async removeFavorite(imageId) {
        console.log('🗑️ 移除收藏:', imageId);
        
        // 乐观更新
        this.favoriteCache.set(imageId, false);
        this.updateUI(imageId, false);

        try {
            const response = await fetch(`${this.apiBaseUrl}/images/${imageId}/favorite`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('移除收藏失败');
            }

            console.log('✓ 收藏已移除');
            await this.updateFavoriteCount();
            
            // 如果当前在收藏相册中，移除该图片卡片
            const favoriteAlbum = document.querySelector('.favorite-album.active');
            if (favoriteAlbum) {
                console.log('🔄 当前在收藏相册，移除图片卡片');
                const card = document.querySelector(`.photo-card[data-image-id="${imageId}"]`);
                if (card) {
                    // 添加淡出动画
                    card.style.transition = 'opacity 0.3s, transform 0.3s';
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.8)';
                    
                    // 300ms 后移除元素
                    setTimeout(() => {
                        card.remove();
                        
                        // 检查是否还有图片
                        const remainingCards = document.querySelectorAll('.photo-card');
                        if (remainingCards.length === 0) {
                            const container = document.getElementById('gallery-container');
                            if (container) {
                                container.innerHTML = `
                                    <div class="empty-state">
                                        <i class="fas fa-heart-broken"></i>
                                        <p>还没有收藏任何图片</p>
                                        <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 0.5rem;">点击图片右上角的爱心图标来收藏图片</p>
                                    </div>
                                `;
                            }
                        }
                    }, 300);
                }
                
                // 更新全局图片数据
                if (window.galleryImages && window.galleryImages.config && window.galleryImages.config.allImages) {
                    window.galleryImages.config.allImages = window.galleryImages.config.allImages.filter(img => img.id !== imageId);
                }
            }
        } catch (error) {
            console.error('❌ 移除收藏失败:', error);
            // 回滚
            this.favoriteCache.set(imageId, true);
            this.updateUI(imageId, true);
            throw error;
        }
    }

    /**
     * 检查是否已收藏
     */
    isFavorite(imageId) {
        return this.favoriteCache.get(imageId) === true;
    }

    /**
     * 更新 UI
     */
    updateUI(imageId, isFavorite) {
        // 更新模态框按钮
        const modalBtn = document.getElementById('modalFavoriteBtn');
        if (modalBtn) {
            const modalIcon = modalBtn.querySelector('i');
            if (isFavorite) {
                modalBtn.classList.add('favorited');
                modalBtn.title = '取消收藏';
                if (modalIcon) modalIcon.className = 'fas fa-heart';  // 实心
            } else {
                modalBtn.classList.remove('favorited');
                modalBtn.title = '收藏';
                if (modalIcon) modalIcon.className = 'far fa-heart';  // 空心
            }
        }

        // 更新所有匹配的卡片图标（可能有多个相同图片）
        const cardIcons = document.querySelectorAll(`.card-favorite-icon[data-image-id="${imageId}"]`);
        cardIcons.forEach(cardIcon => {
            const heartIcon = cardIcon.querySelector('i');
            if (isFavorite) {
                cardIcon.classList.add('favorited');
                if (heartIcon) heartIcon.className = 'fas fa-heart';  // 实心
            } else {
                cardIcon.classList.remove('favorited');
                if (heartIcon) heartIcon.className = 'far fa-heart';  // 空心
            }
        });
    }

    /**
     * 加载收藏列表
     */
    async loadFavorites() {
        console.log('🔄 开始加载收藏列表...');
        
        try {
            // 显示加载提示
            const container = document.getElementById('gallery-container');
            if (container) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-spinner fa-spin"></i>
                        <p>正在加载收藏...</p>
                    </div>
                `;
            }

            console.log('📡 发送 API 请求...');
            // 使用分页加载，避免一次性加载过多数据
            const response = await fetch(`${this.apiBaseUrl}/images/favorites?page=1&page_size=100`);
            console.log('📡 API 响应状态:', response.status, response.statusText);
            
            if (!response.ok) {
                throw new Error(`API 返回错误: ${response.status} ${response.statusText}`);
            }

            const result = await response.json();
            console.log(`📦 API 返回数据: ${result.data?.length || 0} 张图片`);
            
            const favorites = result.data || [];
            const total = result.total || 0;
            console.log(`✓ 加载了 ${favorites.length}/${total} 张收藏图片`);

            // 批量更新缓存（性能优化）
            const cacheUpdates = new Map();
            favorites.forEach(image => {
                cacheUpdates.set(image.id, true);
            });
            this.favoriteCache = cacheUpdates;

            // 更新活动相册
            document.querySelectorAll('.album-item').forEach(item => {
                item.classList.remove('active');
            });
            document.querySelector('.favorite-album')?.classList.add('active');
            console.log('✓ 收藏相册已激活');

            // 显示提示或渲染图片
            if (favorites.length === 0) {
                console.log('ℹ️ 没有收藏的图片');
                if (container) {
                    container.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-heart-broken"></i>
                            <p>还没有收藏任何图片</p>
                            <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 0.5rem;">点击图片右上角的爱心图标来收藏图片</p>
                        </div>
                    `;
                }
            } else {
                console.log('🖼️ 开始渲染收藏图片...');
                // 更新全局变量并渲染
                if (typeof window.allImages !== 'undefined') {
                    window.allImages = favorites;
                }
                
                // 使用 requestAnimationFrame 优化渲染性能
                requestAnimationFrame(() => {
                    // 尝试多种方式调用 renderGallery
                    if (typeof window.renderGallery === 'function') {
                        window.renderGallery(favorites);
                        console.log('✓ 收藏图片渲染完成（通过 window.renderGallery）');
                    } else if (typeof renderGallery === 'function') {
                        renderGallery(favorites);
                        console.log('✓ 收藏图片渲染完成（通过 renderGallery）');
                    } else if (window.galleryImages && typeof window.galleryImages.render === 'function') {
                        window.galleryImages.render(favorites);
                        console.log('✓ 收藏图片渲染完成（通过 galleryImages.render）');
                    } else {
                        // 手动渲染
                        console.warn('⚠️ renderGallery 函数不存在，尝试手动渲染');
                        this.manualRenderGallery(favorites);
                    }
                });
                
                // 如果有更多收藏，显示提示
                if (total > 100) {
                    setTimeout(() => {
                        if (typeof GalleryUtils !== 'undefined' && GalleryUtils.showToast) {
                            GalleryUtils.showToast(`显示前 100 张收藏，共 ${total} 张`, 'info');
                        }
                    }, 500);
                }
            }
        } catch (error) {
            console.error('❌ 加载收藏失败:', error);
            console.error('错误堆栈:', error.stack);
            
            // 显示错误提示
            const container = document.getElementById('gallery-container');
            if (container) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
                        <p>加载收藏失败</p>
                        <p style="font-size: 0.9rem; opacity: 0.7;">${error.message}</p>
                    </div>
                `;
            }
        }
    }

    /**
     * 更新收藏数量
     */
    async updateFavoriteCount() {
        try {
            const response = await fetch(`${this.apiBaseUrl}/images/favorites?page=1&page_size=1`);
            if (!response.ok) return;

            const result = await response.json();
            const count = result.total || 0;

            const countElement = document.getElementById('favorite-count');
            if (countElement) {
                countElement.textContent = `${count} 张图片`;
            }
        } catch (error) {
            console.error('更新收藏数量失败:', error);
        }
    }

    /**
     * 批量更新缓存
     */
    batchUpdateCache(images) {
        if (!Array.isArray(images)) return;

        images.forEach(image => {
            if (image && image.id !== undefined && image.is_favorite !== undefined) {
                this.favoriteCache.set(image.id, image.is_favorite);
            }
        });
    }

    /**
     * 手动渲染图片画廊（备用方案）
     */
    manualRenderGallery(images) {
        console.log('🔧 使用手动渲染方法');
        const container = document.getElementById('gallery-container');
        if (!container) {
            console.error('❌ 未找到 gallery-container');
            return;
        }

        // 创建网格容器
        const gridContainer = document.createElement('div');
        gridContainer.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 15px; padding: 20px;';

        // 为每张图片创建卡片
        images.forEach((img, index) => {
            const card = document.createElement('div');
            card.className = 'photo-card';
            card.dataset.imageId = img.id;
            card.dataset.imageIndex = index;
            card.style.cssText = 'background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); cursor: pointer;';

            // 图片容器
            const imgContainer = document.createElement('div');
            imgContainer.style.cssText = 'position: relative; padding-bottom: 100%; background: #f8f9fa;';

            // 图片
            const imgElement = document.createElement('img');
            imgElement.src = img.url;
            imgElement.alt = img.file_name;
            imgElement.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;';
            imgElement.loading = 'lazy';

            // 收藏图标
            const favoriteIcon = document.createElement('div');
            favoriteIcon.className = 'card-favorite-icon favorited';
            favoriteIcon.dataset.imageId = img.id;
            favoriteIcon.style.cssText = 'position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; background: rgba(231, 76, 60, 0.9); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 14px; cursor: pointer; z-index: 10;';
            favoriteIcon.innerHTML = '<i class="fas fa-heart"></i>';

            // 收藏图标点击事件
            favoriteIcon.onclick = async (e) => {
                e.stopPropagation();
                await this.toggleFavorite(img.id);
            };

            // 文件名
            const nameContainer = document.createElement('div');
            nameContainer.style.cssText = 'padding: 12px;';
            const nameText = document.createElement('div');
            nameText.style.cssText = 'font-weight: 600; font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;';
            nameText.textContent = img.file_name;
            nameContainer.appendChild(nameText);

            // 组装卡片
            imgContainer.appendChild(imgElement);
            imgContainer.appendChild(favoriteIcon);
            card.appendChild(imgContainer);
            card.appendChild(nameContainer);

            // 卡片点击事件 - 打开模态框
            card.onclick = (e) => {
                // 如果点击的是收藏图标，不打开模态框
                if (e.target.closest('.card-favorite-icon')) {
                    return;
                }

                // 打开模态框
                if (window.galleryModal) {
                    console.log('🖼️ 打开模态框，图片索引:', index);
                    window.galleryModal.open(img, index);
                } else {
                    console.warn('⚠️ galleryModal 不存在');
                }
            };

            gridContainer.appendChild(card);
        });

        // 清空容器并添加网格
        container.innerHTML = '';
        container.appendChild(gridContainer);

        // 保存图片数据到全局变量（供模态框导航使用）
        if (window.galleryImages && window.galleryImages.config) {
            window.galleryImages.config.allImages = images;
        }

        console.log('✓ 手动渲染完成，已绑定点击事件');
    }
}

// 初始化收藏功能
(function() {
    console.log('🔄 开始加载收藏功能...');
    console.log('document.readyState:', document.readyState);
    
    function initFavoriteIntegration() {
        try {
            console.log('🔧 正在初始化 FavoriteIntegration...');
            window.favoriteIntegration = new FavoriteIntegration();
            console.log('✓ FavoriteIntegration 已初始化');
            console.log('window.favoriteIntegration:', window.favoriteIntegration);
            console.log('可用方法:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.favoriteIntegration)));
            
            // 重新绑定模态框收藏按钮
            if (typeof window.rebindFavoriteButton === 'function') {
                window.rebindFavoriteButton();
                console.log('✓ 模态框收藏按钮已重新绑定');
            }
        } catch (error) {
            console.error('❌ FavoriteIntegration 初始化失败:', error);
            console.error('错误堆栈:', error.stack);
        }
    }
    
    // 等待 DOM 加载完成
    if (document.readyState === 'loading') {
        console.log('⏳ 等待 DOM 加载完成...');
        document.addEventListener('DOMContentLoaded', initFavoriteIntegration);
    } else {
        console.log('✓ DOM 已加载，立即初始化');
        initFavoriteIntegration();
    }
})();

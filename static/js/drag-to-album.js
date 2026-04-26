/**
 * DragToAlbum - 拖拽图片到相册功能
 * 
 * 支持将选中的图片拖拽到侧边栏的相册上，实现快速移动
 */

class DragToAlbum {
    constructor(selectionManager, batchOperations) {
        this.selectionManager = selectionManager;
        this.batchOperations = batchOperations;
        this.draggedImages = [];
        this.dragPreview = null;
        this.init();
    }

    /**
     * 初始化拖拽功能
     */
    init() {
        console.log('🎯 初始化拖拽到相册功能...');
        this.setupDragHandlers();
        this.setupDropZones();
        
        // 监听图片渲染事件
        this.observeImageCards();
    }

    /**
     * 观察图片卡片的添加，自动启用拖拽
     */
    observeImageCards() {
        // 使用 MutationObserver 监听 DOM 变化
        const galleryContainer = document.getElementById('gallery-container');
        if (!galleryContainer) {
            console.warn('⚠️ 未找到 gallery-container');
            return;
        }

        const observer = new MutationObserver((mutations) => {
            let hasNewCards = false;
            mutations.forEach((mutation) => {
                if (mutation.addedNodes.length > 0) {
                    mutation.addedNodes.forEach((node) => {
                        if (node.classList && node.classList.contains('photo-card')) {
                            hasNewCards = true;
                        } else if (node.querySelectorAll) {
                            const cards = node.querySelectorAll('.photo-card');
                            if (cards.length > 0) {
                                hasNewCards = true;
                            }
                        }
                    });
                }
            });

            if (hasNewCards) {
                console.log('🎯 检测到新图片卡片，启用拖拽...');
                this.enableDraggable();
            }
        });

        observer.observe(galleryContainer, {
            childList: true,
            subtree: true
        });

        console.log('✓ 图片卡片观察器已启动');
    }

    /**
     * 设置拖拽处理器
     */
    setupDragHandlers() {
        // 监听图片卡片的拖拽开始
        document.addEventListener('dragstart', (e) => {
            const card = e.target.closest('.photo-card');
            if (!card) return;

            const imageId = parseInt(card.dataset.imageId);
            const imageIndex = parseInt(card.dataset.imageIndex);

            // 如果拖拽的图片未选中，先选中它
            if (!this.selectionManager.isSelected(imageId)) {
                this.selectionManager.selectSingle(imageId, imageIndex);
            }

            // 获取所有选中的图片
            this.draggedImages = Array.from(this.selectionManager.selectedImages);

            // 设置拖拽数据
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', JSON.stringify(this.draggedImages));

            // 创建拖拽预览
            this.createDragPreview(e, this.draggedImages.length);

            // 添加拖拽样式
            card.classList.add('dragging');
            console.log(`🎯 开始拖拽 ${this.draggedImages.length} 张图片`);
        });

        // 拖拽结束
        document.addEventListener('dragend', (e) => {
            const card = e.target.closest('.photo-card');
            if (card) {
                card.classList.remove('dragging');
            }

            // 移除拖拽预览
            if (this.dragPreview) {
                this.dragPreview.remove();
                this.dragPreview = null;
            }

            // 移除所有高亮
            document.querySelectorAll('.album-item.drag-over').forEach(item => {
                item.classList.remove('drag-over');
            });

            console.log('🎯 拖拽结束');
        });
    }

    /**
     * 设置放置区域（相册列表）
     */
    setupDropZones() {
        const albumList = document.getElementById('album-list');
        if (!albumList) {
            console.warn('⚠️ 未找到相册列表元素');
            return;
        }

        console.log('✓ 设置拖拽放置区域:', albumList);

        // 使用事件委托处理所有相册项
        albumList.addEventListener('dragover', (e) => {
            const albumItem = e.target.closest('.album-item');
            if (!albumItem) return;

            // 排除特殊相册（收藏、全部图片）
            if (albumItem.classList.contains('favorite-album') || 
                albumItem.classList.contains('all-images-album')) {
                return;
            }

            e.preventDefault();
            e.stopPropagation();
            e.dataTransfer.dropEffect = 'move';

            // 添加高亮效果
            albumItem.classList.add('drag-over');
        }, true); // 使用捕获阶段

        albumList.addEventListener('dragenter', (e) => {
            const albumItem = e.target.closest('.album-item');
            if (!albumItem) return;

            // 排除特殊相册
            if (albumItem.classList.contains('favorite-album') || 
                albumItem.classList.contains('all-images-album')) {
                return;
            }

            e.preventDefault();
            e.stopPropagation();
        }, true);

        albumList.addEventListener('dragleave', (e) => {
            const albumItem = e.target.closest('.album-item');
            if (!albumItem) return;

            // 只有当离开整个相册项时才移除高亮
            if (!albumItem.contains(e.relatedTarget)) {
                albumItem.classList.remove('drag-over');
            }
        });

        albumList.addEventListener('drop', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            console.log('🎯 Drop 事件触发:', e.target);

            const albumItem = e.target.closest('.album-item');
            if (!albumItem) {
                console.warn('⚠️ 未找到相册元素');
                return;
            }

            console.log('🎯 目标相册元素:', albumItem);

            // 排除特殊相册
            if (albumItem.classList.contains('favorite-album') || 
                albumItem.classList.contains('all-images-album')) {
                console.warn('⚠️ 不能拖拽到特殊相册');
                return;
            }

            // 移除高亮
            albumItem.classList.remove('drag-over');

            // 获取目标相册 ID
            const targetAlbumId = parseInt(albumItem.dataset.albumId);
            const targetAlbumName = albumItem.dataset.albumName || '未知相册';

            console.log('🎯 目标相册 ID:', targetAlbumId);
            console.log('🎯 目标相册名称:', targetAlbumName);

            if (!targetAlbumId || isNaN(targetAlbumId)) {
                console.error('❌ 无效的相册 ID:', albumItem.dataset.albumId);
                return;
            }

            console.log(`🎯 拖拽到相册: ${targetAlbumName} (ID: ${targetAlbumId})`);
            console.log(`🎯 拖拽的图片: ${this.draggedImages.length} 张`);

            // 执行移动操作
            await this.moveImagesToAlbum(this.draggedImages, targetAlbumId, targetAlbumName);
        }, true); // 使用捕获阶段
    }

    /**
     * 移动图片到相册
     * @param {Array<number>} imageIds - 图片 ID 列表
     * @param {number} targetAlbumId - 目标相册 ID
     * @param {string} targetAlbumName - 目标相册名称
     */
    async moveImagesToAlbum(imageIds, targetAlbumId, targetAlbumName) {
        if (!imageIds || imageIds.length === 0) {
            console.warn('⚠️ 没有要移动的图片');
            return;
        }

        try {
            // 显示确认对话框
            const confirmed = confirm(
                `确定要将 ${imageIds.length} 张图片移动到相册"${targetAlbumName}"吗？\n\n` +
                `图片将从当前相册中移除。`
            );

            if (!confirmed) {
                console.log('ℹ️ 用户取消了移动操作');
                return;
            }

            // 显示加载提示
            if (typeof GalleryUtils !== 'undefined' && GalleryUtils.showToast) {
                GalleryUtils.showToast(`正在移动 ${imageIds.length} 张图片...`, 'info');
            }

            // 调用批量移动 API
            const result = await this.batchOperations.batchMove(imageIds, targetAlbumId);

            if (result && !result.cancelled) {
                console.log('✓ 移动成功');
                
                // 显示成功提示
                if (typeof GalleryUtils !== 'undefined' && GalleryUtils.showToast) {
                    GalleryUtils.showToast(
                        `成功移动 ${result.success?.length || imageIds.length} 张图片到"${targetAlbumName}"`, 
                        'success'
                    );
                }

                // 刷新当前视图
                this.refreshCurrentView();
            }
        } catch (error) {
            console.error('❌ 移动图片失败:', error);
            
            if (typeof GalleryUtils !== 'undefined' && GalleryUtils.showToast) {
                GalleryUtils.showToast('移动失败: ' + error.message, 'error');
            } else {
                alert('移动失败: ' + error.message);
            }
        }
    }

    /**
     * 创建拖拽预览
     * @param {DragEvent} e - 拖拽事件
     * @param {number} count - 图片数量
     */
    createDragPreview(e, count) {
        // 创建预览元素
        this.dragPreview = document.createElement('div');
        this.dragPreview.className = 'drag-preview';
        this.dragPreview.innerHTML = `
            <div class="drag-preview-content">
                <i class="fas fa-images"></i>
                <span>${count} 张图片</span>
            </div>
        `;
        this.dragPreview.style.cssText = `
            position: fixed;
            top: -1000px;
            left: -1000px;
            background: rgba(102, 126, 234, 0.9);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            pointer-events: none;
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 8px;
        `;

        document.body.appendChild(this.dragPreview);

        // 设置为拖拽图像
        if (e.dataTransfer.setDragImage) {
            e.dataTransfer.setDragImage(this.dragPreview, 0, 0);
        }
    }

    /**
     * 刷新当前视图
     */
    refreshCurrentView() {
        // 触发刷新事件
        const event = new CustomEvent('dragMoveCompleted');
        document.dispatchEvent(event);

        // 如果有 galleryImages，重新加载当前视图
        if (window.galleryImages) {
            const currentAlbumId = window.galleryImages.config?.currentAlbumId;
            if (currentAlbumId !== undefined) {
                if (currentAlbumId === null) {
                    window.galleryImages.loadAll();
                } else {
                    window.galleryImages.load(currentAlbumId);
                }
            }
        }

        // 刷新相册列表
        if (window.galleryAlbums) {
            window.galleryAlbums.load();
        }
    }

    /**
     * 启用图片卡片的可拖拽属性
     */
    enableDraggable() {
        const cards = document.querySelectorAll('.photo-card');
        console.log(`🎯 启用 ${cards.length} 张图片的拖拽功能`);
        
        cards.forEach(card => {
            if (!card.hasAttribute('draggable')) {
                card.setAttribute('draggable', 'true');
                card.style.cursor = 'grab';
            }
        });
        
        if (cards.length > 0) {
            console.log('✓ 拖拽功能已启用');
        }
    }

    /**
     * 禁用图片卡片的可拖拽属性
     */
    disableDraggable() {
        const cards = document.querySelectorAll('.photo-card');
        console.log(`🎯 禁用 ${cards.length} 张图片的拖拽功能`);
        
        cards.forEach(card => {
            card.removeAttribute('draggable');
            card.style.cursor = '';
        });
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DragToAlbum;
}

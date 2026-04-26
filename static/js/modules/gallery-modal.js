/**
 * Gallery Modal - 模态框图片查看器
 * 
 * 高性能的图片查看器，支持缩放、拖拽、导航和收藏
 */

class GalleryModal {
    constructor(config) {
        this.config = config;
        this.modal = null;
        this.modalContent = null;
        this.modalImage = null;
        this.viewer = null;
        
        this.init();
    }
    
    /**
     * 初始化模态框
     */
    init() {
        this.modal = document.getElementById('modal');
        this.modalContent = document.getElementById('modalContent');
        this.modalImage = document.getElementById('modalImage');
        
        if (!this.modal || !this.modalContent || !this.modalImage) {
            console.error('[GalleryModal] 模态框元素未找到');
            return;
        }
        
        // 初始化高性能查看器
        this.viewer = new HighPerformanceModalViewer(this.modalContent, this.modalImage, this.modal);
        
        // 绑定事件
        this.bindEvents();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 点击背景关闭
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // 键盘导航
        document.addEventListener('keydown', (e) => {
            if (!this.modal.classList.contains('active')) return;
            
            if (e.key === 'Escape') {
                this.close();
            } else if (e.key === 'ArrowLeft') {
                this.prev();
            } else if (e.key === 'ArrowRight') {
                this.next();
            } else if (e.key === ' ' || e.key === 'Spacebar') {
                // 空格键切换收藏
                e.preventDefault();
                this.toggleFavorite();
            }
        });
        
        // 设置收藏按钮
        this.setupFavoriteButton();
    }
    
    /**
     * 设置收藏按钮
     */
    setupFavoriteButton() {
        const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');
        if (modalFavoriteBtn) {
            // 移除旧的事件监听器（如果存在）
            const newBtn = modalFavoriteBtn.cloneNode(true);
            modalFavoriteBtn.parentNode.replaceChild(newBtn, modalFavoriteBtn);
            
            // 添加新的事件监听器
            newBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                await this.toggleFavorite();
            });
            
            console.log('[GalleryModal] 收藏按钮事件已绑定');
        }
    }
    
    /**
     * 切换收藏状态
     */
    async toggleFavorite() {
        if (this.config.currentImageIndex < 0 || 
            this.config.currentImageIndex >= this.config.allImages.length) {
            return;
        }
        
        if (!window.favoriteIntegration) {
            console.error('❌ favoriteIntegration 未初始化');
            return;
        }
        
        const imgData = this.config.allImages[this.config.currentImageIndex];
        console.log('🔑 切换收藏，图片 ID:', imgData.id);
        
        try {
            await window.favoriteIntegration.toggleCardFavorite(imgData.id);
            const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
            
            // 更新模态框收藏按钮
            this.updateFavoriteButton(isFavorite);
            
            // 更新图片卡片收藏图标
            this.updateCardFavoriteIcon(imgData.id, isFavorite);
            
            console.log('✓ 收藏状态已更新:', isFavorite ? '已收藏' : '未收藏');
            
            // 使用自动刷新管理器（3秒后刷新相册列表，因为收藏相册的图片数量会变化）
            if (window.galleryAutoRefresh) {
                window.galleryAutoRefresh.markForRefresh('albums');
            }
        } catch (error) {
            console.error('❌ 收藏操作失败:', error);
        }
    }
    
    /**
     * 更新收藏按钮状态
     * @param {boolean} isFavorite - 是否已收藏
     */
    updateFavoriteButton(isFavorite) {
        const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');
        if (modalFavoriteBtn) {
            const modalIcon = modalFavoriteBtn.querySelector('i');
            if (isFavorite) {
                modalFavoriteBtn.classList.add('favorited');
                modalFavoriteBtn.title = '取消收藏';
                if (modalIcon) modalIcon.className = 'fas fa-heart';
            } else {
                modalFavoriteBtn.classList.remove('favorited');
                modalFavoriteBtn.title = '收藏';
                if (modalIcon) modalIcon.className = 'far fa-heart';
            }
        }
    }
    
    /**
     * 更新图片卡片收藏图标
     * @param {number} imageId - 图片 ID
     * @param {boolean} isFavorite - 是否已收藏
     */
    updateCardFavoriteIcon(imageId, isFavorite) {
        const cardIcon = document.querySelector(`.card-favorite-icon[data-image-id="${imageId}"]`);
        if (cardIcon) {
            const heartIcon = cardIcon.querySelector('i');
            if (isFavorite) {
                cardIcon.classList.add('favorited');
                if (heartIcon) heartIcon.className = 'fas fa-heart';
            } else {
                cardIcon.classList.remove('favorited');
                if (heartIcon) heartIcon.className = 'far fa-heart';
            }
        }
    }
    
    /**
     * 打开模态框
     * @param {Object} imgData - 图片数据
     * @param {number} index - 图片索引
     */
    open(imgData, index) {
        const modalInfo = document.getElementById('modalInfo');
        const modalLoader = document.getElementById('modalLoader');

        this.config.currentImageIndex = index;
        window.currentModalImage = imgData;
        console.log('📷 打开模态框，图片 ID:', imgData.id);
        
        this.modal.classList.add('active');
        if (modalLoader) modalLoader.classList.remove('hidden');
        
        // 重置变换
        if (this.viewer) this.viewer.reset();

        // 显示图片信息
        if (modalInfo) {
            modalInfo.innerHTML = `
                <div>${imgData.file_name}</div>
                <div style="font-size: 12px; opacity: 0.8; margin-top: 4px;">
                    ${GalleryUtils.formatFileSize(imgData.size)} · 
                    ${GalleryUtils.formatDate(imgData.uploaded_at)} · 
                    ${index + 1}/${this.config.allImages.length}
                </div>
            `;
        }

        // 更新收藏按钮状态
        if (window.favoriteIntegration) {
            const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
            this.updateFavoriteButton(isFavorite);
        }

        // 加载图片
        this.modalImage.src = imgData.url;
        this.modalImage.onload = () => {
            if (modalLoader) modalLoader.classList.add('hidden');
        };
    }
    
    /**
     * 关闭模态框
     */
    close() {
        this.modal.classList.remove('active');
        this.config.currentImageIndex = -1;
        window.currentModalImage = null;
        console.log('❌ 关闭模态框');
    }
    
    /**
     * 上一张图片
     */
    prev() {
        if (this.config.currentImageIndex > 0) {
            this.open(
                this.config.allImages[this.config.currentImageIndex - 1], 
                this.config.currentImageIndex - 1
            );
        }
    }
    
    /**
     * 下一张图片
     */
    next() {
        if (this.config.currentImageIndex < this.config.allImages.length - 1) {
            this.open(
                this.config.allImages[this.config.currentImageIndex + 1], 
                this.config.currentImageIndex + 1
            );
        }
    }
}

/**
 * 高性能模态查看器
 */
class HighPerformanceModalViewer {
    constructor(modalContent, modalImage, modal) {
        this.modalContent = modalContent;
        this.modalImage = modalImage;
        this.modal = modal;
        
        // 状态管理
        this.scale = 1;
        this.translateX = 0;
        this.translateY = 0;
        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;
        
        // 性能优化：RAF 标志
        this.rafId = null;
        this.needsUpdate = false;
        this.wheelTimeout = null;
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.startRenderLoop();
    }
    
    bindEvents() {
        // 鼠标拖动
        this.modalContent.addEventListener('mousedown', (e) => this.onMouseDown(e));
        document.addEventListener('mousemove', (e) => this.onMouseMove(e));
        document.addEventListener('mouseup', (e) => this.onMouseUp(e));
        
        // 触摸支持（移动端）
        this.modalContent.addEventListener('touchstart', (e) => this.onTouchStart(e), { passive: false });
        this.modalContent.addEventListener('touchmove', (e) => this.onTouchMove(e), { passive: false });
        this.modalContent.addEventListener('touchend', (e) => this.onTouchEnd(e));
        
        // 滚轮事件
        this.modal.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
        
        // 双击重置
        this.modalContent.addEventListener('dblclick', () => this.reset());
    }
    
    startRenderLoop() {
        const render = () => {
            if (this.needsUpdate) {
                this.updateTransform();
                this.needsUpdate = false;
            }
            this.rafId = requestAnimationFrame(render);
        };
        render();
    }
    
    updateTransform() {
        const transform = `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`;
        this.modalContent.style.transform = transform;
    }
    
    requestUpdate() {
        this.needsUpdate = true;
    }
    
    onMouseDown(e) {
        if (e.button !== 0) return;
        this.isDragging = true;
        this.startX = e.clientX - this.translateX;
        this.startY = e.clientY - this.translateY;
        this.modal.style.cursor = 'grabbing';
        e.preventDefault();
    }
    
    onMouseMove(e) {
        if (!this.isDragging) return;
        this.translateX = e.clientX - this.startX;
        this.translateY = e.clientY - this.startY;
        this.requestUpdate();
    }
    
    onMouseUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.modal.style.cursor = '';
    }
    
    onTouchStart(e) {
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            this.isDragging = true;
            this.startX = touch.clientX - this.translateX;
            this.startY = touch.clientY - this.translateY;
            e.preventDefault();
        }
    }
    
    onTouchMove(e) {
        if (this.isDragging && e.touches.length === 1) {
            const touch = e.touches[0];
            this.translateX = touch.clientX - this.startX;
            this.translateY = touch.clientY - this.startY;
            this.requestUpdate();
            e.preventDefault();
        }
    }
    
    onTouchEnd(e) {
        this.isDragging = false;
    }
    
    onWheel(e) {
        if (!this.modal.classList.contains('active')) return;
        e.preventDefault();
        
        // Ctrl+滚轮：缩放
        if (e.ctrlKey) {
            const delta = e.deltaY > 0 ? -1 : 1;
            const ratio = 1 + delta * 0.15;
            const newScale = this.scale * ratio;
            
            if (newScale < 0.1 || newScale > 10) return;
            
            this.scale = newScale;
            this.requestUpdate();
        } else {
            // 普通滚轮：导航（防抖）
            if (this.wheelTimeout) {
                clearTimeout(this.wheelTimeout);
            }
            
            this.wheelTimeout = setTimeout(() => {
                if (e.deltaY < 0) {
                    if (window.galleryModal) window.galleryModal.prev();
                } else if (e.deltaY > 0) {
                    if (window.galleryModal) window.galleryModal.next();
                }
            }, 100);
        }
    }
    
    reset() {
        this.scale = 1;
        this.translateX = 0;
        this.translateY = 0;
        this.requestUpdate();
    }
    
    destroy() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryModal;
}

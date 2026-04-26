/**
 * ModalViewer - 增强的模态查看器
 * 
 * 功能：
 * - 双击重置缩放和位置
 * - Ctrl+滚轮缩放（以鼠标位置为中心）
 * - 流畅的拖拽功能
 * - 智能拖拽控制（缩放>100%时启用）
 * - 图片导航（上一张/下一张）
 */

class ModalViewer {
    constructor(options = {}) {
        // 容器和图片元素
        this.container = null;
        this.imageElement = null;
        this.currentImage = null;
        
        // 图片列表和索引
        this.imageList = [];
        this.currentIndex = 0;
        
        // 变换状态
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        
        // 拖拽状态
        this.isDragging = false;
        this.isDraggingEnabled = false;
        this.lastPointerPosition = { x: 0, y: 0 };
        
        // 动画和性能优化
        this.animationId = null;
        this.rafId = null;
        this.needsUpdate = false;
        this.pendingTransform = null;
        
        // 任务 15.4: 滚轮防抖
        this.wheelTimeout = null;
        
        // 配置
        this.config = {
            minScale: 0.1,
            maxScale: 5.0,
            zoomStep: 0.1,
            resetOnDoubleClick: true,
            enableDrag: true,
            enableZoom: true,
            ...options
        };
        
        // 初始化
        this.init();
        
        // 启动渲染循环
        this.startRenderLoop();
    }
    
    /**
     * 初始化模态查看器
     */
    init() {
        // 创建模态框容器（如果不存在）
        this.createModalContainer();
        
        // 绑定事件
        this.bindEvents();
    }
    
    /**
     * 创建模态框容器
     * 任务 14.1: 在 ModalViewer.createModalContainer() 中添加爱心按钮 HTML
     */
    createModalContainer() {
        // 检查是否已存在
        let modal = document.getElementById('enhanced-modal-viewer');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'enhanced-modal-viewer';
            modal.className = 'modal-viewer';
            modal.innerHTML = `
                <div class="modal-backdrop"></div>
                <div class="modal-content">
                    <button class="modal-close" aria-label="关闭">&times;</button>
                    <button class="modal-favorite" aria-label="收藏">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="modal-prev" aria-label="上一张">&lt;</button>
                    <button class="modal-next" aria-label="下一张">&gt;</button>
                    <div class="modal-image-container">
                        <img class="modal-image" alt="查看图片">
                    </div>
                    <div class="modal-info">
                        <span class="modal-counter"></span>
                        <span class="modal-zoom-level"></span>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
        }
        
        this.container = modal;
        this.imageElement = modal.querySelector('.modal-image');
    }
    
    /**
     * 绑定事件
     * 任务 14.2: 实现 bindFavoriteButton() 方法
     */
    bindEvents() {
        if (!this.container) return;
        
        // 关闭按钮
        const closeBtn = this.container.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }
        
        // 背景点击关闭
        const backdrop = this.container.querySelector('.modal-backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => this.hide());
        }
        
        // 导航按钮
        const prevBtn = this.container.querySelector('.modal-prev');
        const nextBtn = this.container.querySelector('.modal-next');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousImage());
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextImage());
        }
        
        // 任务 14.2: 绑定收藏按钮事件
        this.bindFavoriteButton();
        
        // 图片事件
        if (this.imageElement) {
            // 双击重置
            this.imageElement.addEventListener('dblclick', (e) => this.handleDoubleClick(e));
            
            // 滚轮缩放
            this.imageElement.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
            
            // 拖拽事件
            this.imageElement.addEventListener('pointerdown', (e) => this.handlePointerDown(e));
            this.imageElement.addEventListener('pointermove', (e) => this.handlePointerMove(e));
            this.imageElement.addEventListener('pointerup', (e) => this.handlePointerUp(e));
            this.imageElement.addEventListener('pointercancel', (e) => this.handlePointerUp(e));
        }
    }
    
    /**
     * 任务 14.2: 绑定收藏按钮事件
     */
    bindFavoriteButton() {
        const favoriteBtn = this.container.querySelector('.modal-favorite');
        if (favoriteBtn) {
            favoriteBtn.addEventListener('click', () => {
                this.toggleFavorite();
            });
        }
    }
    
    /**
     * 任务 14.3: 切换收藏状态
     */
    async toggleFavorite() {
        if (!this.currentImage || !this.currentImage.id) {
            console.warn('当前图片无效，无法切换收藏状态');
            return;
        }
        
        // 检查 favoriteManager 是否存在
        if (typeof favoriteManager === 'undefined') {
            console.error('FavoriteManager 未初始化');
            alert('收藏功能未初始化');
            return;
        }
        
        try {
            const imageId = this.currentImage.id;
            const isFavorite = await favoriteManager.toggleFavorite(imageId);
            
            // 任务 14.4: 更新按钮状态
            this.updateFavoriteButton(isFavorite);
            
            // 更新当前图片的收藏状态
            this.currentImage.is_favorite = isFavorite;
        } catch (error) {
            console.error('切换收藏状态失败:', error);
            alert('操作失败: ' + error.message);
        }
    }
    
    /**
     * 任务 14.4: 更新收藏按钮状态
     * @param {boolean} isFavorite - 是否已收藏
     */
    updateFavoriteButton(isFavorite) {
        const favoriteBtn = this.container.querySelector('.modal-favorite');
        if (favoriteBtn) {
            const heartIcon = favoriteBtn.querySelector('i');
            
            if (isFavorite) {
                favoriteBtn.classList.add('favorited');
                favoriteBtn.title = '取消收藏';
                if (heartIcon) {
                    heartIcon.className = 'fas fa-heart'; // 实心
                }
            } else {
                favoriteBtn.classList.remove('favorited');
                favoriteBtn.title = '收藏';
                if (heartIcon) {
                    heartIcon.className = 'far fa-heart'; // 空心
                }
            }
        }
    }
    
    /**
     * 显示模态框
     * 任务 14.7: 在打开 Modal 时加载收藏状态
     * 任务 15.7: 添加平滑过渡动画
     * @param {Object} imageData - 图片数据
     * @param {Array} imageList - 图片列表
     * @param {number} currentIndex - 当前索引
     */
    show(imageData, imageList = [], currentIndex = 0) {
        if (!imageData) return;
        
        this.currentImage = imageData;
        this.imageList = imageList;
        this.currentIndex = currentIndex;
        
        // 重置变换
        this.resetTransform();
        
        // 任务 15.7: 添加淡出效果
        if (this.imageElement) {
            // 如果图片已经加载，先淡出
            if (this.imageElement.src) {
                this.imageElement.classList.add('fade-out');
                
                // 等待淡出动画完成后再切换图片
                setTimeout(() => {
                    this.loadImage(imageData);
                }, 150); // 淡出动画时长的一半
            } else {
                // 首次加载，直接显示
                this.loadImage(imageData);
            }
        }
        
        // 任务 14.7: 加载并更新收藏状态
        this.loadFavoriteStatus();
        
        // 更新计数器
        this.updateCounter();
        
        // 显示模态框
        if (this.container) {
            this.container.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }
    
    /**
     * 任务 15.7: 加载图片并添加淡入效果
     * @param {Object} imageData - 图片数据
     */
    loadImage(imageData) {
        if (!this.imageElement) return;
        
        // 移除淡出类
        this.imageElement.classList.remove('fade-out');
        
        // 设置图片源
        const imageUrl = imageData.url || imageData.display_url || imageData.src;
        
        // 如果图片已经加载过，直接显示
        if (this.imageElement.src === imageUrl) {
            this.imageElement.classList.add('fade-in');
            return;
        }
        
        // 加载新图片
        this.imageElement.src = imageUrl;
        this.imageElement.alt = imageData.title || imageData.name || '图片';
        
        // 图片加载完成后淡入
        this.imageElement.onload = () => {
            this.imageElement.classList.add('fade-in');
        };
    }
    
    /**
     * 任务 14.7: 加载收藏状态
     */
    loadFavoriteStatus() {
        if (!this.currentImage || !this.currentImage.id) {
            return;
        }
        
        // 检查 favoriteManager 是否存在
        if (typeof favoriteManager === 'undefined') {
            console.warn('FavoriteManager 未初始化');
            return;
        }
        
        // 从缓存中获取收藏状态
        const isFavorite = favoriteManager.isFavorite(this.currentImage.id);
        
        // 如果图片数据中有 is_favorite 字段，使用它
        if (this.currentImage.is_favorite !== undefined) {
            this.updateFavoriteButton(this.currentImage.is_favorite);
        } else {
            // 否则使用缓存中的状态
            this.updateFavoriteButton(isFavorite);
        }
    }
    
    /**
     * 隐藏模态框
     */
    hide() {
        if (this.container) {
            this.container.classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // 重置状态
        this.resetTransform();
        this.currentImage = null;
        
        // 清理 will-change 以释放资源
        if (this.imageElement) {
            this.imageElement.style.willChange = 'auto';
        }
    }
    
    /**
     * 销毁实例，清理资源
     */
    destroy() {
        // 停止渲染循环
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        
        // 清理动画
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // 清理定时器
        if (this.wheelTimeout) {
            clearTimeout(this.wheelTimeout);
            this.wheelTimeout = null;
        }
        
        // 清理 DOM
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        
        this.container = null;
        this.imageElement = null;
    }
    
    /**
     * 重置缩放和位置
     */
    resetTransform() {
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        
        this.applyTransform();
        this.toggleDragging(false);
        this.updateZoomLevel();
    }
    
    /**
     * 缩放到指定比例
     * @param {number} scale - 目标缩放比例
     * @param {number} centerX - 中心点 X 坐标（相对于图片）
     * @param {number} centerY - 中心点 Y 坐标（相对于图片）
     */
    zoomTo(scale, centerX, centerY) {
        if (!this.config.enableZoom) return;
        
        // 限制缩放范围
        scale = Math.max(this.config.minScale, Math.min(this.config.maxScale, scale));
        
        // 计算缩放前后的位置差异
        const oldScale = this.transform.scale;
        const scaleRatio = scale / oldScale;
        
        // 以中心点为基准调整位置
        if (centerX !== undefined && centerY !== undefined) {
            this.transform.translateX = centerX - (centerX - this.transform.translateX) * scaleRatio;
            this.transform.translateY = centerY - (centerY - this.transform.translateY) * scaleRatio;
        }
        
        this.transform.scale = scale;
        
        // 应用变换
        this.applyTransform();
        
        // 更新拖拽状态
        this.toggleDragging(scale > 1.0);
        
        // 更新缩放级别显示
        this.updateZoomLevel();
    }
    
    /**
     * 应用变换到图片元素
     * 优化：使用 will-change 和 transform 实现 GPU 加速
     */
    applyTransform() {
        if (!this.imageElement) return;
        
        const { scale, translateX, translateY } = this.transform;
        
        // 核心优化：使用 translate3d 触发 GPU 加速
        // 使用 calc() 保持居中对齐
        this.imageElement.style.transform = `translate(calc(-50% + ${translateX}px), calc(-50% + ${translateY}px)) scale(${scale})`;
        
        // 确保启用硬件加速
        if (!this.imageElement.style.willChange) {
            this.imageElement.style.willChange = 'transform';
        }
    }
    
    /**
     * 切换到下一张图片
     * 任务 15.5: 处理边界情况（最后一张）
     */
    nextImage() {
        if (this.imageList.length === 0) return;
        
        // 任务 15.5: 如果已经是最后一张，不执行切换
        if (this.currentIndex >= this.imageList.length - 1) {
            return;
        }
        
        this.currentIndex = this.currentIndex + 1;
        const nextImage = this.imageList[this.currentIndex];
        
        if (nextImage) {
            this.show(nextImage, this.imageList, this.currentIndex);
        }
    }
    
    /**
     * 切换到上一张图片
     * 任务 15.5: 处理边界情况（第一张）
     */
    previousImage() {
        if (this.imageList.length === 0) return;
        
        // 任务 15.5: 如果已经是第一张，不执行切换
        if (this.currentIndex <= 0) {
            return;
        }
        
        this.currentIndex = this.currentIndex - 1;
        const prevImage = this.imageList[this.currentIndex];
        
        if (prevImage) {
            this.show(prevImage, this.imageList, this.currentIndex);
        }
    }
    
    /**
     * 启用/禁用拖拽
     * @param {boolean} enabled - 是否启用
     */
    toggleDragging(enabled) {
        this.isDraggingEnabled = enabled && this.config.enableDrag;
        
        if (this.imageElement) {
            this.imageElement.style.cursor = this.isDraggingEnabled ? 'grab' : 'default';
        }
        
        // 如果禁用拖拽，重置位置
        if (!this.isDraggingEnabled) {
            this.transform.translateX = 0;
            this.transform.translateY = 0;
            this.applyTransform();
        }
    }
    
    /**
     * 处理滚轮事件（缩放或导航）
     * 任务 15: Modal Viewer 滚轮导航
     * @param {WheelEvent} event - 滚轮事件
     */
    handleWheel(event) {
        // 任务 15.1: 区分 Ctrl 键状态
        // 任务 15.6: 确保 Ctrl+滚轮仍然执行缩放操作
        if (event.ctrlKey) {
            // Ctrl+滚轮：缩放
            event.preventDefault();
            
            // 计算缩放增量
            const delta = -event.deltaY * 0.001;
            const newScale = this.transform.scale * (1 + delta);
            
            // 获取鼠标相对于图片的位置
            const rect = this.imageElement.getBoundingClientRect();
            const centerX = event.clientX - rect.left - rect.width / 2;
            const centerY = event.clientY - rect.top - rect.height / 2;
            
            // 缩放
            this.zoomTo(newScale, centerX, centerY);
            return;
        }
        
        // 任务 15.4: 添加防抖动机制（100ms 延迟）
        if (this.wheelTimeout) {
            clearTimeout(this.wheelTimeout);
        }
        
        this.wheelTimeout = setTimeout(() => {
            // 任务 15.2: 滚轮向上 = 上一张图片
            if (event.deltaY < 0) {
                this.previousImage();
            }
            // 任务 15.3: 滚轮向下 = 下一张图片
            else if (event.deltaY > 0) {
                this.nextImage();
            }
        }, 100);
        
        event.preventDefault();
    }
    
    /**
     * 处理指针按下事件
     * @param {PointerEvent} event - 指针事件
     */
    handlePointerDown(event) {
        if (!this.isDraggingEnabled) return;
        
        this.isDragging = true;
        this.lastPointerPosition = {
            x: event.clientX,
            y: event.clientY
        };
        
        if (this.imageElement) {
            this.imageElement.style.cursor = 'grabbing';
        }
        
        event.preventDefault();
    }
    
    /**
     * 启动渲染循环（核心性能优化）
     * 使用单一 RAF 循环批量处理所有变换更新
     */
    startRenderLoop() {
        const render = () => {
            if (this.needsUpdate && this.pendingTransform) {
                // 批量应用变换
                const { translateX, translateY } = this.pendingTransform;
                this.transform.translateX = translateX;
                this.transform.translateY = translateY;
                
                this.applyTransform();
                
                this.needsUpdate = false;
                this.pendingTransform = null;
            }
            
            this.rafId = requestAnimationFrame(render);
        };
        
        render();
    }
    
    /**
     * 请求更新变换（标记需要更新）
     * @param {number} translateX - X 轴偏移
     * @param {number} translateY - Y 轴偏移
     */
    requestTransformUpdate(translateX, translateY) {
        this.pendingTransform = { translateX, translateY };
        this.needsUpdate = true;
    }
    
    /**
     * 处理指针移动事件
     * 优化：使用渲染循环批量更新，避免频繁触发 reflow
     * @param {PointerEvent} event - 指针事件
     */
    handlePointerMove(event) {
        if (!this.isDragging) return;
        
        // 计算偏移量
        const deltaX = event.clientX - this.lastPointerPosition.x;
        const deltaY = event.clientY - this.lastPointerPosition.y;
        
        // 更新位置（不立即应用）
        const newTranslateX = this.transform.translateX + deltaX;
        const newTranslateY = this.transform.translateY + deltaY;
        
        // 请求更新（由渲染循环统一处理）
        this.requestTransformUpdate(newTranslateX, newTranslateY);
        
        // 更新最后位置
        this.lastPointerPosition = {
            x: event.clientX,
            y: event.clientY
        };
        
        event.preventDefault();
    }
    
    /**
     * 处理指针释放事件
     * @param {PointerEvent} event - 指针事件
     */
    handlePointerUp(event) {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        
        if (this.imageElement && this.isDraggingEnabled) {
            this.imageElement.style.cursor = 'grab';
        }
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    /**
     * 处理双击事件（重置）
     * @param {MouseEvent} event - 鼠标事件
     */
    handleDoubleClick(event) {
        if (!this.config.resetOnDoubleClick) return;
        
        this.resetTransform();
        event.preventDefault();
    }
    
    /**
     * 更新计数器显示
     */
    updateCounter() {
        const counter = this.container?.querySelector('.modal-counter');
        if (counter && this.imageList.length > 0) {
            counter.textContent = `${this.currentIndex + 1} / ${this.imageList.length}`;
        }
    }
    
    /**
     * 更新缩放级别显示
     */
    updateZoomLevel() {
        const zoomLevel = this.container?.querySelector('.modal-zoom-level');
        if (zoomLevel) {
            const percentage = Math.round(this.transform.scale * 100);
            zoomLevel.textContent = `${percentage}%`;
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ModalViewer;
}

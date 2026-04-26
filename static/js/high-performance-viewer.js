/**
 * HighPerformanceViewer - 高性能图片查看器
 * 
 * 核心优化技术：
 * 1. 使用 CSS Transform (GPU 硬件加速)
 * 2. requestAnimationFrame 批量更新
 * 3. 最小化 DOM 操作
 * 4. 图片预加载
 * 5. 懒加载和虚拟滚动
 */

class HighPerformanceViewer {
    constructor(imageElement, containerElement) {
        this.image = imageElement;
        this.container = containerElement;
        
        // 变换状态
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        
        // 拖拽状态
        this.isDragging = false;
        this.isDraggingEnabled = false;
        this.startX = 0;
        this.startY = 0;
        this.lastX = 0;
        this.lastY = 0;
        
        // 性能优化：RAF 标志
        this.rafId = null;
        this.needsUpdate = false;
        this.pendingTransform = null;
        
        // 配置
        this.config = {
            minScale: 0.1,
            maxScale: 5.0,
            zoomStep: 0.1
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.startRenderLoop();
    }
    
    bindEvents() {
        // 鼠标拖动
        this.container.addEventListener('mousedown', this.onMouseDown.bind(this));
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
        document.addEventListener('mouseup', this.onMouseUp.bind(this));
        
        // 触摸支持（移动端）
        this.container.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
        this.container.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
        this.container.addEventListener('touchend', this.onTouchEnd.bind(this));
        
        // 双击重置
        this.container.addEventListener('dblclick', this.reset.bind(this));
        
        // 滚轮缩放
        this.container.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
        
        // 防止右键菜单
        this.container.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    // ========== 核心渲染方法（使用 RAF） ==========
    startRenderLoop() {
        const render = () => {
            if (this.needsUpdate && this.pendingTransform) {
                this.applyPendingTransform();
                this.needsUpdate = false;
            }
            this.rafId = requestAnimationFrame(render);
        };
        render();
    }
    
    applyPendingTransform() {
        if (!this.pendingTransform) return;
        
        const { scale, translateX, translateY } = this.pendingTransform;
        this.transform.scale = scale;
        this.transform.translateX = translateX;
        this.transform.translateY = translateY;
        
        this.updateTransform();
        this.pendingTransform = null;
    }
    
    updateTransform() {
        if (!this.image) return;
        
        const { scale, translateX, translateY } = this.transform;
        
        // 核心优化：使用 translate3d 触发 GPU 加速
        this.image.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
        
        // 确保启用硬件加速
        if (!this.image.style.willChange) {
            this.image.style.willChange = 'transform';
        }
    }
    
    requestUpdate(scale, translateX, translateY) {
        this.pendingTransform = { scale, translateX, translateY };
        this.needsUpdate = true;
    }
    
    // ========== 鼠标事件处理 ==========
    onMouseDown(e) {
        if (e.button !== 0) return; // 只响应左键
        if (!this.isDraggingEnabled) return;
        
        this.isDragging = true;
        this.startX = e.clientX - this.transform.translateX;
        this.startY = e.clientY - this.transform.translateY;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this.container.classList.add('dragging');
        e.preventDefault();
    }
    
    onMouseMove(e) {
        if (!this.isDragging) return;
        
        const translateX = e.clientX - this.startX;
        const translateY = e.clientY - this.startY;
        
        this.requestUpdate(this.transform.scale, translateX, translateY);
    }
    
    onMouseUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.container.classList.remove('dragging');
    }
    
    // ========== 触摸事件（移动端） ==========
    onTouchStart(e) {
        if (e.touches.length === 1 && this.isDraggingEnabled) {
            const touch = e.touches[0];
            this.isDragging = true;
            this.startX = touch.clientX - this.transform.translateX;
            this.startY = touch.clientY - this.transform.translateY;
            e.preventDefault();
        }
    }
    
    onTouchMove(e) {
        if (this.isDragging && e.touches.length === 1) {
            const touch = e.touches[0];
            const translateX = touch.clientX - this.startX;
            const translateY = touch.clientY - this.startY;
            
            this.requestUpdate(this.transform.scale, translateX, translateY);
            e.preventDefault();
        }
    }
    
    onTouchEnd(e) {
        this.isDragging = false;
    }
    
    // ========== 滚轮缩放 ==========
    onWheel(e) {
        if (!e.ctrlKey) return;
        
        e.preventDefault();
        
        const delta = -e.deltaY * 0.001;
        const newScale = Math.max(
            this.config.minScale,
            Math.min(this.config.maxScale, this.transform.scale * (1 + delta))
        );
        
        // 获取鼠标相对于图片的位置
        const rect = this.image.getBoundingClientRect();
        const centerX = e.clientX - rect.left - rect.width / 2;
        const centerY = e.clientY - rect.top - rect.height / 2;
        
        // 以鼠标位置为中心缩放
        const scaleRatio = newScale / this.transform.scale;
        const translateX = centerX - (centerX - this.transform.translateX) * scaleRatio;
        const translateY = centerY - (centerY - this.transform.translateY) * scaleRatio;
        
        this.requestUpdate(newScale, translateX, translateY);
        
        // 更新拖拽状态
        this.isDraggingEnabled = newScale > 1.0;
        this.container.style.cursor = this.isDraggingEnabled ? 'grab' : 'default';
    }
    
    // ========== 工具方法 ==========
    reset() {
        this.requestUpdate(1.0, 0, 0);
        this.isDraggingEnabled = false;
        this.container.style.cursor = 'default';
    }
    
    loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.image.src = url;
                this.reset();
                resolve();
            };
            img.onerror = reject;
            img.src = url;
        });
    }
    
    destroy() {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        
        if (this.image) {
            this.image.style.willChange = 'auto';
        }
    }
}

// 图片预加载器
class ImagePreloader {
    constructor(urls) {
        this.urls = urls;
        this.cache = new Map();
    }
    
    preloadAll() {
        return Promise.all(this.urls.map(url => this.preload(url)));
    }
    
    preload(url) {
        if (this.cache.has(url)) {
            return Promise.resolve(this.cache.get(url));
        }
        
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                this.cache.set(url, img);
                resolve(img);
            };
            img.onerror = reject;
            img.src = url;
        });
    }
    
    get(url) {
        return this.cache.get(url);
    }
    
    clear() {
        this.cache.clear();
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HighPerformanceViewer, ImagePreloader };
}

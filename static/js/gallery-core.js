/**
 * Gallery Core - 核心相册功能模块
 * 从 Gallery-Viewer-HTML 提取并适配到 ImgBB Uploader
 */

// ============ 文件类型识别模块 ============
const FileTypes = {
    image: {
        standard: ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'jfif'],
        gif: ['gif'],
        svg: ['svg'],
        get all() {
            return [...this.standard, ...this.gif, ...this.svg];
        }
    },
    
    getType(extension) {
        if (this.image.all.includes(extension)) return 'image';
        return 'unknown';
    },
    
    isSupported(extension) {
        return this.image.all.includes(extension);
    }
};

// ============ 工具函数模块 ============
const GalleryUtils = {
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },
    
    formatDate(ts) {
        return new Date(ts).toLocaleDateString('zh-CN');
    },
    
    debounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    },
    
    windowsCompareStrings(a, b) {
        return a.localeCompare(b, 'zh-CN', {
            numeric: true,
            sensitivity: 'base'
        });
    }
};

// ============ IndexedDB 缓存模块 ============
const ThumbnailCache = {
    dbName: 'ImgBBGalleryCache',
    storeName: 'thumbnails',
    db: null,
    
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, 1);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(this.storeName)) {
                    const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
                    store.createIndex('url', 'url', { unique: false });
                    store.createIndex('timestamp', 'timestamp', { unique: false });
                }
            };
        });
    },
    
    async get(url) {
        if (!this.db) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.get(url);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },
    
    async set(url, blob) {
        if (!this.db) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const data = {
                id: url,
                url: url,
                blob: blob,
                timestamp: Date.now()
            };
            const request = store.put(data);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    },
    
    async clear() {
        if (!this.db) await this.init();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.clear();
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
};

// ============ 懒加载模块 ============
const LazyLoader = {
    observer: null,
    loadingImages: new Set(),
    
    init() {
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    this.loadImage(img);
                }
            });
        }, {
            rootMargin: '100px',
            threshold: 0.01
        });
    },
    
    observe(img) {
        if (!this.observer) this.init();
        this.observer.observe(img);
    },
    
    unobserve(img) {
        if (this.observer) {
            this.observer.unobserve(img);
        }
    },
    
    async loadImage(img) {
        if (this.loadingImages.has(img)) return;
        if (img.classList.contains('loaded')) return;
        
        this.loadingImages.add(img);
        const url = img.dataset.src;
        
        try {
            // 尝试从缓存加载
            const cached = await ThumbnailCache.get(url);
            
            if (cached && cached.blob) {
                const blobUrl = URL.createObjectURL(cached.blob);
                img.src = blobUrl;
                img.classList.add('loaded');
                this.unobserve(img);
            } else {
                // 从网络加载
                const response = await fetch(url);
                const blob = await response.blob();
                
                // 保存到缓存
                await ThumbnailCache.set(url, blob);
                
                const blobUrl = URL.createObjectURL(blob);
                img.src = blobUrl;
                img.classList.add('loaded');
                this.unobserve(img);
            }
        } catch (error) {
            console.error('加载图片失败:', error);
            img.src = url; // 降级到直接加载
            img.classList.add('loaded');
            this.unobserve(img);
        } finally {
            this.loadingImages.delete(img);
        }
    },
    
    loadAll() {
        const images = document.querySelectorAll('.lazy-image:not(.loaded)');
        images.forEach(img => this.loadImage(img));
    }
};

// ============ 虚拟滚动模块 ============
const VirtualScroll = {
    container: null,
    items: [],
    visibleItems: [],
    itemHeight: 400, // 预估卡片高度
    bufferSize: 5, // 缓冲区大小（屏幕数量）
    
    init(container, items) {
        this.container = container;
        this.items = items;
        this.render();
        
        // 监听滚动事件
        window.addEventListener('scroll', GalleryUtils.debounce(() => {
            this.render();
        }, 100));
    },
    
    render() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const viewportHeight = window.innerHeight;
        
        // 计算可见范围
        const startIndex = Math.max(0, Math.floor(scrollTop / this.itemHeight) - this.bufferSize);
        const endIndex = Math.min(
            this.items.length,
            Math.ceil((scrollTop + viewportHeight) / this.itemHeight) + this.bufferSize
        );
        
        // 更新可见项
        this.visibleItems = this.items.slice(startIndex, endIndex);
        
        // 渲染可见项
        this.renderVisibleItems();
    },
    
    renderVisibleItems() {
        // 由外部实现具体的渲染逻辑
        if (this.onRender) {
            this.onRender(this.visibleItems);
        }
    }
};

// ============ 图片模态框模块 ============
const ImageModal = {
    modal: null,
    image: null,
    caption: null,
    currentIndex: 0,
    images: [],
    
    init() {
        // 创建模态框元素
        this.modal = document.getElementById('lightbox');
        this.image = document.getElementById('lightboxImage');
        this.caption = document.getElementById('lightboxCaption');
        
        // 绑定事件
        this.bindEvents();
    },
    
    bindEvents() {
        // ESC 键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.close();
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });
        
        // 点击背景关闭
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) this.close();
            });
        }
    },
    
    open(imageUrl, imageName, index = 0) {
        this.currentIndex = index;
        this.image.src = imageUrl;
        this.caption.textContent = imageName;
        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    },
    
    close() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    },
    
    next() {
        if (this.currentIndex < this.images.length - 1) {
            this.currentIndex++;
            const img = this.images[this.currentIndex];
            this.open(img.url, img.name, this.currentIndex);
        }
    },
    
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            const img = this.images[this.currentIndex];
            this.open(img.url, img.name, this.currentIndex);
        }
    },
    
    setImages(images) {
        this.images = images;
    }
};

// ============ 导出全局对象 ============
window.GalleryCore = {
    FileTypes,
    GalleryUtils,
    ThumbnailCache,
    LazyLoader,
    VirtualScroll,
    ImageModal
};

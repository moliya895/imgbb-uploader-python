/**
 * Gallery Context Menu - 右键菜单管理
 * 
 * 管理图片和相册的右键菜单
 */

class GalleryContextMenu {
    constructor(config) {
        this.config = config;
        this.contextMenu = null;
        this.albumContextMenu = null;
        this.currentImageData = null;
        this.currentAlbumData = null;
        
        this.init();
    }
    
    /**
     * 初始化右键菜单
     */
    init() {
        this.contextMenu = document.getElementById('contextMenu');
        this.albumContextMenu = document.getElementById('albumContextMenu');
        
        if (!this.contextMenu || !this.albumContextMenu) {
            console.error('[GalleryContextMenu] 菜单元素未找到');
            return;
        }
        
        this.bindEvents();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 右键事件
        document.addEventListener('contextmenu', (e) => this.handleContextMenu(e));
        
        // 点击外部关闭菜单
        document.addEventListener('click', () => this.hideAll());
        
        // 图片菜单项
        this.bindImageMenuItems();
        
        // 相册菜单项
        this.bindAlbumMenuItems();
    }
    
    /**
     * 处理右键菜单
     * @param {MouseEvent} e - 鼠标事件
     */
    handleContextMenu(e) {
        // 检查是否点击相册
        const albumItem = e.target.closest('.album-item');
        if (albumItem) {
            e.preventDefault();
            this.showAlbumMenu(e, albumItem);
            return;
        }

        // 检查是否点击图片卡片
        const card = e.target.closest('.photo-card');
        if (!card) {
            this.hideAll();
            return;
        }

        e.preventDefault();
        this.showImageMenu(e, card);
    }
    
    /**
     * 显示图片菜单
     * @param {MouseEvent} e - 鼠标事件
     * @param {HTMLElement} card - 图片卡片元素
     */
    showImageMenu(e, card) {
        // 隐藏相册菜单
        this.albumContextMenu.classList.remove('show');
        this.albumContextMenu.classList.add('hidden');
        
        // 获取图片数据
        const index = parseInt(card.dataset.imageIndex);
        this.currentImageData = this.config.allImages[index];
        
        if (!this.currentImageData) return;

        // 显示图片菜单
        this.contextMenu.classList.remove('hidden');
        this.contextMenu.classList.add('show');
        
        // 定位菜单
        this.positionMenu(this.contextMenu, e.clientX, e.clientY);
        
        // 添加激活样式
        card.classList.add('context-menu-active');
        this.contextMenu.currentCard = card;
    }
    
    /**
     * 显示相册菜单
     * @param {MouseEvent} e - 鼠标事件
     * @param {HTMLElement} albumItem - 相册元素
     */
    showAlbumMenu(e, albumItem) {
        // 隐藏图片菜单
        this.contextMenu.classList.remove('show');
        this.contextMenu.classList.add('hidden');
        
        // 获取相册数据
        const albumId = parseInt(albumItem.dataset.albumId);
        const albumName = albumItem.dataset.albumName;
        const imageCount = parseInt(albumItem.dataset.imageCount);
        
        this.currentAlbumData = { id: albumId, name: albumName, image_count: imageCount };
        
        // 更新菜单信息
        const ctxAlbumName = document.getElementById('ctxAlbumName');
        const ctxAlbumCount = document.getElementById('ctxAlbumCount');
        if (ctxAlbumName) ctxAlbumName.textContent = albumName;
        if (ctxAlbumCount) ctxAlbumCount.textContent = imageCount;
        
        // 显示相册菜单
        this.albumContextMenu.classList.remove('hidden');
        this.albumContextMenu.classList.add('show');
        
        // 定位菜单
        this.positionMenu(this.albumContextMenu, e.clientX, e.clientY);
        
        // 添加激活样式
        albumItem.classList.add('context-menu-active');
        this.albumContextMenu.currentItem = albumItem;
    }
    
    /**
     * 定位菜单
     * @param {HTMLElement} menu - 菜单元素
     * @param {number} x - X 坐标
     * @param {number} y - Y 坐标
     */
    positionMenu(menu, x, y) {
        const menuRect = menu.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        let left = x;
        let top = y;

        // 防止超出右边
        if (x + menuRect.width > viewportWidth) {
            left = viewportWidth - menuRect.width - 10;
        }

        // 防止超出底部
        if (y + menuRect.height > viewportHeight) {
            top = viewportHeight - menuRect.height - 10;
        }

        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
    }
    
    /**
     * 隐藏所有菜单
     */
    hideAll() {
        // 移除激活样式
        if (this.contextMenu.currentCard) {
            this.contextMenu.currentCard.classList.remove('context-menu-active');
        }
        if (this.albumContextMenu.currentItem) {
            this.albumContextMenu.currentItem.classList.remove('context-menu-active');
        }
        
        // 隐藏菜单
        this.contextMenu.classList.remove('show');
        this.contextMenu.classList.add('hidden');
        this.albumContextMenu.classList.remove('show');
        this.albumContextMenu.classList.add('hidden');
    }
    
    /**
     * 绑定图片菜单项
     */
    bindImageMenuItems() {
        // 复制链接
        const ctxCopyUrl = document.getElementById('ctxCopyUrl');
        if (ctxCopyUrl) {
            ctxCopyUrl.addEventListener('click', () => {
                if (this.currentImageData) {
                    GalleryUtils.copyToClipboard(this.currentImageData.url);
                    GalleryUtils.showToast('链接已复制', 'success');
                }
                this.hideAll();
            });
        }

        // 新标签页打开
        const ctxOpenNew = document.getElementById('ctxOpenNew');
        if (ctxOpenNew) {
            ctxOpenNew.addEventListener('click', () => {
                if (this.currentImageData) {
                    window.open(this.currentImageData.url, '_blank');
                }
                this.hideAll();
            });
        }

        // 删除图片
        const ctxDelete = document.getElementById('ctxDelete');
        if (ctxDelete) {
            ctxDelete.addEventListener('click', async () => {
                if (this.currentImageData && confirm('确定要删除这张图片吗？')) {
                    if (window.galleryImages) {
                        await window.galleryImages.delete(this.currentImageData);
                    }
                }
                this.hideAll();
            });
        }
    }
    
    /**
     * 绑定相册菜单项
     */
    bindAlbumMenuItems() {
        // 打开相册
        const ctxAlbumOpen = document.getElementById('ctxAlbumOpen');
        if (ctxAlbumOpen) {
            ctxAlbumOpen.addEventListener('click', () => {
                if (this.currentAlbumData && window.galleryAlbums) {
                    window.galleryAlbums.select(this.currentAlbumData.id);
                }
                this.hideAll();
            });
        }

        // 删除相册
        const ctxAlbumDelete = document.getElementById('ctxAlbumDelete');
        if (ctxAlbumDelete) {
            ctxAlbumDelete.addEventListener('click', async () => {
                if (this.currentAlbumData) {
                    const confirmMsg = `确定要删除相册"${this.currentAlbumData.name}"吗？\n\n` +
                        `• 相册包含 ${this.currentAlbumData.image_count} 张图片\n` +
                        `• 将删除所有图片记录（数据库中）\n` +
                        `• ImgBB 上的图片不会被删除\n` +
                        `• 此操作不可撤销\n\n` +
                        `是否继续？`;
                    
                    if (confirm(confirmMsg)) {
                        if (window.galleryAlbums) {
                            await window.galleryAlbums.delete(
                                this.currentAlbumData.id, 
                                this.currentAlbumData.name
                            );
                        }
                    }
                }
                this.hideAll();
            });
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryContextMenu;
}

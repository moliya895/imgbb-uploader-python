/**
 * 相册管理模块
 * 
 * 负责相册列表的加载、渲染、搜索、创建和删除
 */

class AlbumManager {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.currentAlbumId = null;
        this.albums = [];
        this.searchQuery = '';
        this.selectedAlbums = new Set(); // 用于批量操作
        this.batchMode = false; // 批量选择模式
    }

    /**
     * 初始化相册管理器
     */
    async init() {
        this.bindEvents();
        await this.loadAlbums();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 搜索框
        const searchInput = document.getElementById('album-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value;
                this.filterAlbums();
            });
        }

        // 创建相册按钮
        const createBtn = document.getElementById('create-album-btn');
        if (createBtn) {
            createBtn.addEventListener('click', () => this.showCreateDialog());
        }

        // 刷新按钮
        const refreshBtn = document.getElementById('refresh-albums-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.loadAlbums());
        }

        // 批量删除按钮
        const batchDeleteBtn = document.getElementById('batch-delete-btn');
        if (batchDeleteBtn) {
            batchDeleteBtn.addEventListener('click', () => this.toggleBatchMode());
        }

        // 确认批量删除按钮
        const confirmBatchDeleteBtn = document.getElementById('confirm-batch-delete-btn');
        if (confirmBatchDeleteBtn) {
            confirmBatchDeleteBtn.addEventListener('click', () => this.batchDeleteAlbums());
        }

        // 取消批量删除按钮
        const cancelBatchDeleteBtn = document.getElementById('cancel-batch-delete-btn');
        if (cancelBatchDeleteBtn) {
            cancelBatchDeleteBtn.addEventListener('click', () => this.toggleBatchMode());
        }

        // 右键菜单事件
        this.bindContextMenu();
    }

    /**
     * 绑定右键菜单事件
     */
    bindContextMenu() {
        const albumList = document.getElementById('album-list');
        if (!albumList) return;

        // 右键点击相册
        albumList.addEventListener('contextmenu', (e) => {
            const albumItem = e.target.closest('.album-item');
            if (!albumItem) return;

            e.preventDefault();
            const albumId = parseInt(albumItem.dataset.albumId);
            const album = this.albums.find(a => a.id === albumId);
            
            if (album) {
                this.showContextMenu(e.pageX, e.pageY, album);
            }
        });

        // 点击其他地方隐藏右键菜单
        document.addEventListener('click', () => {
            this.hideContextMenu();
        });
    }

    /**
     * 显示右键菜单
     * @param {number} x - X 坐标
     * @param {number} y - Y 坐标
     * @param {Object} album - 相册对象
     */
    showContextMenu(x, y, album) {
        // 移除旧的右键菜单
        this.hideContextMenu();

        // 创建右键菜单
        const menu = document.createElement('div');
        menu.id = 'album-context-menu';
        menu.className = 'context-menu';
        menu.style.left = x + 'px';
        menu.style.top = y + 'px';

        menu.innerHTML = `
            <div class="context-menu-item" data-action="open">
                <span class="context-menu-icon">📂</span>
                <span>打开相册</span>
            </div>
            <div class="context-menu-item" data-action="rename">
                <span class="context-menu-icon">✏️</span>
                <span>重命名</span>
            </div>
            <div class="context-menu-divider"></div>
            <div class="context-menu-item context-menu-danger" data-action="delete">
                <span class="context-menu-icon">🗑️</span>
                <span>删除相册</span>
            </div>
            <div class="context-menu-divider"></div>
            <div class="context-menu-info">
                <div>相册名称：${this.escapeHtml(album.name)}</div>
                <div>图片数量：${album.image_count} 张</div>
            </div>
        `;

        document.body.appendChild(menu);

        // 绑定菜单项点击事件
        menu.querySelectorAll('.context-menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = item.dataset.action;
                this.handleContextMenuAction(action, album);
                this.hideContextMenu();
            });
        });

        // 调整菜单位置，防止超出屏幕
        const rect = menu.getBoundingClientRect();
        if (rect.right > window.innerWidth) {
            menu.style.left = (x - rect.width) + 'px';
        }
        if (rect.bottom > window.innerHeight) {
            menu.style.top = (y - rect.height) + 'px';
        }
    }

    /**
     * 隐藏右键菜单
     */
    hideContextMenu() {
        const menu = document.getElementById('album-context-menu');
        if (menu) {
            menu.remove();
        }
    }

    /**
     * 处理右键菜单操作
     * @param {string} action - 操作类型
     * @param {Object} album - 相册对象
     */
    async handleContextMenuAction(action, album) {
        switch (action) {
            case 'open':
                this.selectAlbum(album.id);
                break;
            case 'rename':
                this.renameAlbum(album.id, album.name);
                break;
            case 'delete':
                this.deleteAlbum(album.id, album.name);
                break;
        }
    }

    /**
     * 重命名相册
     * @param {number} albumId - 相册 ID
     * @param {string} currentName - 当前名称
     */
    async renameAlbum(albumId, currentName) {
        const newName = prompt('请输入新的相册名称:', currentName);
        if (!newName || newName.trim() === '' || newName === currentName) {
            return;
        }

        try {
            this.showLoading('正在重命名相册...');
            
            // 注意：这需要后端支持重命名 API
            // 目前先显示提示
            this.hideLoading();
            this.showError('重命名功能暂未实现，需要后端支持');
            
            // TODO: 实现重命名 API 调用
            // await this.apiClient.renameAlbum(albumId, newName.trim());
            // this.showSuccess('相册重命名成功');
            // await this.loadAlbums();
        } catch (error) {
            this.hideLoading();
            console.error('重命名相册失败:', error);
            this.showError('重命名相册失败: ' + error.message);
        }
    }

    /**
     * 加载相册列表
     */
    async loadAlbums() {
        try {
            const response = await this.apiClient.getAlbums();
            this.albums = response.data || [];
            this.renderAlbums();
        } catch (error) {
            console.error('加载相册失败:', error);
            this.showError('加载相册失败: ' + error.message);
        }
    }

    /**
     * 渲染相册列表
     * 任务 13: 收藏相册实现
     */
    renderAlbums() {
        const container = document.getElementById('album-list');
        if (!container) return;

        // 任务 13.1: 定义虚拟收藏相册对象
        const FAVORITES_ALBUM = {
            id: -1,
            name: '❤️ 收藏',
            image_count: 0, // 将在后续更新
            isVirtual: true
        };

        // 任务 13.2: 在相册列表顶部插入收藏相册
        let albumsHTML = '';

        // 任务 13.3: 为收藏相册添加特殊图标和样式
        albumsHTML += `
            <div class="album-item favorite-album ${this.currentAlbumId === -1 ? 'active' : ''}" 
                 data-album-id="-1">
                <div class="album-info" onclick="albumManager.selectAlbum(-1)">
                    <div class="album-name">
                        <span class="favorite-icon">❤️</span>
                        收藏
                    </div>
                    <div class="album-count" id="favorites-count">加载中...</div>
                </div>
            </div>
        `;

        if (this.albums.length === 0) {
            container.innerHTML = albumsHTML + '<div class="empty-state">暂无相册</div>';
            // 更新收藏数量
            this.updateFavoritesCount();
            return;
        }

        // 渲染普通相册
        albumsHTML += this.albums.map(album => {
            const isSelected = this.selectedAlbums.has(album.id);
            return `
            <div class="album-item ${album.id === this.currentAlbumId ? 'active' : ''} ${isSelected ? 'selected' : ''}" 
                 data-album-id="${album.id}">
                ${this.batchMode ? `
                    <div class="album-checkbox">
                        <input type="checkbox" 
                               ${isSelected ? 'checked' : ''}
                               onchange="albumManager.toggleAlbumSelection(${album.id})"
                               onclick="event.stopPropagation()">
                    </div>
                ` : ''}
                <div class="album-info" onclick="albumManager.${this.batchMode ? 'toggleAlbumSelection' : 'selectAlbum'}(${album.id})">
                    <div class="album-name">${this.escapeHtml(album.name)}</div>
                    <div class="album-count">${album.image_count} 张图片</div>
                </div>
                ${!this.batchMode ? `
                    <div class="album-actions">
                        <button class="btn-icon" onclick="albumManager.deleteAlbum(${album.id}, '${this.escapeHtml(album.name)}')" 
                                title="删除相册">
                            <i class="icon-delete">🗑️</i>
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        }).join('');

        container.innerHTML = albumsHTML;

        // 更新批量操作按钮状态
        this.updateBatchButtons();

        // 任务 13.8: 更新收藏图片总数量
        this.updateFavoritesCount();
    }

    /**
     * 任务 13.8: 更新收藏相册的图片数量
     */
    async updateFavoritesCount() {
        const countElement = document.getElementById('favorites-count');
        if (!countElement) return;

        try {
            // 获取收藏图片列表（只获取第一页来获取总数）
            const response = await favoriteManager.getFavorites(1, 1);
            const total = response.total || 0;
            countElement.textContent = `${total} 张图片`;
        } catch (error) {
            console.error('获取收藏数量失败:', error);
            countElement.textContent = '0 张图片';
        }
    }

    /**
     * 过滤相册（搜索）
     */
    filterAlbums() {
        const container = document.getElementById('album-list');
        if (!container) return;

        const items = container.querySelectorAll('.album-item');
        items.forEach(item => {
            const name = item.querySelector('.album-name').textContent.toLowerCase();
            const matches = name.includes(this.searchQuery.toLowerCase());
            item.style.display = matches ? 'flex' : 'none';
        });
    }

    /**
     * 选择相册
     * 任务 13.4: 实现收藏相册点击事件
     * @param {number} albumId - 相册 ID（-1 表示收藏相册）
     */
    async selectAlbum(albumId) {
        this.currentAlbumId = albumId;
        this.renderAlbums();

        // 任务 13.5: 实现 loadFavoritesAlbum() 方法
        if (albumId === -1) {
            // 加载收藏相册
            await this.loadFavoritesAlbum();
        } else {
            // 触发自定义事件，通知图片管理器加载图片
            const event = new CustomEvent('albumSelected', { detail: { albumId } });
            document.dispatchEvent(event);
        }
    }

    /**
     * 任务 13.5: 加载收藏相册的图片
     */
    async loadFavoritesAlbum() {
        try {
            // 获取所有收藏的图片
            const response = await favoriteManager.getFavorites(1, 100); // 暂时获取前 100 张
            const favorites = response.data || [];

            // 任务 13.6: 在收藏相册视图中显示图片来源相册
            // 触发自定义事件，通知图片管理器渲染收藏图片
            const event = new CustomEvent('favoritesAlbumSelected', { 
                detail: { 
                    images: favorites,
                    showSourceAlbum: true // 标记需要显示来源相册
                } 
            });
            document.dispatchEvent(event);
        } catch (error) {
            console.error('加载收藏相册失败:', error);
            this.showError('加载收藏相册失败: ' + error.message);
        }
    }

    /**
     * 显示创建相册对话框
     */
    showCreateDialog() {
        const name = prompt('请输入相册名称:');
        if (name && name.trim()) {
            this.createAlbum(name.trim());
        }
    }

    /**
     * 创建相册
     * @param {string} name - 相册名称
     */
    async createAlbum(name) {
        try {
            await this.apiClient.createAlbum(name);
            this.showSuccess('相册创建成功');
            await this.loadAlbums();
        } catch (error) {
            console.error('创建相册失败:', error);
            this.showError('创建相册失败: ' + error.message);
        }
    }

    /**
     * 删除相册
     * @param {number} albumId - 相册 ID
     * @param {string} albumName - 相册名称
     */
    async deleteAlbum(albumId, albumName) {
        // 获取相册信息
        const album = this.albums.find(a => a.id === albumId);
        const imageCount = album ? album.image_count : 0;

        // 显示确认对话框
        const confirmed = await this.showDeleteConfirmDialog(albumName, imageCount);
        if (!confirmed) {
            return;
        }

        try {
            // 显示删除进度
            this.showLoading('正在删除相册...');

            const result = await this.apiClient.deleteAlbum(albumId);
            
            this.hideLoading();
            this.showSuccess(`相册"${albumName}"删除成功！已删除 ${result.deleted_images || imageCount} 条图片记录。`);

            // 如果删除的是当前选中的相册，清除选中状态
            if (this.currentAlbumId === albumId) {
                this.currentAlbumId = null;
                // 触发事件，清空图片列表
                const event = new CustomEvent('albumSelected', { detail: { albumId: null } });
                document.dispatchEvent(event);
            }

            await this.loadAlbums();
        } catch (error) {
            this.hideLoading();
            console.error('删除相册失败:', error);
            this.showError('删除相册失败: ' + error.message);
        }
    }

    /**
     * 显示删除确认对话框
     * @param {string} albumName - 相册名称
     * @param {number} imageCount - 图片数量
     * @returns {Promise<boolean>} 是否确认删除
     */
    async showDeleteConfirmDialog(albumName, imageCount) {
        return new Promise((resolve) => {
            const message = `确定要删除相册"${albumName}"吗？\n\n` +
                `• 相册包含 ${imageCount} 张图片\n` +
                `• 将删除所有图片记录（数据库中）\n` +
                `• ImgBB 上的图片不会被删除\n` +
                `• 此操作不可撤销\n\n` +
                `是否继续？`;

            const confirmed = confirm(message);
            resolve(confirmed);
        });
    }

    /**
     * 显示加载提示
     * @param {string} message - 提示消息
     */
    showLoading(message) {
        // 创建或更新加载提示
        let loadingEl = document.getElementById('loading-overlay');
        if (!loadingEl) {
            loadingEl = document.createElement('div');
            loadingEl.id = 'loading-overlay';
            loadingEl.className = 'loading-overlay';
            loadingEl.innerHTML = `
                <div class="loading-content">
                    <div class="loading-spinner"></div>
                    <p class="loading-message"></p>
                </div>
            `;
            document.body.appendChild(loadingEl);
        }

        const messageEl = loadingEl.querySelector('.loading-message');
        if (messageEl) {
            messageEl.textContent = message;
        }

        loadingEl.style.display = 'flex';
    }

    /**
     * 隐藏加载提示
     */
    hideLoading() {
        const loadingEl = document.getElementById('loading-overlay');
        if (loadingEl) {
            loadingEl.style.display = 'none';
        }
    }

    /**
     * 获取当前选中的相册 ID
     * @returns {number|null} 相册 ID
     */
    getCurrentAlbumId() {
        return this.currentAlbumId;
    }

    /**
     * 转义 HTML 特殊字符
     * @param {string} text - 文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 显示成功消息
     * @param {string} message - 消息内容
     */
    showSuccess(message) {
        // 简单的提示实现，可以替换为更好的 UI 组件
        alert(message);
    }

    /**
     * 显示错误消息
     * @param {string} message - 消息内容
     */
    showError(message) {
        alert('错误: ' + message);
    }

    /**
     * 切换批量选择模式
     */
    toggleBatchMode() {
        this.batchMode = !this.batchMode;
        this.selectedAlbums.clear();
        this.renderAlbums();

        // 更新按钮显示
        const batchDeleteBtn = document.getElementById('batch-delete-btn');
        const batchActionsBar = document.getElementById('batch-actions-bar');

        if (this.batchMode) {
            if (batchDeleteBtn) batchDeleteBtn.style.display = 'none';
            if (batchActionsBar) batchActionsBar.style.display = 'flex';
        } else {
            if (batchDeleteBtn) batchDeleteBtn.style.display = 'inline-block';
            if (batchActionsBar) batchActionsBar.style.display = 'none';
        }
    }

    /**
     * 切换相册选择状态
     * @param {number} albumId - 相册 ID
     */
    toggleAlbumSelection(albumId) {
        if (this.selectedAlbums.has(albumId)) {
            this.selectedAlbums.delete(albumId);
        } else {
            this.selectedAlbums.add(albumId);
        }
        this.renderAlbums();
    }

    /**
     * 更新批量操作按钮状态
     */
    updateBatchButtons() {
        const confirmBtn = document.getElementById('confirm-batch-delete-btn');
        const selectedCount = document.getElementById('selected-count');

        if (confirmBtn) {
            confirmBtn.disabled = this.selectedAlbums.size === 0;
        }

        if (selectedCount) {
            selectedCount.textContent = `已选择 ${this.selectedAlbums.size} 个相册`;
        }
    }

    /**
     * 批量删除相册
     */
    async batchDeleteAlbums() {
        if (this.selectedAlbums.size === 0) {
            this.showError('请至少选择一个相册');
            return;
        }

        // 计算总图片数
        let totalImages = 0;
        const albumNames = [];
        this.selectedAlbums.forEach(albumId => {
            const album = this.albums.find(a => a.id === albumId);
            if (album) {
                totalImages += album.image_count;
                albumNames.push(album.name);
            }
        });

        // 确认删除
        const message = `确定要删除 ${this.selectedAlbums.size} 个相册吗？\n\n` +
            `• 相册列表：${albumNames.slice(0, 5).join('、')}${albumNames.length > 5 ? '...' : ''}\n` +
            `• 总共包含 ${totalImages} 张图片\n` +
            `• 将删除所有图片记录（数据库中）\n` +
            `• ImgBB 上的图片不会被删除\n` +
            `• 此操作不可撤销\n\n` +
            `是否继续？`;

        if (!confirm(message)) {
            return;
        }

        try {
            this.showLoading(`正在删除 ${this.selectedAlbums.size} 个相册...`);

            let successCount = 0;
            let failCount = 0;
            let deletedImages = 0;

            // 逐个删除相册
            for (const albumId of this.selectedAlbums) {
                try {
                    const result = await this.apiClient.deleteAlbum(albumId);
                    successCount++;
                    deletedImages += result.deleted_images || 0;
                } catch (error) {
                    console.error(`删除相册 ${albumId} 失败:`, error);
                    failCount++;
                }
            }

            this.hideLoading();

            // 显示结果
            if (failCount === 0) {
                this.showSuccess(`成功删除 ${successCount} 个相册，共 ${deletedImages} 条图片记录！`);
            } else {
                this.showError(`删除完成：成功 ${successCount} 个，失败 ${failCount} 个`);
            }

            // 退出批量模式
            this.toggleBatchMode();

            // 如果删除的包含当前选中的相册，清除选中状态
            if (this.selectedAlbums.has(this.currentAlbumId)) {
                this.currentAlbumId = null;
                const event = new CustomEvent('albumSelected', { detail: { albumId: null } });
                document.dispatchEvent(event);
            }

            await this.loadAlbums();
        } catch (error) {
            this.hideLoading();
            console.error('批量删除失败:', error);
            this.showError('批量删除失败: ' + error.message);
        }
    }
}

// 创建全局相册管理器实例
let albumManager;

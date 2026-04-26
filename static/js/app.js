/**
 * 应用初始化脚本
 * 
 * 初始化所有管理器并加载数据
 */

// 全局变量
let currentImages = [];
let currentImageIndex = 0;

/**
 * 应用初始化
 */
async function initApp() {
    console.log('初始化应用...');

    try {
        // 检查依赖是否加载
        if (typeof APIClient === 'undefined') {
            throw new Error('APIClient 未定义，请检查 api-client.js 是否正确加载');
        }
        if (typeof AlbumManager === 'undefined') {
            throw new Error('AlbumManager 未定义，请检查 album-manager.js 是否正确加载');
        }
        if (typeof ImageManager === 'undefined') {
            throw new Error('ImageManager 未定义，请检查 image-manager.js 是否正确加载');
        }
        if (typeof UploadManager === 'undefined') {
            throw new Error('UploadManager 未定义，请检查 upload-manager.js 是否正确加载');
        }
        if (typeof SelectionManager === 'undefined') {
            throw new Error('SelectionManager 未定义，请检查 selection-manager.js 是否正确加载');
        }
        if (typeof FavoriteManager === 'undefined') {
            throw new Error('FavoriteManager 未定义，请检查 favorite-manager.js 是否正确加载');
        }
        if (typeof BatchOperations === 'undefined') {
            throw new Error('BatchOperations 未定义，请检查 batch-operations.js 是否正确加载');
        }
        if (typeof apiClient === 'undefined') {
            throw new Error('apiClient 实例未定义');
        }

        console.log('所有依赖已加载');

        // 创建管理器实例
        window.albumManager = new AlbumManager(apiClient);
        window.imageManager = new ImageManager(apiClient);
        window.uploadManager = new UploadManager(apiClient);
        
        // 任务 20.1: 初始化 SelectionManager
        window.selectionManager = new SelectionManager();
        
        // 任务 20.2: 初始化 FavoriteManager
        window.favoriteManager = new FavoriteManager(apiClient);
        
        // 任务 20.3: 初始化 BatchOperations
        window.batchOperations = new BatchOperations(apiClient, selectionManager);

        console.log('管理器实例已创建');

        // 初始化管理器
        console.log('初始化 albumManager...');
        await albumManager.init();
        
        console.log('初始化 imageManager...');
        await imageManager.init();
        
        console.log('初始化 uploadManager...');
        uploadManager.init();

        console.log('所有管理器初始化完成');

        // 任务 20.4: 连接 SelectionManager 和 ImageManager
        // 监听图片加载完成事件，同步图片列表到 SelectionManager
        const originalLoadImages = imageManager.loadImages.bind(imageManager);
        imageManager.loadImages = async function() {
            await originalLoadImages();
            // 图片加载完成后，同步到 SelectionManager
            if (imageManager.images) {
                selectionManager.setImageList(imageManager.images);
                // 同步收藏状态到 FavoriteManager 缓存
                favoriteManager.batchUpdateCache(imageManager.images);
            }
        };
        
        // 任务 21.1: 实现 SelectionManager 选中变化事件监听
        // 监听选中状态变化，更新批量操作工具栏显示
        selectionManager.on('selectionChanged', (data) => {
            console.log('选中状态变化:', data);
            
            // 更新批量操作工具栏显示
            updateBatchToolbar(data.selectedCount);
            
            // 更新图片卡片的选中状态 UI
            if (imageManager && imageManager.updateSelectionUI) {
                imageManager.updateSelectionUI();
            }
        });
        
        // 任务 21.2: 实现 FavoriteManager 收藏变化事件监听
        // 当收藏状态变化时，更新图片卡片的收藏图标
        favoriteManager.on('favoriteChanged', (data) => {
            console.log('收藏状态变化:', data);
            
            // 更新单个图片卡片的收藏图标
            updateImageFavoriteIcon(data.imageId, data.isFavorite);
            
            // 如果在收藏相册中且取消收藏，则从列表中移除
            if (imageManager.currentAlbumId === -1 && !data.isFavorite) {
                imageManager.loadImages();
            }
        });
        
        // 任务 21.3: 实现批量操作完成事件监听
        // 当批量操作完成时，刷新图片列表并清空选中状态
        document.addEventListener('batchOperationCompleted', (e) => {
            console.log('批量操作完成:', e.detail);
            
            // 刷新图片列表
            if (imageManager.currentAlbumId !== null) {
                imageManager.loadImages();
            }
            
            // 清空选中状态（删除和移动操作会自动清空，这里是保险措施）
            if (e.detail.operation === 'delete' || e.detail.operation === 'move') {
                selectionManager.clearSelection();
            }
        });
        
        // 任务 21.4: 实现图片删除后更新选中状态
        // 监听单个图片删除事件
        document.addEventListener('imageDeleted', (e) => {
            console.log('图片已删除:', e.detail);
            
            const imageId = e.detail.imageId;
            
            // 从 SelectionManager 中移除该图片
            if (selectionManager.isSelected(imageId)) {
                selectionManager.toggleSelection(imageId);
            }
            
            // 从 FavoriteManager 缓存中移除
            favoriteManager.updateCache(imageId, false);
        });
        
        // 任务 21.5: 实现图片移动后更新选中状态
        // 监听图片移动事件（批量移动会触发 batchOperationCompleted）
        document.addEventListener('imageMoved', (e) => {
            console.log('图片已移动:', e.detail);
            
            const imageId = e.detail.imageId;
            
            // 从 SelectionManager 中移除该图片
            if (selectionManager.isSelected(imageId)) {
                selectionManager.toggleSelection(imageId);
            }
        });

        console.log('组件连接完成');
        
        // 任务 10.10: 绑定批量操作工具栏按钮事件
        initBatchToolbarEvents();
        
        // 任务 17: 初始化键盘快捷键
        initKeyboardShortcuts();

        // 加载统计信息
        await loadStats();

        // 监听图片预览事件
        document.addEventListener('imagePreview', (e) => {
            currentImages = e.detail.images;
            currentImageIndex = e.detail.currentIndex;
            openModal();
        });

        console.log('应用初始化完成');
    } catch (error) {
        console.error('应用初始化失败:', error);
        alert('应用初始化失败: ' + error.message + '\n\n请刷新页面重试（Ctrl + F5）');
    }
}

/**
 * 加载统计信息
 */
async function loadStats() {
    try {
        const response = await apiClient.getStats();
        const stats = response.data;

        // 更新统计信息显示
        document.getElementById('stats-albums').textContent = `${stats.total_albums} 个相册`;
        document.getElementById('stats-images').textContent = `${stats.total_images} 张图片`;
        document.getElementById('stats-size').textContent = formatFileSize(stats.total_size);
    } catch (error) {
        console.error('加载统计信息失败:', error);
    }
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的大小
 */
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

/**
 * 打开图片预览模态框
 */
function openModal() {
    if (currentImages.length === 0) return;

    const modal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');

    if (modal && modalImage) {
        const image = currentImages[currentImageIndex];
        modalImage.src = image.url;
        modalImage.alt = image.file_name;
        modal.style.display = 'flex';

        // 添加键盘导航
        document.addEventListener('keydown', handleKeyPress);
    }
}

/**
 * 关闭图片预览模态框
 */
function closeModal() {
    const modal = document.getElementById('image-modal');
    if (modal) {
        modal.style.display = 'none';
        document.removeEventListener('keydown', handleKeyPress);
    }
}

/**
 * 上一张图片
 */
function prevImage() {
    if (currentImageIndex > 0) {
        currentImageIndex--;
        updateModalImage();
    }
}

/**
 * 下一张图片
 */
function nextImage() {
    if (currentImageIndex < currentImages.length - 1) {
        currentImageIndex++;
        updateModalImage();
    }
}

/**
 * 更新模态框图片
 */
function updateModalImage() {
    const modalImage = document.getElementById('modal-image');
    if (modalImage && currentImages[currentImageIndex]) {
        const image = currentImages[currentImageIndex];
        modalImage.src = image.url;
        modalImage.alt = image.file_name;
    }
}

/**
 * 处理键盘按键
 * @param {KeyboardEvent} e - 键盘事件
 */
function handleKeyPress(e) {
    switch (e.key) {
        case 'Escape':
            closeModal();
            break;
        case 'ArrowLeft':
            prevImage();
            break;
        case 'ArrowRight':
            nextImage();
            break;
    }
}

/**
 * 任务 10.10: 初始化批量操作工具栏事件
 */
function initBatchToolbarEvents() {
    // 全选按钮
    const selectAllBtn = document.getElementById('select-all-btn');
    if (selectAllBtn) {
        selectAllBtn.addEventListener('click', () => {
            if (selectionManager) {
                selectionManager.selectAll();
            }
        });
    }
    
    // 取消全选按钮
    const deselectAllBtn = document.getElementById('deselect-all-btn');
    if (deselectAllBtn) {
        deselectAllBtn.addEventListener('click', () => {
            if (selectionManager) {
                selectionManager.clearSelection();
            }
        });
    }
    
    // 批量删除按钮
    const batchDeleteBtn = document.getElementById('batch-delete-images-btn');
    if (batchDeleteBtn) {
        batchDeleteBtn.addEventListener('click', async () => {
            if (!selectionManager || !batchOperations) {
                return;
            }
            
            const selectedImages = selectionManager.getSelectedImages();
            if (selectedImages.length === 0) {
                alert('请先选择要删除的图片');
                return;
            }
            
            try {
                await batchOperations.batchDelete(selectedImages);
            } catch (error) {
                console.error('批量删除失败:', error);
            }
        });
    }
    
    // 批量复制按钮
    const batchCopyBtn = document.getElementById('batch-copy-btn');
    if (batchCopyBtn) {
        batchCopyBtn.addEventListener('click', async () => {
            if (!selectionManager || !batchOperations) {
                return;
            }
            
            const selectedImages = selectionManager.getSelectedImages();
            if (selectedImages.length === 0) {
                alert('请先选择要复制的图片');
                return;
            }
            
            try {
                await batchOperations.batchCopy(selectedImages);
            } catch (error) {
                console.error('批量复制失败:', error);
            }
        });
    }
    
    // 批量移动按钮
    const batchMoveBtn = document.getElementById('batch-move-btn');
    if (batchMoveBtn) {
        batchMoveBtn.addEventListener('click', async () => {
            if (!selectionManager || !batchOperations) {
                return;
            }
            
            const selectedImages = selectionManager.getSelectedImages();
            if (selectedImages.length === 0) {
                alert('请先选择要移动的图片');
                return;
            }
            
            try {
                await batchOperations.batchMove(selectedImages);
            } catch (error) {
                console.error('批量移动失败:', error);
            }
        });
    }
    
    console.log('批量操作工具栏事件已绑定');
}

/**
 * 任务 21.1: 更新批量操作工具栏显示
 * @param {number} selectedCount - 选中的图片数量
 */
function updateBatchToolbar(selectedCount) {
    const toolbar = document.getElementById('batch-toolbar');
    const countDisplay = document.getElementById('selected-count');
    
    if (toolbar) {
        // 至少选中一张图片时显示工具栏
        if (selectedCount > 0) {
            toolbar.style.display = 'flex';
        } else {
            toolbar.style.display = 'none';
        }
    }
    
    if (countDisplay) {
        // 更新选中计数显示
        countDisplay.textContent = `已选中 ${selectedCount} 张图片`;
    }
}

/**
 * 任务 21.6: 更新图片卡片的收藏图标
 * @param {number} imageId - 图片 ID
 * @param {boolean} isFavorite - 是否收藏
 */
function updateImageFavoriteIcon(imageId, isFavorite) {
    // 查找对应的图片卡片
    const imageCard = document.querySelector(`.image-card[data-image-id="${imageId}"]`);
    
    if (!imageCard) {
        return;
    }
    
    // 查找或创建收藏图标
    let favoriteBadge = imageCard.querySelector('.favorite-badge');
    
    if (isFavorite) {
        // 添加收藏图标
        if (!favoriteBadge) {
            const imageWrapper = imageCard.querySelector('.image-wrapper');
            if (imageWrapper) {
                favoriteBadge = document.createElement('div');
                favoriteBadge.className = 'favorite-badge';
                favoriteBadge.innerHTML = '<i class="fas fa-heart"></i>';
                imageWrapper.appendChild(favoriteBadge);
            }
        }
    } else {
        // 移除收藏图标
        if (favoriteBadge) {
            favoriteBadge.remove();
        }
    }
}

// 点击模态框背景关闭
document.addEventListener('click', (e) => {
    const modal = document.getElementById('image-modal');
    if (e.target === modal) {
        closeModal();
    }
});

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initApp);


/**
 * 任务 17: 初始化键盘快捷键
 */
function initKeyboardShortcuts() {
    // 检查 KeyboardHandler 是否存在
    if (typeof KeyboardHandler === 'undefined') {
        console.warn('KeyboardHandler 未定义，跳过快捷键初始化');
        return;
    }
    
    // 创建键盘处理器实例
    window.keyboardHandler = new KeyboardHandler();
    
    // 任务 17.1: 注册 Ctrl+A（全选）
    keyboardHandler.register('Ctrl+A', () => {
        if (selectionManager) {
            selectionManager.selectAll();
        }
    }, '全选当前页面的所有图片', 'image');
    
    // 任务 17.2: 注册 Escape（取消选中）
    keyboardHandler.register('Escape', () => {
        if (selectionManager) {
            selectionManager.clearSelection();
        }
    }, '取消所有图片的选中状态', 'image');
    
    // 任务 17.3: 注册 Delete（删除选中）
    keyboardHandler.register('Delete', async () => {
        if (!selectionManager || !batchOperations) {
            return;
        }
        
        const selectedImages = selectionManager.getSelectedImages();
        if (selectedImages.length === 0) {
            return;
        }
        
        try {
            await batchOperations.batchDelete(selectedImages);
        } catch (error) {
            console.error('批量删除失败:', error);
        }
    }, '删除选中的图片', 'image');
    
    // 任务 17.4: 注册 F（收藏/取消收藏）
    keyboardHandler.register('F', async () => {
        // 检查是否在 Modal Viewer 中
        const modalViewer = window.modalViewer;
        if (modalViewer && modalViewer.currentImage) {
            try {
                await modalViewer.toggleFavorite();
            } catch (error) {
                console.error('切换收藏状态失败:', error);
            }
        }
    }, '收藏/取消收藏当前图片', 'image');
    
    // 任务 17.5: 注册 ?（显示帮助）
    keyboardHandler.register('Shift+/', () => {
        keyboardHandler.showHelp();
    }, '显示快捷键帮助', 'help');
    
    // 任务 17.6: 确保输入框获得焦点时禁用快捷键（除了 Escape）
    // 这已经在 KeyboardHandler 中实现了
    
    console.log('键盘快捷键已初始化');
}

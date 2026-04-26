/**
 * 收藏功能点击测试脚本
 * 
 * 使用方法：
 * 1. 打开 Gallery 页面
 * 2. 打开"我的收藏"相册
 * 3. 按 F12 打开控制台
 * 4. 复制粘贴这个脚本
 */

console.log('%c🧪 收藏功能测试工具已加载', 'color: #667eea; font-size: 16px; font-weight: bold;');

// 测试收藏图标点击
window.testFavoriteClick = function() {
    console.log('\n%c=== 测试收藏图标点击 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    // 1. 检查收藏图标
    const favoriteIcons = document.querySelectorAll('.card-favorite-icon');
    console.log(`找到 ${favoriteIcons.length} 个收藏图标`);
    
    if (favoriteIcons.length === 0) {
        console.error('❌ 没有找到收藏图标');
        return;
    }
    
    // 2. 检查第一个图标
    const firstIcon = favoriteIcons[0];
    console.log('第一个收藏图标:', firstIcon);
    console.log('  - data-image-id:', firstIcon.dataset.imageId);
    console.log('  - onclick:', firstIcon.onclick);
    console.log('  - 是否已收藏:', firstIcon.classList.contains('favorited'));
    
    // 3. 检查 favoriteIntegration
    if (window.favoriteIntegration) {
        console.log('✓ favoriteIntegration 存在');
        console.log('  - toggleFavorite:', typeof window.favoriteIntegration.toggleFavorite);
    } else {
        console.error('❌ favoriteIntegration 不存在');
    }
    
    // 4. 模拟点击
    console.log('\n尝试模拟点击第一个收藏图标...');
    try {
        firstIcon.click();
        console.log('✓ 点击事件已触发');
    } catch (error) {
        console.error('❌ 点击失败:', error);
    }
};

// 测试图片卡片点击
window.testCardClick = function() {
    console.log('\n%c=== 测试图片卡片点击 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    // 1. 检查图片卡片
    const cards = document.querySelectorAll('.photo-card');
    console.log(`找到 ${cards.length} 张图片卡片`);
    
    if (cards.length === 0) {
        console.error('❌ 没有找到图片卡片');
        return;
    }
    
    // 2. 检查第一张卡片
    const firstCard = cards[0];
    console.log('第一张图片卡片:', firstCard);
    console.log('  - data-image-id:', firstCard.dataset.imageId);
    console.log('  - data-image-index:', firstCard.dataset.imageIndex);
    console.log('  - onclick:', firstCard.onclick);
    
    // 3. 检查 galleryModal
    if (window.galleryModal) {
        console.log('✓ galleryModal 存在');
        console.log('  - open:', typeof window.galleryModal.open);
    } else {
        console.error('❌ galleryModal 不存在');
    }
    
    // 4. 模拟点击
    console.log('\n尝试模拟点击第一张图片...');
    try {
        firstCard.click();
        console.log('✓ 点击事件已触发');
    } catch (error) {
        console.error('❌ 点击失败:', error);
    }
};

// 手动触发收藏切换
window.manualToggleFavorite = function(imageId) {
    console.log('\n%c=== 手动切换收藏 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    if (!imageId) {
        const firstCard = document.querySelector('.photo-card');
        imageId = parseInt(firstCard?.dataset.imageId);
        console.log('使用第一张图片的 ID:', imageId);
    }
    
    if (!imageId) {
        console.error('❌ 无效的图片 ID');
        return;
    }
    
    if (window.favoriteIntegration) {
        console.log('调用 favoriteIntegration.toggleFavorite...');
        window.favoriteIntegration.toggleFavorite(imageId);
    } else {
        console.error('❌ favoriteIntegration 不存在');
    }
};

// 检查收藏相册状态
window.checkFavoriteAlbum = function() {
    console.log('\n%c=== 检查收藏相册状态 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    // 1. 检查收藏相册是否激活
    const favoriteAlbum = document.querySelector('.favorite-album');
    const isActive = favoriteAlbum?.classList.contains('active');
    console.log('收藏相册:', favoriteAlbum ? '✓ 存在' : '✗ 不存在');
    console.log('是否激活:', isActive ? '✓ 是' : '✗ 否');
    
    // 2. 检查图片数据
    const images = window.galleryImages?.config?.allImages;
    console.log('图片数据:', images ? `✓ ${images.length} 张` : '✗ 不存在');
    
    // 3. 检查图片卡片
    const cards = document.querySelectorAll('.photo-card');
    console.log('图片卡片:', `${cards.length} 张`);
    
    // 4. 检查收藏图标
    const favoriteIcons = document.querySelectorAll('.card-favorite-icon');
    console.log('收藏图标:', `${favoriteIcons.length} 个`);
    
    // 5. 检查收藏缓存
    if (window.favoriteIntegration) {
        console.log('收藏缓存大小:', window.favoriteIntegration.favoriteCache.size);
    }
};

// 监听收藏图标点击
window.monitorFavoriteClicks = function() {
    console.log('\n%c=== 开始监听收藏图标点击 ===', 'color: #667eea; font-size: 14px; font-weight: bold;');
    
    document.addEventListener('click', (e) => {
        const favoriteIcon = e.target.closest('.card-favorite-icon');
        if (favoriteIcon) {
            console.log('🖱️ 收藏图标被点击');
            console.log('  - 图片 ID:', favoriteIcon.dataset.imageId);
            console.log('  - 当前状态:', favoriteIcon.classList.contains('favorited') ? '已收藏' : '未收藏');
        }
    }, true);
    
    console.log('✓ 监听器已添加');
};

// 显示帮助
console.log('\n%c可用命令:', 'color: #4299e1; font-size: 14px; font-weight: bold;');
console.log('  testFavoriteClick()       - 测试收藏图标点击');
console.log('  testCardClick()           - 测试图片卡片点击');
console.log('  manualToggleFavorite(id)  - 手动切换收藏');
console.log('  checkFavoriteAlbum()      - 检查收藏相册状态');
console.log('  monitorFavoriteClicks()   - 监听收藏图标点击');

console.log('\n%c快速测试:', 'color: #48bb78; font-size: 14px; font-weight: bold;');
console.log('1. 运行 checkFavoriteAlbum() 检查状态');
console.log('2. 运行 testFavoriteClick() 测试收藏图标');
console.log('3. 运行 testCardClick() 测试图片点击');

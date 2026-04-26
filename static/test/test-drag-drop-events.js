/**
 * 拖拽事件调试脚本
 * 
 * 使用方法：
 * 1. 打开 Gallery 页面
 * 2. 按 F12 打开控制台
 * 3. 复制粘贴这个脚本
 * 4. 尝试拖拽图片到相册
 */

console.log('%c🔍 拖拽事件调试器已加载', 'color: #667eea; font-size: 16px; font-weight: bold;');

// 监听所有拖拽相关事件
const albumList = document.getElementById('album-list');

if (albumList) {
    console.log('✓ 找到 album-list 元素');
    
    // dragover 事件
    albumList.addEventListener('dragover', (e) => {
        const albumItem = e.target.closest('.album-item');
        if (albumItem) {
            console.log('📍 dragover:', albumItem.dataset.albumName);
        }
    }, true);
    
    // dragenter 事件
    albumList.addEventListener('dragenter', (e) => {
        const albumItem = e.target.closest('.album-item');
        if (albumItem) {
            console.log('📍 dragenter:', albumItem.dataset.albumName);
        }
    }, true);
    
    // dragleave 事件
    albumList.addEventListener('dragleave', (e) => {
        const albumItem = e.target.closest('.album-item');
        if (albumItem) {
            console.log('📍 dragleave:', albumItem.dataset.albumName);
        }
    });
    
    // drop 事件
    albumList.addEventListener('drop', (e) => {
        console.log('%c📍 DROP 事件触发！', 'color: #48bb78; font-size: 14px; font-weight: bold;');
        const albumItem = e.target.closest('.album-item');
        if (albumItem) {
            console.log('目标相册:', albumItem.dataset.albumName);
            console.log('相册 ID:', albumItem.dataset.albumId);
        }
    }, true);
    
    console.log('✓ 事件监听器已添加');
    console.log('现在尝试拖拽图片到相册，查看控制台输出');
} else {
    console.error('✗ 未找到 album-list 元素');
}

// 检查相册元素
const albumItems = document.querySelectorAll('.album-item');
console.log(`找到 ${albumItems.length} 个相册元素`);

albumItems.forEach((item, index) => {
    console.log(`相册 ${index + 1}:`, {
        name: item.dataset.albumName,
        id: item.dataset.albumId,
        classes: item.className
    });
});

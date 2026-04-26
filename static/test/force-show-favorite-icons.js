/**
 * 强制显示收藏图标 - 调试脚本
 * 
 * 使用方法：
 * 1. 在浏览器控制台中运行此脚本
 * 2. 或在 gallery.html 中引入此脚本
 */

(function() {
    console.log('🔧 强制显示收藏图标脚本已启动');
    
    // 等待 DOM 加载完成
    function init() {
        // 1. 强制显示所有收藏图标
        const favoriteIcons = document.querySelectorAll('.card-favorite-icon');
        console.log(`找到 ${favoriteIcons.length} 个收藏图标`);
        
        favoriteIcons.forEach((icon, index) => {
            // 强制设置样式
            icon.style.opacity = '1 !important';
            icon.style.zIndex = '1000';
            icon.style.display = 'flex';
            icon.style.visibility = 'visible';
            icon.style.pointerEvents = 'auto';
            
            // 添加明显的边框（调试用）
            icon.style.border = '2px solid yellow';
            
            console.log(`图标 ${index + 1} 已强制显示`);
        });
        
        // 2. 添加全局 CSS 规则
        const style = document.createElement('style');
        style.textContent = `
            /* 强制显示收藏图标 */
            .card-favorite-icon {
                opacity: 1 !important;
                z-index: 1000 !important;
                display: flex !important;
                visibility: visible !important;
                background: rgba(255, 0, 0, 0.8) !important;  /* 红色背景，更明显 */
            }
            
            .card-favorite-icon:hover {
                transform: scale(1.3) !important;
                background: rgba(255, 0, 0, 1) !important;
            }
            
            /* 确保图标在最上层 */
            .thumbnail-container {
                position: relative !important;
            }
        `;
        document.head.appendChild(style);
        console.log('✓ 全局 CSS 规则已添加');
        
        // 3. 监听新创建的图片卡片
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('photo-card')) {
                        const icon = node.querySelector('.card-favorite-icon');
                        if (icon) {
                            icon.style.opacity = '1';
                            icon.style.zIndex = '1000';
                            icon.style.border = '2px solid yellow';
                            console.log('新图片卡片的收藏图标已强制显示');
                        }
                    }
                });
            });
        });
        
        const container = document.getElementById('gallery-container');
        if (container) {
            observer.observe(container, { childList: true, subtree: true });
            console.log('✓ 已开始监听新创建的图片卡片');
        }
        
        // 4. 诊断信息
        console.log('\n=== 诊断信息 ===');
        console.log('Font Awesome:', !!document.querySelector('.fas.fa-heart'));
        console.log('favoriteIntegration:', typeof window.favoriteIntegration);
        console.log('图片卡片数量:', document.querySelectorAll('.photo-card').length);
        console.log('收藏图标数量:', favoriteIcons.length);
        
        if (favoriteIcons.length === 0) {
            console.warn('⚠ 警告：没有找到收藏图标！');
            console.log('可能的原因：');
            console.log('1. 图片还未加载');
            console.log('2. createPhotoCard 函数未正确创建收藏图标');
            console.log('3. 收藏图标被移除或未添加到 DOM');
        }
        
        console.log('\n✓ 强制显示脚本执行完成');
        console.log('如果仍然看不到收藏图标，请检查：');
        console.log('1. 是否有图片数据');
        console.log('2. createPhotoCard 函数是否被调用');
        console.log('3. 浏览器控制台是否有错误');
    }
    
    // 如果 DOM 已加载，立即执行；否则等待加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

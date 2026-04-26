// 等待一小段时间确保脚本加载完成
        setTimeout(() => {
            console.group('🔍 收藏功能加载检查');
            console.log('1. window.favoriteIntegration:', window.favoriteIntegration);
            console.log('2. typeof favoriteIntegration:', typeof window.favoriteIntegration);
            
            if (window.favoriteIntegration) {
                console.log('✓ 收藏功能已加载');
                console.log('3. 可用方法:', Object.getOwnPropertyNames(Object.getPrototypeOf(window.favoriteIntegration)));
            } else {
                console.error('✗ 收藏功能未加载！');
                console.error('请检查：');
                console.error('- /static/js/favorite-integration.js 是否可访问');
                console.error('- 浏览器控制台是否有 JavaScript 错误');
            }
            console.groupEnd();
        }, 1000);
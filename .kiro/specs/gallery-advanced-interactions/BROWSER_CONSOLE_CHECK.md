# 浏览器控制台检查脚本

## 如何使用

1. 打开 `http://localhost:8000/scripts/gallery.html`
2. 按 F12 打开浏览器开发者工具
3. 切换到 Console（控制台）标签
4. 复制以下脚本并粘贴到控制台中运行

## 检查脚本

### 1. 基础检查
```javascript
// 检查 Font Awesome 是否加载
console.log('=== Font Awesome 检查 ===');
const faIcon = document.querySelector('.fas.fa-heart');
if (faIcon) {
    const style = window.getComputedStyle(faIcon);
    console.log('✓ Font Awesome 图标存在');
    console.log('字体族:', style.fontFamily);
} else {
    console.log('✗ Font Awesome 图标不存在');
}

// 检查收藏图标元素
console.log('\n=== 收藏图标检查 ===');
const favoriteIcons = document.querySelectorAll('.card-favorite-icon');
console.log('收藏图标数量:', favoriteIcons.length);

if (favoriteIcons.length > 0) {
    console.log('✓ 收藏图标已创建');
    
    // 检查第一个收藏图标
    const firstIcon = favoriteIcons[0];
    const rect = firstIcon.getBoundingClientRect();
    const style = window.getComputedStyle(firstIcon);
    
    console.log('第一个收藏图标信息:');
    console.log('  位置:', `(${Math.round(rect.left)}, ${Math.round(rect.top)})`);
    console.log('  尺寸:', `${Math.round(rect.width)} x ${Math.round(rect.height)}`);
    console.log('  opacity:', style.opacity);
    console.log('  z-index:', style.zIndex);
    console.log('  display:', style.display);
    console.log('  visibility:', style.visibility);
    console.log('  可见:', rect.width > 0 && rect.height > 0 && style.opacity > 0);
} else {
    console.log('✗ 没有找到收藏图标');
}

// 检查复选框
console.log('\n=== 复选框检查 ===');
const checkboxes = document.querySelectorAll('.image-checkbox');
console.log('复选框数量:', checkboxes.length);

// 检查 favoriteIntegration
console.log('\n=== JavaScript 对象检查 ===');
console.log('window.favoriteIntegration:', typeof window.favoriteIntegration);
console.log('window.selectionManager:', typeof window.selectionManager);
console.log('window.batchOperations:', typeof window.batchOperations);

if (window.favoriteIntegration) {
    console.log('✓ favoriteIntegration 已初始化');
    console.log('  缓存大小:', window.favoriteIntegration.favoriteCache.size);
} else {
    console.log('✗ favoriteIntegration 未初始化');
}
```

### 2. 详细检查（如果基础检查通过）
```javascript
// 检查所有图片卡片
console.log('\n=== 图片卡片详细检查 ===');
const cards = document.querySelectorAll('.photo-card');
console.log('图片卡片总数:', cards.length);

if (cards.length > 0) {
    const firstCard = cards[0];
    console.log('\n第一张卡片结构:');
    console.log('  data-image-id:', firstCard.dataset.imageId);
    console.log('  子元素:');
    
    const thumbContainer = firstCard.querySelector('.thumbnail-container');
    if (thumbContainer) {
        console.log('    ✓ thumbnail-container 存在');
        console.log('    子元素列表:');
        Array.from(thumbContainer.children).forEach((child, i) => {
            console.log(`      ${i + 1}. ${child.className}`);
        });
        
        const favoriteIcon = thumbContainer.querySelector('.card-favorite-icon');
        if (favoriteIcon) {
            console.log('    ✓ card-favorite-icon 存在');
            console.log('      innerHTML:', favoriteIcon.innerHTML);
            console.log('      classList:', Array.from(favoriteIcon.classList).join(', '));
        } else {
            console.log('    ✗ card-favorite-icon 不存在');
        }
        
        const checkbox = thumbContainer.querySelector('.image-checkbox');
        if (checkbox) {
            console.log('    ✓ image-checkbox 存在');
        } else {
            console.log('    ✗ image-checkbox 不存在');
        }
    } else {
        console.log('    ✗ thumbnail-container 不存在');
    }
}
```

### 3. 手动测试收藏功能
```javascript
// 测试收藏功能
console.log('\n=== 收藏功能测试 ===');

if (window.favoriteIntegration && favoriteIcons.length > 0) {
    const testImageId = parseInt(favoriteIcons[0].dataset.imageId);
    console.log('测试图片 ID:', testImageId);
    
    // 检查当前收藏状态
    const isFavorite = window.favoriteIntegration.isFavorite(testImageId);
    console.log('当前收藏状态:', isFavorite);
    
    // 切换收藏状态
    console.log('尝试切换收藏状态...');
    window.favoriteIntegration.toggleCardFavorite(testImageId)
        .then(() => {
            const newStatus = window.favoriteIntegration.isFavorite(testImageId);
            console.log('✓ 切换成功！新状态:', newStatus);
        })
        .catch(error => {
            console.log('✗ 切换失败:', error.message);
        });
} else {
    console.log('✗ 无法测试：favoriteIntegration 或收藏图标不存在');
}
```

### 4. 强制显示收藏图标（调试用）
```javascript
// 如果收藏图标存在但不可见，强制显示
console.log('\n=== 强制显示收藏图标 ===');

document.querySelectorAll('.card-favorite-icon').forEach((icon, i) => {
    icon.style.opacity = '1';
    icon.style.zIndex = '1000';
    icon.style.background = 'rgba(255, 0, 0, 0.8)';  // 红色背景，更明显
    console.log(`图标 ${i + 1} 已强制显示`);
});

console.log('✓ 所有收藏图标已强制显示为红色背景');
```

### 5. 检查 CSS 样式
```javascript
// 检查 CSS 规则
console.log('\n=== CSS 规则检查 ===');

const styleSheets = Array.from(document.styleSheets);
let foundRule = false;

styleSheets.forEach(sheet => {
    try {
        const rules = Array.from(sheet.cssRules || sheet.rules || []);
        rules.forEach(rule => {
            if (rule.selectorText && rule.selectorText.includes('card-favorite-icon')) {
                console.log('找到 CSS 规则:', rule.selectorText);
                console.log('  样式:', rule.style.cssText);
                foundRule = true;
            }
        });
    } catch (e) {
        // 跨域样式表无法访问
    }
});

if (!foundRule) {
    console.log('✗ 未找到 .card-favorite-icon 的 CSS 规则');
}
```

## 常见问题和解决方案

### 问题 1: 收藏图标数量为 0
**原因**: 图片卡片未正确创建或 createPhotoCard 函数有问题
**解决方案**:
1. 检查是否有图片数据
2. 检查 createPhotoCard 函数是否被调用
3. 检查浏览器控制台是否有 JavaScript 错误

### 问题 2: 收藏图标存在但不可见
**原因**: CSS 样式问题（opacity 太低、z-index 被覆盖等）
**解决方案**:
1. 运行"强制显示收藏图标"脚本
2. 检查 CSS 规则是否正确应用
3. 检查是否有其他元素遮挡

### 问题 3: favoriteIntegration 未定义
**原因**: favorite-integration.js 未加载或加载失败
**解决方案**:
1. 检查 Network 标签，确认脚本是否加载成功
2. 检查脚本路径是否正确：`/scripts/favorite-integration.js`
3. 检查浏览器控制台是否有加载错误

### 问题 4: Font Awesome 图标不显示
**原因**: Font Awesome CDN 未加载或被阻止
**解决方案**:
1. 检查 Network 标签，确认 CDN 请求是否成功
2. 尝试使用其他 CDN 或本地文件
3. 检查浏览器是否启用了广告拦截器

## 快速诊断命令

```javascript
// 一键诊断
(function() {
    const results = {
        fontAwesome: !!document.querySelector('.fas.fa-heart'),
        favoriteIcons: document.querySelectorAll('.card-favorite-icon').length,
        checkboxes: document.querySelectorAll('.image-checkbox').length,
        favoriteIntegration: typeof window.favoriteIntegration !== 'undefined',
        selectionManager: typeof window.selectionManager !== 'undefined',
        photoCards: document.querySelectorAll('.photo-card').length
    };
    
    console.table(results);
    
    const allGood = Object.values(results).every(v => v > 0 || v === true);
    if (allGood) {
        console.log('✓ 所有检查通过！');
    } else {
        console.log('✗ 发现问题，请查看上面的表格');
    }
    
    return results;
})();
```

## 下一步

根据检查结果：
1. 如果所有检查都通过，但仍看不到收藏按钮 → 运行"强制显示"脚本
2. 如果 favoriteIntegration 未定义 → 检查脚本加载
3. 如果收藏图标数量为 0 → 检查 createPhotoCard 函数
4. 如果 Font Awesome 未加载 → 检查 CDN 连接

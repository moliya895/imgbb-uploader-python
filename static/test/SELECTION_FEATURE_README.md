# 图片选择功能使用说明

## 功能概述

图片选择功能允许用户通过多种方式选择图片，包括：
- 单选模式
- 多选模式（Ctrl + 点击）
- 范围选择（Shift + 点击）
- 复选框选择

## 文件结构

```
static/
├── js/
│   ├── selection-manager.js    # 选择管理器（核心逻辑）
│   └── image-manager.js         # 图片管理器（已集成选择功能）
├── css/
│   └── selection.css            # 选择样式
└── test/
    └── test-selection.html      # 功能测试页面
```

## 快速开始

### 1. 引入必要的文件

```html
<!-- 引入 Font Awesome（用于图标） -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

<!-- 引入选择样式 -->
<link rel="stylesheet" href="/static/css/selection.css">

<!-- 引入 SelectionManager -->
<script type="module">
    import SelectionManager from '/static/js/selection-manager.js';
    window.selectionManager = new SelectionManager();
</script>
```

### 2. HTML 结构

图片卡片需要包含以下元素：

```html
<div class="image-card" data-image-id="1">
    <div class="image-wrapper">
        <!-- 复选框 -->
        <div class="image-checkbox">
            <input type="checkbox" 
                   id="checkbox-1" 
                   class="checkbox-input"
                   data-image-id="1">
            <label for="checkbox-1" class="checkbox-label">
                <i class="fas fa-check"></i>
            </label>
        </div>
        
        <!-- 收藏图标（可选） -->
        <div class="favorite-badge">
            <i class="fas fa-heart"></i>
        </div>
        
        <img src="image.jpg" alt="图片">
    </div>
    <div class="image-info">
        <div class="image-name">图片名称</div>
    </div>
</div>
```

### 3. 绑定事件

```javascript
// 设置图片列表
selectionManager.setImageList(images);

// 绑定复选框事件
document.querySelectorAll('.checkbox-input').forEach(checkbox => {
    checkbox.addEventListener('change', (e) => {
        const imageId = parseInt(e.target.dataset.imageId);
        selectionManager.handleCheckboxChange(imageId);
    });
});

// 绑定图片卡片点击事件
document.querySelectorAll('.image-card').forEach(card => {
    card.addEventListener('click', (e) => {
        if (e.target.closest('.checkbox-input')) return;
        
        const imageId = parseInt(card.dataset.imageId);
        selectionManager.handleClick(imageId, e);
    });
});

// 监听选择变化
selectionManager.on('selectionChanged', (data) => {
    console.log('选中数量:', data.selectedCount);
    updateUI();
});
```

### 4. 更新 UI

```javascript
function updateUI() {
    document.querySelectorAll('.image-card').forEach(card => {
        const imageId = parseInt(card.dataset.imageId);
        const isSelected = selectionManager.isSelected(imageId);
        
        // 更新复选框
        const checkbox = card.querySelector('.checkbox-input');
        if (checkbox) checkbox.checked = isSelected;
        
        // 更新样式
        card.classList.toggle('selected', isSelected);
    });
}
```

## API 参考

### SelectionManager

#### 构造函数
```javascript
const selectionManager = new SelectionManager();
```

#### 方法

##### setImageList(imageList)
设置当前图片列表

```javascript
selectionManager.setImageList([
    { id: 1, file_name: 'image1.jpg' },
    { id: 2, file_name: 'image2.jpg' }
]);
```

##### toggleSelection(imageId)
切换单个图片的选中状态

```javascript
selectionManager.toggleSelection(1);
```

##### selectRange(startIndex, endIndex)
选中范围内的所有图片

```javascript
selectionManager.selectRange(0, 5);
```

##### selectAll()
全选当前页面的所有图片

```javascript
selectionManager.selectAll();
```

##### clearSelection()
清空所有选中

```javascript
selectionManager.clearSelection();
```

##### isSelected(imageId)
检查图片是否被选中

```javascript
const selected = selectionManager.isSelected(1);
```

##### getSelectedImages()
获取所有选中的图片 ID

```javascript
const selectedIds = selectionManager.getSelectedImages();
// 返回: [1, 3, 5]
```

##### getSelectedCount()
获取选中图片的数量

```javascript
const count = selectionManager.getSelectedCount();
```

##### handleClick(imageId, event)
处理图片点击事件（支持 Ctrl/Shift 键）

```javascript
card.addEventListener('click', (e) => {
    selectionManager.handleClick(imageId, e);
});
```

##### handleCheckboxChange(imageId)
处理复选框变化事件

```javascript
checkbox.addEventListener('change', () => {
    selectionManager.handleCheckboxChange(imageId);
});
```

#### 事件

##### selectionChanged
选择状态变化时触发

```javascript
selectionManager.on('selectionChanged', (data) => {
    console.log('选中的图片 ID:', data.imageId);
    console.log('是否选中:', data.selected);
    console.log('选中数量:', data.selectedCount);
});
```

## 样式说明

### CSS 类

- `.image-card` - 图片卡片容器
- `.image-card.selected` - 选中状态的图片卡片
- `.image-checkbox` - 复选框容器
- `.checkbox-input` - 复选框输入元素（隐藏）
- `.checkbox-label` - 复选框标签（可见）
- `.favorite-badge` - 收藏图标徽章

### 选中状态样式

选中的图片卡片会自动应用以下样式：
- 蓝色边框（2px solid #007bff）
- 半透明蓝色背景覆盖层（rgba(0, 123, 255, 0.1)）
- 复选框始终显示

### 悬停效果

- 悬停时显示复选框
- 悬停时复选框放大（scale: 1.1）
- 收藏图标悬停时放大（scale: 1.15）

### 过渡动画

所有交互都有平滑的过渡动画（transition: all 0.2s ease）

## 交互说明

### 单选模式
直接点击图片卡片（不按任何键）：
- 清空之前的所有选中
- 选中当前图片

### 多选模式
按住 Ctrl 键（Mac 上是 Cmd 键）点击图片卡片：
- 保持之前的选中状态
- 切换当前图片的选中状态

### 范围选择
按住 Shift 键点击图片卡片：
- 选中从上次选中的图片到当前图片之间的所有图片
- 需要先有一个已选中的图片作为起点

### 复选框选择
直接点击复选框：
- 切换当前图片的选中状态
- 不影响其他图片的选中状态

## 测试页面

访问 `/static/test/test-selection.html` 查看完整的功能演示。

测试页面包含：
- 8 张模拟图片
- 全选/取消全选按钮
- 选中计数显示
- 完整的交互功能

## 集成到现有项目

### 使用 ImageManager

如果你使用 `ImageManager` 类，选择功能已经集成：

```javascript
import ImageManager from '/static/js/image-manager.js';
import SelectionManager from '/static/js/selection-manager.js';

// 创建实例
const selectionManager = new SelectionManager();
const imageManager = new ImageManager(apiClient);

// 初始化
await imageManager.init();

// ImageManager 会自动调用 selectionManager 的方法
```

`ImageManager.renderImages()` 方法会自动：
1. 渲染复选框和收藏图标
2. 绑定选择事件
3. 监听选择变化并更新 UI

### 不使用 ImageManager

如果你有自己的渲染逻辑，只需：
1. 引入 `selection.css`
2. 创建 `SelectionManager` 实例
3. 按照 HTML 结构渲染图片卡片
4. 手动绑定事件（参考"绑定事件"部分）

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

需要支持：
- ES6 模块
- CSS Grid
- CSS 自定义属性
- Flexbox

## 常见问题

### Q: 复选框不显示？
A: 确保引入了 `selection.css` 和 Font Awesome。

### Q: 点击图片没有反应？
A: 检查是否创建了 `selectionManager` 实例并绑定了事件。

### Q: Shift 选择不工作？
A: 确保先选中了一张图片作为起点。

### Q: 样式不正确？
A: 检查 HTML 结构是否符合要求，特别是 `data-image-id` 属性。

### Q: 如何自定义样式？
A: 可以覆盖 `selection.css` 中的 CSS 变量或类样式。

## 更新日志

### v1.0.0 (2024-01-XX)
- ✅ 初始版本
- ✅ 支持单选、多选、范围选择
- ✅ 复选框和收藏图标
- ✅ 选中状态视觉反馈
- ✅ 平滑过渡动画
- ✅ 暗夜模式支持

## 许可证

MIT License

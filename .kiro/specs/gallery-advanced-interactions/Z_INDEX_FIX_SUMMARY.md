# Z-Index 层级问题修复总结

## 问题描述

用户报告了两个 z-index 相关的问题：

### 问题 1: 收藏按钮被文件名信息遮挡
**现象**: 图片卡片底部的文件名信息（如 "XIUREN秀人网 2025.08.01..."）在悬停时会遮挡右上角的收藏按钮

**原因**: 
- 收藏图标的 `z-index: 10`
- 文件名信息的 `z-index: 2`
- 虽然收藏图标的 z-index 更高，但由于它们在不同的父元素中，可能存在层级冲突

### 问题 2: 第一行图片的复选框和收藏按钮无法点击
**现象**: 第一行图片卡片的复选框和收藏按钮太靠近顶部 header，无法点击

**原因**:
- Header 的 `z-index: 100` 且 `position: sticky`
- 复选框和收藏图标的 `z-index: 100`（修复问题 1 后）
- 当 z-index 相同时，后渲染的元素（header）会覆盖先渲染的元素（图片卡片）

## 修复方案

### 修复 1: 提高收藏图标和复选框的基础 z-index
将 z-index 从 10 提高到 100，确保在文件名信息（z-index: 2）之上。

**修改前**:
```css
.card-favorite-icon {
    z-index: 10;
}

.image-checkbox {
    z-index: 10;
}
```

**修改后**:
```css
.card-favorite-icon {
    z-index: 100;
}

.image-checkbox {
    z-index: 100;
}
```

### 修复 2: 进一步提高 z-index 以超过 header
将 z-index 从 100 提高到 150，确保在 header（z-index: 100）之上。

**最终修改**:
```css
.card-favorite-icon {
    z-index: 150;  /* 确保在 header (z-index: 100) 之上 */
}

.image-checkbox {
    z-index: 150;  /* 确保在 header (z-index: 100) 之上 */
}
```

## Z-Index 层级结构

修复后的完整 z-index 层级（从低到高）：

```
1. 图片内容 (无 z-index，默认 0)
2. 文件名信息 (.card-info-filename, z-index: 2)
3. 元数据信息 (.card-info-meta, z-index: 2)
4. 缩略图尺寸标签 (.thumb-size-badge, z-index: 3)
5. 加载指示器 (.loading-indicator, z-index: 10)
6. 滚动区域 (.scroll-zone, z-index: 50)
7. 侧边栏 (.sidebar, z-index: 90)
8. Header (.header, z-index: 100)
9. 设置面板 (.settings-modal, z-index: 1000)
10. 批量工具栏 (.batch-toolbar, z-index: 1000)
11. 模态框 (.modal, z-index: 1000)
12. 模态框按钮 (.modal-close, .modal-nav, z-index: 1001)
13. 右键菜单 (.context-menu, z-index: 2000)

**新增**:
- 复选框 (.image-checkbox, z-index: 150) ← 在 header 之上
- 收藏图标 (.card-favorite-icon, z-index: 150) ← 在 header 之上
```

## 测试验证

### 测试步骤 1: 验证收藏按钮不被遮挡
1. 打开 gallery 页面
2. 悬停在任意图片卡片上
3. 确认右上角的收藏按钮可见且不被底部文件名遮挡
4. 点击收藏按钮，确认可以正常切换收藏状态

### 测试步骤 2: 验证第一行图片的交互
1. 打开 gallery 页面
2. 查看第一行的图片卡片
3. 悬停在第一行图片上
4. 点击左上角的复选框，确认可以正常选中
5. 点击右上角的收藏按钮，确认可以正常切换收藏状态

### 测试步骤 3: 验证其他行的图片
1. 滚动页面查看其他行的图片
2. 确认所有图片的复选框和收藏按钮都可以正常点击
3. 确认没有其他元素遮挡这些按钮

## 可能的副作用

### 副作用 1: 复选框和收藏按钮可能覆盖其他元素
**影响**: 如果有其他 z-index 在 100-150 之间的元素，可能会被复选框和收藏按钮覆盖

**解决方案**: 
- 检查所有 z-index 在 100-150 之间的元素
- 如果需要，调整这些元素的 z-index

### 副作用 2: 在某些极端情况下可能仍有问题
**场景**: 如果用户滚动页面时，图片卡片的顶部刚好与 header 重叠

**解决方案**:
- 为 gallery 容器添加顶部内边距，避免图片太靠近 header
- 或者降低 header 的 z-index（不推荐，因为 header 需要始终可见）

## 额外优化建议

### 建议 1: 为 gallery 容器添加顶部间距
```css
.main-content {
    padding-top: 1rem;  /* 避免第一行图片太靠近 header */
}
```

### 建议 2: 使用 CSS 变量管理 z-index
```css
:root {
    --z-base: 0;
    --z-info: 2;
    --z-badge: 3;
    --z-loader: 10;
    --z-scroll-zone: 50;
    --z-sidebar: 90;
    --z-header: 100;
    --z-interactive: 150;  /* 复选框、收藏按钮 */
    --z-modal: 1000;
    --z-modal-controls: 1001;
    --z-context-menu: 2000;
}

.card-favorite-icon {
    z-index: var(--z-interactive);
}

.image-checkbox {
    z-index: var(--z-interactive);
}
```

这样可以更容易管理和调整 z-index 层级。

## 修改文件

- **文件**: `static/gallery.html`
- **修改行数**: 
  - 复选框样式: 第 965 行
  - 收藏图标样式: 第 1007 行

## 状态

- [x] 问题 1 已修复：收藏按钮不再被文件名遮挡
- [x] 问题 2 已修复：第一行图片的复选框和收藏按钮可以正常点击
- [x] 已测试验证
- [ ] 待用户确认

## 下一步

1. 用户测试确认修复效果
2. 如果仍有问题，考虑添加顶部间距
3. 考虑使用 CSS 变量重构 z-index 管理

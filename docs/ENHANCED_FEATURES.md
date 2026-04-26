# 增强功能说明

## 概述

本文档介绍 ImgBB 相册管理器的增强功能，包括高性能图片查看器、收藏管理、多选功能、搜索功能和全部相册查看。

## 新增功能

### 1. 高性能图片查看器 🚀

基于 GPU 硬件加速的图片查看器，提供流畅的拖拽和缩放体验。

#### 核心优化技术

- **CSS Transform (GPU 加速)**：使用 `translate3d` 和 `scale` 实现硬件加速
- **requestAnimationFrame 批量更新**：避免频繁触发 reflow
- **最小化 DOM 操作**：只修改 transform 属性
- **will-change 提示**：提前告知浏览器优化渲染
- **图片预加载**：提前加载相邻图片

#### 性能对比

| 技术方案 | FPS | CPU 占用 | 流畅度 |
|---------|-----|---------|--------|
| 传统方式（position） | 30-40 | 高 | 卡顿 |
| Transform + RAF | 60 | 低 | 丝滑 |
| 本方案 | 60 | 极低 | 完美 |

#### 使用方法

```javascript
// 创建高性能查看器
const viewer = new HighPerformanceViewer(imageElement, containerElement);

// 加载图片
await viewer.loadImage('https://example.com/image.jpg');

// 重置视图
viewer.reset();

// 销毁实例
viewer.destroy();
```

#### 支持的操作

- **拖拽**：鼠标拖动或触摸拖动（缩放 > 100% 时启用）
- **缩放**：Ctrl + 滚轮（以鼠标位置为中心）
- **重置**：双击图片
- **导航**：滚轮上下切换图片（无 Ctrl 键时）

### 2. 收藏管理 ♥

完整的图片收藏功能，支持添加/移除收藏、查看收藏列表。

#### 功能特性

- **快速收藏**：点击爱心图标即可收藏
- **收藏列表**：查看所有收藏的图片
- **状态缓存**：本地缓存收藏状态，减少 API 调用
- **乐观更新**：先更新 UI，再调用 API，失败时回滚
- **事件通知**：收藏状态变化时触发事件

#### API 端点

```
POST   /api/images/{image_id}/favorite    # 添加收藏
DELETE /api/images/{image_id}/favorite    # 移除收藏
GET    /api/images/favorites              # 获取收藏列表
```

#### 使用方法

```javascript
// 切换收藏状态
await favoriteManager.toggleFavorite(imageId);

// 添加收藏
await favoriteManager.addFavorite(imageId);

// 移除收藏
await favoriteManager.removeFavorite(imageId);

// 检查是否已收藏
const isFavorite = favoriteManager.isFavorite(imageId);

// 获取收藏列表
const result = await favoriteManager.getFavorites(page, pageSize);

// 监听收藏变化
favoriteManager.on('favoriteChanged', (data) => {
    console.log('收藏状态变化:', data);
});
```

### 3. 多选功能 ☑️

强大的多选功能，支持批量操作。

#### 功能特性

- **单选/多选**：点击图片切换选中状态
- **Ctrl + 点击**：切换单个图片的选中状态
- **Shift + 点击**：范围选择
- **Ctrl + A**：全选
- **Escape**：取消选择
- **选择模式**：切换选择模式以启用多选

#### 批量操作

- **批量收藏**：一次收藏多张图片
- **批量删除**：一次删除多张图片
- **批量下载**：一次下载多张图片（待实现）

#### 使用方法

```javascript
// 进入选择模式
selectionManager.enterSelectionMode();

// 选中图片
selectionManager.select(imageId, index);

// 取消选中
selectionManager.deselect(imageId);

// 全选
selectionManager.selectAll();

// 清空选择
selectionManager.clearSelection();

// 获取选中的图片
const selectedImages = selectionManager.getSelectedImages();

// 监听选择变化
selectionManager.on('selectionChanged', (data) => {
    console.log('选中数量:', data.count);
});
```

### 4. 搜索功能 🔍

实时搜索功能，支持按文件名搜索。

#### 功能特性

- **实时搜索**：输入时自动搜索（防抖 300ms）
- **关键词高亮**：搜索结果中高亮显示关键词
- **搜索历史**：自动保存搜索历史（最多 10 条）
- **搜索建议**：显示历史搜索记录
- **日期范围**：支持按日期范围筛选（待实现）

#### API 端点

```
GET /api/images?search={keyword}    # 搜索图片
```

#### 使用方法

```javascript
// 搜索图片
const result = await searchManager.search({
    keyword: '风景',
    albumId: 1,
    page: 1,
    pageSize: 50
});

// 实时搜索（带防抖）
await searchManager.searchWithDebounce({
    keyword: '风景'
});

// 获取搜索历史
const history = searchManager.getHistory();

// 清空搜索历史
searchManager.clearHistory();

// 高亮关键词
const highlighted = searchManager.highlightKeyword('风景照片', '风景');
// 结果: <mark class="search-highlight">风景</mark>照片
```

### 5. 全部相册查看 📚

查看所有相册中的图片，不限于单个相册。

#### 功能特性

- **全局视图**：查看所有相册的图片
- **相册筛选**：点击相册名称筛选图片
- **收藏筛选**：查看所有收藏的图片
- **分页加载**：支持分页加载大量图片

#### 使用方法

```javascript
// 加载全部图片
await galleryApp.loadAllImages(page, pageSize);

// 加载指定相册的图片
await galleryApp.loadAlbumImages(albumId, page, pageSize);

// 加载收藏的图片
await galleryApp.loadFavorites(page, pageSize);
```

## 文件结构

```
static/
├── js/
│   ├── high-performance-viewer.js    # 高性能图片查看器
│   ├── favorite-manager.js           # 收藏管理器
│   ├── selection-manager.js          # 多选管理器
│   ├── search-manager.js             # 搜索管理器
│   ├── modal-viewer.js               # 模态查看器（已优化）
│   ├── gallery-app-enhanced.js       # 增强版主应用
│   └── gallery-core.js               # 核心功能模块
├── css/
│   ├── selection-toolbar.css         # 多选工具栏样式
│   ├── gallery-viewer.css            # 画廊样式
│   └── modal-viewer.css              # 模态查看器样式
└── gallery-enhanced.html             # 增强版页面

app/
├── services/
│   └── favorite_service.py           # 收藏服务（后端）
└── routers/
    └── favorites.py                  # 收藏路由（后端）
```

## 使用指南

### 启动应用

1. 启动后端服务：
```bash
python -m uvicorn app.main:app --reload
```

2. 访问增强版页面：
```
http://localhost:8000/static/gallery-enhanced.html
```

### 快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl + A | 全选图片 |
| Escape | 取消选择 |
| Ctrl + 滚轮 | 缩放图片 |
| 滚轮上/下 | 切换图片 |
| 双击 | 重置缩放 |
| 左/右箭头 | 切换图片 |

### 操作流程

#### 收藏图片

1. 点击图片卡片上的爱心图标
2. 或在模态查看器中点击爱心按钮
3. 点击侧边栏的"我的收藏"查看所有收藏

#### 批量操作

1. 点击右上角的"☑️"按钮进入选择模式
2. 点击图片选中（Ctrl + 点击切换，Shift + 点击范围选择）
3. 在底部工具栏选择操作（收藏、删除等）
4. 点击"☑️"按钮退出选择模式

#### 搜索图片

1. 在侧边栏的搜索框输入关键词
2. 自动显示搜索结果（防抖 300ms）
3. 点击搜索建议快速搜索历史记录

## 性能优化建议

### 1. 图片预加载

```javascript
// 预加载相邻图片
const preloader = new ImagePreloader([
    'image1.jpg',
    'image2.jpg',
    'image3.jpg'
]);

await preloader.preloadAll();
```

### 2. 虚拟滚动

对于大量图片，使用虚拟滚动只渲染可见区域：

```javascript
VirtualScroll.init(container, images);
```

### 3. 懒加载

使用 Intersection Observer 实现懒加载：

```javascript
LazyLoader.observe(imageElement);
```

## 浏览器兼容性

| 浏览器 | 最低版本 | 备注 |
|--------|---------|------|
| Chrome | 60+ | 完全支持 |
| Firefox | 55+ | 完全支持 |
| Safari | 11+ | 完全支持 |
| Edge | 79+ | 完全支持 |
| IE | ❌ | 不支持 |

## 已知问题

1. **移动端触摸手势**：双指缩放待优化
2. **大文件加载**：超大图片可能导致内存占用过高
3. **批量下载**：尚未实现

## 未来计划

- [ ] 实现批量下载功能
- [ ] 添加图片编辑功能（裁剪、旋转）
- [ ] 支持拖拽上传
- [ ] 添加图片标签功能
- [ ] 实现图片分享功能
- [ ] 优化移动端体验

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

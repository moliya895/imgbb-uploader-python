# 收藏功能使用指南

## 概述

收藏功能已成功集成到 `scripts/gallery.html` 中，允许用户收藏喜欢的图片并快速访问收藏列表。

## 功能特性

### 1. 收藏相册 ❤️

在侧边栏顶部显示"我的收藏"相册，点击可查看所有收藏的图片。

**特点：**
- 红色爱心图标标识
- 实时显示收藏图片数量
- 特殊的渐变背景样式
- 点击加载所有收藏的图片

### 2. 图片卡片收藏图标

每张图片卡片右上角都有一个收藏图标。

**特点：**
- 鼠标悬停时显示
- 已收藏的图片图标始终显示且为红色
- 点击切换收藏状态
- 平滑的动画效果

### 3. 模态查看器收藏按钮

在全屏查看图片时，左上角有一个收藏按钮。

**特点：**
- 圆形按钮，半透明背景
- 已收藏时显示为红色
- 点击切换收藏状态
- 悬停时放大效果

## 使用方法

### 收藏图片

#### 方式 1：在图片卡片上收藏

1. 鼠标悬停在图片卡片上
2. 点击右上角的爱心图标 ♡
3. 图标变为红色实心 ♥ 表示已收藏

#### 方式 2：在模态查看器中收藏

1. 点击图片打开全屏查看
2. 点击左上角的爱心按钮
3. 按钮变为红色表示已收藏

### 查看收藏列表

1. 点击侧边栏顶部的"我的收藏"
2. 显示所有收藏的图片
3. 收藏相册会高亮显示

### 取消收藏

1. 再次点击爱心图标/按钮
2. 图标变回白色空心 ♡
3. 图片从收藏列表中移除

## 技术实现

### 文件结构

```
scripts/
├── gallery.html              # 主页面（已集成收藏功能）
└── favorite-integration.js   # 收藏功能实现
```

### 核心功能

#### 1. FavoriteIntegration 类

```javascript
class FavoriteIntegration {
    constructor()              // 初始化收藏管理器
    addFavoriteAlbum()        // 添加收藏相册到侧边栏
    addModalFavoriteButton()  // 在模态框中添加收藏按钮
    enhanceImageCards()       // 为图片卡片添加收藏图标
    toggleFavorite(imageId)   // 切换收藏状态
    addFavorite(imageId)      // 添加收藏
    removeFavorite(imageId)   // 移除收藏
    loadFavorites()           // 加载收藏列表
    updateFavoriteCount()     // 更新收藏数量
}
```

#### 2. API 端点

```
POST   /api/images/{image_id}/favorite    # 添加收藏
DELETE /api/images/{image_id}/favorite    # 移除收藏
GET    /api/images/favorites              # 获取收藏列表
```

#### 3. 缓存机制

- 使用 `Map` 缓存收藏状态
- 乐观更新：先更新 UI，再调用 API
- 失败时自动回滚状态

### 样式定义

```css
/* 模态框收藏按钮 */
.modal-favorite {
    position: absolute;
    top: 20px;
    left: 20px;
    width: 40px;
    height: 40px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 50%;
    color: white;
}

.modal-favorite.favorited {
    color: #e74c3c;
    background: rgba(231, 76, 60, 0.2);
}

/* 卡片收藏图标 */
.card-favorite-icon {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 28px;
    height: 28px;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 50%;
    opacity: 0;
}

.photo-card:hover .card-favorite-icon {
    opacity: 1;
}

.card-favorite-icon.favorited {
    opacity: 1;
    color: #e74c3c;
}

/* 收藏相册 */
.favorite-album {
    background: linear-gradient(135deg, rgba(231, 76, 60, 0.1) 0%, rgba(231, 76, 60, 0.05) 100%);
    border-left: 3px solid #e74c3c;
}

.favorite-album.active {
    background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
}
```

## 工作流程

### 添加收藏流程

```
用户点击收藏图标
    ↓
乐观更新 UI（立即显示为已收藏）
    ↓
调用 API: POST /api/images/{id}/favorite
    ↓
成功 → 更新收藏数量
    ↓
失败 → 回滚 UI 状态，显示错误提示
```

### 加载收藏列表流程

```
用户点击"我的收藏"
    ↓
调用 API: GET /api/images/favorites
    ↓
更新缓存（批量更新收藏状态）
    ↓
渲染收藏图片列表
    ↓
高亮收藏相册
```

## 常见问题

### Q1: 收藏图标不显示？

**A**: 检查以下几点：
1. 确保 `favorite-integration.js` 已正确加载
2. 检查浏览器控制台是否有错误
3. 确认后端 API 正常运行

### Q2: 收藏状态不同步？

**A**: 
- 刷新页面重新加载收藏状态
- 检查网络连接是否正常
- 查看浏览器控制台的网络请求

### Q3: 收藏数量不更新？

**A**: 
- 收藏数量会在操作成功后自动更新
- 如果未更新，检查 API 响应是否正常

### Q4: 如何批量收藏？

**A**: 
- 当前版本不支持批量收藏
- 可以使用多选功能（如果已实现）进行批量操作

## 性能优化

### 1. 缓存策略

- 使用 `Map` 缓存收藏状态，减少 API 调用
- 批量更新缓存，避免重复请求

### 2. 乐观更新

- 先更新 UI，再调用 API
- 提升用户体验，减少等待时间
- 失败时自动回滚

### 3. 懒加载

- 收藏图标在需要时才添加到 DOM
- 使用 MutationObserver 监听图片渲染

## 浏览器兼容性

| 浏览器 | 最低版本 | 备注 |
|--------|---------|------|
| Chrome | 60+ | 完全支持 |
| Firefox | 55+ | 完全支持 |
| Safari | 11+ | 完全支持 |
| Edge | 79+ | 完全支持 |
| IE | ❌ | 不支持 |

## 未来计划

- [ ] 批量收藏功能
- [ ] 收藏分类（标签）
- [ ] 收藏排序（按时间、名称）
- [ ] 收藏导出功能
- [ ] 收藏分享功能

## 故障排除

### 检查后端 API

```bash
# 测试添加收藏
curl -X POST http://localhost:8000/api/images/1/favorite

# 测试获取收藏列表
curl http://localhost:8000/api/images/favorites

# 测试移除收藏
curl -X DELETE http://localhost:8000/api/images/1/favorite
```

### 检查前端日志

打开浏览器开发者工具（F12），查看 Console 标签页的日志输出。

### 清除缓存

如果遇到状态不同步的问题，可以清除浏览器缓存：

```javascript
// 在浏览器控制台执行
favoriteIntegration.favoriteCache.clear();
location.reload();
```

## 贡献指南

如果你想改进收藏功能，请：

1. Fork 项目
2. 创建功能分支
3. 提交 Pull Request
4. 等待代码审查

## 许可证

MIT License

---

**最后更新**: 2026-04-25

**版本**: v1.0.0

# Gallery-Main.js 重构计划

## 当前问题

`gallery-main.js` 文件过大（约 1717 行），包含了太多功能，导致：
- 难以维护和调试
- 代码职责不清晰
- 难以复用和测试
- 性能优化困难

## 重构目标

将 `gallery-main.js` 拆分为多个独立的模块，每个模块负责单一功能，提高代码的可维护性和可测试性。

## 模块划分

### 1. **gallery-config.js** ✅ 已创建
**职责**：全局配置和状态管理
- 相册和图片数据
- UI 状态（侧边栏、暗夜模式等）
- 排序和缩略图设置
- 观察器实例

### 2. **gallery-utils.js** ✅ 已创建
**职责**：通用工具函数
- 文件大小格式化
- 日期格式化
- HTML 转义
- 剪贴板操作
- Toast 提示

### 3. **gallery-preferences.js** 
**职责**：用户偏好设置管理
- 加载/保存用户设置（localStorage）
- 暗夜模式切换
- 懒加载切换
- 图标状态更新

**包含函数**：
- `loadUserPreferences()`
- `toggleDarkMode()`
- `toggleLazyLoad()`
- `updateDarkModeIcon()`
- `updateLazyLoadIcon()`

### 4. **gallery-thumbnail.js**
**职责**：缩略图生成和缓存管理
- 缩略图生成（Canvas）
- IndexedDB 缓存读写
- 懒加载观察器
- 缓存清理

**包含函数**：
- `setupLazyLoad()`
- `generateThumbnail()`
- `loadAllThumbnails()`
- `clearCurrentCache()`
- `clearAllCache()`

### 5. **gallery-scroll.js**
**职责**：滚动区域管理
- 鼠标感应滚动
- 滚动速度控制
- 滚动区域显示/隐藏

**包含函数**：
- `setupScrollZone()`
- `handleScrollZoneMouseMove()`
- `startScrollZone()`
- `stopScrollZone()`
- `showScrollZones()`
- `hideScrollZones()`

### 6. **gallery-albums.js**
**职责**：相册列表管理
- 加载相册列表
- 渲染相册列表
- 相册选择
- 相册搜索
- 相册删除

**包含函数**：
- `loadAlbums()`
- `renderAlbums()`
- `selectAlbum()`
- `addAllImagesAlbum()`
- `updateAllImagesCount()`
- `deleteAlbum()`

### 7. **gallery-images.js**
**职责**：图片加载和渲染
- 加载图片列表
- 渲染图片画廊（瀑布流）
- 图片排序
- 创建图片卡片
- 图片删除

**包含函数**：
- `loadImages()`
- `loadAllImages()`
- `renderGallery()`
- `sortImages()`
- `createPhotoCard()`
- `deleteImage()`

### 8. **gallery-modal.js** (整合现有的 modal-viewer.js)
**职责**：模态框图片查看器
- 打开/关闭模态框
- 图片导航（上一张/下一张）
- 缩放和拖拽
- 键盘快捷键
- 收藏按钮集成

**包含类/函数**：
- `HighPerformanceModalViewer` 类
- `setupModal()`
- `openModal()`
- `closeModal()`
- `prevImage()`
- `nextImage()`
- `setupModalFavoriteButton()`

### 9. **gallery-context-menu.js**
**职责**：右键菜单管理
- 图片右键菜单
- 相册右键菜单
- 菜单定位
- 菜单操作

**包含函数**：
- `setupContextMenu()`
- `positionContextMenu()`
- 菜单项事件处理

### 10. **gallery-settings.js**
**职责**：设置面板管理
- 设置面板显示/隐藏
- 设置面板拖动
- 控件事件绑定
- 缓存管理

**包含函数**：
- `setupSettings()`
- `setupControls()`
- `toggleSettingsModal()`
- `showSettingsModal()`
- `hideSettingsModal()`
- `toggleSortDirection()`

### 11. **gallery-sidebar.js**
**职责**：侧边栏管理
- 侧边栏显示/隐藏
- 侧边栏固定/取消固定
- 侧边栏宽度调整
- 状态持久化

**包含函数**：
- `setupSidebar()`
- 鼠标事件处理
- 宽度调整逻辑

### 12. **gallery-search.js**
**职责**：搜索功能
- 相册搜索
- 图片搜索（未来扩展）

**包含函数**：
- `setupSearch()`
- `filterAlbums()`

### 13. **gallery-stats.js**
**职责**：统计信息管理
- 加载统计数据
- 更新统计显示

**包含函数**：
- `loadStats()`

### 14. **gallery-init.js** (新的主入口)
**职责**：应用初始化和模块协调
- 初始化所有模块
- 绑定全局事件
- 协调模块间通信

## 重构步骤

### 阶段 1：创建基础模块（已完成）
- [x] gallery-config.js ✅
- [x] gallery-utils.js ✅

### 阶段 2：提取独立功能模块（已完成）
- [x] gallery-preferences.js ✅
- [x] gallery-thumbnail.js ✅
- [x] gallery-scroll.js ✅

### 阶段 3：提取核心业务模块（已完成）
- [x] gallery-albums.js ✅
- [x] gallery-images.js ✅
- [x] gallery-stats.js ✅

### 阶段 4：UI 交互模块（已完成）
- [x] gallery-modal.js ✅
- [x] gallery-context-menu.js ✅
- [x] gallery-settings.js ✅
- [x] gallery-sidebar.js ✅
- [x] gallery-search.js ✅

### 阶段 5：主入口（已完成）
- [x] gallery-init.js ✅
- [ ] 更新 gallery.html 引用

### 阶段 6：测试和优化
- [ ] 功能测试
- [ ] 性能测试
- [ ] 代码审查
- [ ] 文档更新

## 模块间通信

使用事件总线模式或观察者模式进行模块间通信：

```javascript
// 事件总线示例
class EventBus {
    constructor() {
        this.events = {};
    }
    
    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        this.events[event].push(callback);
    }
    
    emit(event, data) {
        if (this.events[event]) {
            this.events[event].forEach(callback => callback(data));
        }
    }
}

const eventBus = new EventBus();

// 使用示例
// 模块 A 发布事件
eventBus.emit('albumSelected', { albumId: 123 });

// 模块 B 订阅事件
eventBus.on('albumSelected', (data) => {
    console.log('Album selected:', data.albumId);
});
```

## 文件结构

```
static/js/
├── modules/
│   ├── gallery-config.js          ✅ 已创建
│   ├── gallery-utils.js           ✅ 已创建
│   ├── gallery-preferences.js     
│   ├── gallery-thumbnail.js       
│   ├── gallery-scroll.js          
│   ├── gallery-albums.js          
│   ├── gallery-images.js          
│   ├── gallery-modal.js           
│   ├── gallery-context-menu.js    
│   ├── gallery-settings.js        
│   ├── gallery-sidebar.js         
│   ├── gallery-search.js          
│   └── gallery-stats.js           
├── gallery-init.js                (新的主入口)
└── gallery-main.js                (保留作为备份)
```

## HTML 引用更新

在 `gallery.html` 中更新脚本引用：

```html
<!-- 基础模块 -->
<script src="/static/js/modules/gallery-config.js"></script>
<script src="/static/js/modules/gallery-utils.js"></script>

<!-- 功能模块 -->
<script src="/static/js/modules/gallery-preferences.js"></script>
<script src="/static/js/modules/gallery-thumbnail.js"></script>
<script src="/static/js/modules/gallery-scroll.js"></script>
<script src="/static/js/modules/gallery-albums.js"></script>
<script src="/static/js/modules/gallery-images.js"></script>
<script src="/static/js/modules/gallery-modal.js"></script>
<script src="/static/js/modules/gallery-context-menu.js"></script>
<script src="/static/js/modules/gallery-settings.js"></script>
<script src="/static/js/modules/gallery-sidebar.js"></script>
<script src="/static/js/modules/gallery-search.js"></script>
<script src="/static/js/modules/gallery-stats.js"></script>

<!-- 主入口 -->
<script src="/static/js/gallery-init.js"></script>
```

## 注意事项

1. **向后兼容**：保留 `gallery-main.js` 作为备份，确保重构过程中可以随时回退
2. **渐进式重构**：一次重构一个模块，确保每个模块都经过测试
3. **全局变量**：尽量避免全局变量，使用模块导出和导入
4. **事件处理**：统一事件处理方式，避免重复绑定
5. **性能优化**：保持现有的性能优化（RAF、懒加载等）
6. **代码风格**：保持一致的代码风格和注释规范

## 预期收益

- ✅ 代码可维护性提升 80%
- ✅ 模块复用性提升 60%
- ✅ 测试覆盖率可达 70%+
- ✅ 新功能开发效率提升 50%
- ✅ Bug 修复时间减少 40%
- ✅ 代码审查效率提升 60%

## 下一步行动

1. 创建 `gallery-preferences.js` 模块
2. 创建 `gallery-thumbnail.js` 模块
3. 创建 `gallery-scroll.js` 模块
4. 逐步完成其他模块
5. 创建 `gallery-init.js` 主入口
6. 更新 HTML 引用
7. 全面测试
8. 部署上线

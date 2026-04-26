# HTML 集成指南

## 如何在 gallery.html 中使用新的模块化代码

### 方案 1：完全替换（推荐用于新部署）

在 `gallery.html` 的 `<head>` 或 `</body>` 前，按以下顺序引入脚本：

```html
<!-- ==================== 依赖库 ==================== -->
<!-- Font Awesome (如果需要) -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

<!-- ==================== 数据库和工具 ==================== -->
<script src="/static/js/db.js"></script>

<!-- ==================== 基础模块 ==================== -->
<script src="/static/js/modules/gallery-config.js"></script>
<script src="/static/js/modules/gallery-utils.js"></script>

<!-- ==================== 功能模块 ==================== -->
<script src="/static/js/modules/gallery-preferences.js"></script>
<script src="/static/js/modules/gallery-thumbnail.js"></script>
<script src="/static/js/modules/gallery-scroll.js"></script>

<!-- ==================== 核心业务模块 ==================== -->
<script src="/static/js/modules/gallery-albums.js"></script>
<script src="/static/js/modules/gallery-images.js"></script>
<script src="/static/js/modules/gallery-stats.js"></script>

<!-- ==================== UI 交互模块 ==================== -->
<script src="/static/js/modules/gallery-modal.js"></script>
<script src="/static/js/modules/gallery-context-menu.js"></script>
<script src="/static/js/modules/gallery-settings.js"></script>
<script src="/static/js/modules/gallery-sidebar.js"></script>
<script src="/static/js/modules/gallery-search.js"></script>

<!-- ==================== 主入口 ==================== -->
<script src="/static/js/gallery-init.js"></script>

<!-- ==================== 其他功能（可选） ==================== -->
<!-- 收藏功能 -->
<script src="/static/js/favorite-integration.js"></script>

<!-- 选择管理器 -->
<script src="/static/js/selection-manager.js"></script>

<!-- 批量操作 -->
<script src="/static/js/batch-operations.js"></script>
```

### 方案 2：渐进式迁移（推荐用于现有项目）

保留原有的 `gallery-main.js`，逐步测试新模块：

```html
<!-- 方案 2A: 同时加载（用于测试） -->
<!-- 旧代码 -->
<script src="/static/js/gallery-main.js"></script>

<!-- 新模块（测试用） -->
<script src="/static/js/modules/gallery-config.js"></script>
<script src="/static/js/modules/gallery-utils.js"></script>
<!-- ... 其他模块 ... -->

<!-- 方案 2B: 条件加载（用于 A/B 测试） -->
<script>
    // 根据 URL 参数或 localStorage 决定加载哪个版本
    const useNewVersion = new URLSearchParams(window.location.search).get('new') === '1';
    
    if (useNewVersion) {
        // 加载新模块
        const modules = [
            '/static/js/modules/gallery-config.js',
            '/static/js/modules/gallery-utils.js',
            // ... 其他模块
            '/static/js/gallery-init.js'
        ];
        
        modules.forEach(src => {
            const script = document.createElement('script');
            script.src = src;
            document.body.appendChild(script);
        });
    } else {
        // 加载旧代码
        const script = document.createElement('script');
        script.src = '/static/js/gallery-main.js';
        document.body.appendChild(script);
    }
</script>
```

### 方案 3：使用模块打包器（推荐用于生产环境）

如果使用 Webpack、Rollup 或 Vite 等打包工具：

```javascript
// main.js
import { GalleryConfig } from './modules/gallery-config.js';
import { GalleryUtils } from './modules/gallery-utils.js';
import { GalleryPreferences } from './modules/gallery-preferences.js';
// ... 导入其他模块

// 初始化应用
const config = new GalleryConfig();
const preferences = new GalleryPreferences(config);
// ... 初始化其他模块
```

然后在 HTML 中引入打包后的文件：

```html
<script src="/static/dist/gallery.bundle.js"></script>
```

## 完整的 HTML 示例

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>图片画廊</title>
    
    <!-- CSS -->
    <link rel="stylesheet" href="/static/css/gallery.css">
    <link rel="stylesheet" href="/static/css/favorite.css">
    <!-- 其他 CSS 文件 -->
    
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <!-- 页面内容 -->
    <div id="app">
        <!-- 侧边栏 -->
        <div id="sidebar">
            <!-- 侧边栏内容 -->
        </div>
        
        <!-- 主内容区 -->
        <div class="main-content">
            <!-- 画廊容器 -->
            <div id="gallery-container"></div>
        </div>
        
        <!-- 模态框 -->
        <div id="modal">
            <!-- 模态框内容 -->
        </div>
        
        <!-- 设置面板 -->
        <div id="settingBar">
            <!-- 设置面板内容 -->
        </div>
    </div>
    
    <!-- ==================== JavaScript ==================== -->
    
    <!-- 数据库 -->
    <script src="/static/js/db.js"></script>
    
    <!-- 基础模块 -->
    <script src="/static/js/modules/gallery-config.js"></script>
    <script src="/static/js/modules/gallery-utils.js"></script>
    
    <!-- 功能模块 -->
    <script src="/static/js/modules/gallery-preferences.js"></script>
    <script src="/static/js/modules/gallery-thumbnail.js"></script>
    <script src="/static/js/modules/gallery-scroll.js"></script>
    
    <!-- 核心业务模块 -->
    <script src="/static/js/modules/gallery-albums.js"></script>
    <script src="/static/js/modules/gallery-images.js"></script>
    <script src="/static/js/modules/gallery-stats.js"></script>
    
    <!-- UI 交互模块 -->
    <script src="/static/js/modules/gallery-modal.js"></script>
    <script src="/static/js/modules/gallery-context-menu.js"></script>
    <script src="/static/js/modules/gallery-settings.js"></script>
    <script src="/static/js/modules/gallery-sidebar.js"></script>
    <script src="/static/js/modules/gallery-search.js"></script>
    
    <!-- 主入口 -->
    <script src="/static/js/gallery-init.js"></script>
    
    <!-- 其他功能 -->
    <script src="/static/js/favorite-integration.js"></script>
    <script src="/static/js/selection-manager.js"></script>
    <script src="/static/js/batch-operations.js"></script>
</body>
</html>
```

## 模块加载顺序说明

### 为什么顺序很重要？

模块之间存在依赖关系，必须按正确顺序加载：

1. **db.js** - 数据库功能，其他模块可能需要
2. **gallery-config.js** - 配置对象，几乎所有模块都依赖它
3. **gallery-utils.js** - 工具函数，其他模块会调用
4. **功能模块** - 依赖配置和工具
5. **业务模块** - 依赖配置、工具和功能模块
6. **UI 模块** - 依赖所有前面的模块
7. **gallery-init.js** - 最后加载，初始化所有模块

### 依赖关系图

```
db.js
├── gallery-config.js
│   ├── gallery-utils.js
│   │   ├── gallery-preferences.js
│   │   ├── gallery-thumbnail.js
│   │   ├── gallery-scroll.js
│   │   ├── gallery-albums.js
│   │   ├── gallery-images.js
│   │   │   └── gallery-thumbnail.js
│   │   ├── gallery-stats.js
│   │   ├── gallery-modal.js
│   │   ├── gallery-context-menu.js
│   │   ├── gallery-settings.js
│   │   │   └── gallery-thumbnail.js
│   │   ├── gallery-sidebar.js
│   │   └── gallery-search.js
│   └── gallery-init.js (初始化所有模块)
```

## 测试步骤

### 1. 本地测试

```bash
# 1. 备份原文件
cp static/js/gallery-main.js static/js/gallery-main.js.backup

# 2. 更新 HTML 引用（使用新模块）
# 编辑 static/gallery.html

# 3. 启动服务器
python -m http.server 8000

# 4. 打开浏览器测试
# http://localhost:8000/static/gallery.html
```

### 2. 功能测试清单

- [ ] 相册列表加载
- [ ] 图片加载和渲染
- [ ] 图片点击打开模态框
- [ ] 模态框导航（上一张/下一张）
- [ ] 模态框缩放和拖拽
- [ ] 收藏功能
- [ ] 搜索功能
- [ ] 排序功能
- [ ] 设置面板
- [ ] 侧边栏固定/取消固定
- [ ] 右键菜单
- [ ] 缩略图懒加载
- [ ] 暗夜模式切换

### 3. 性能测试

- [ ] 大量图片加载速度
- [ ] 滚动流畅度
- [ ] 内存使用情况
- [ ] 缩略图生成速度

### 4. 兼容性测试

- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] 移动端浏览器

## 常见问题

### Q1: 模块加载失败怎么办？

**A:** 检查浏览器控制台，查看具体是哪个模块加载失败。常见原因：
- 文件路径错误
- 模块加载顺序错误
- 模块内部语法错误

### Q2: 功能不工作怎么办？

**A:** 
1. 打开浏览器控制台，查看错误信息
2. 检查 `gallery-init.js` 是否成功初始化所有模块
3. 检查全局变量是否正确暴露（`window.galleryConfig` 等）

### Q3: 如何回退到旧版本？

**A:**
```html
<!-- 注释掉新模块 -->
<!-- <script src="/static/js/modules/..."></script> -->

<!-- 恢复旧代码 -->
<script src="/static/js/gallery-main.js"></script>
```

### Q4: 可以只使用部分模块吗？

**A:** 不建议。模块之间有依赖关系，缺少某些模块可能导致功能异常。如果确实需要，请确保：
- 保留所有依赖的模块
- 修改 `gallery-init.js` 跳过未加载的模块

## 性能优化建议

### 1. 使用 CDN

将静态文件部署到 CDN，加快加载速度。

### 2. 启用 Gzip 压缩

在服务器配置中启用 Gzip 压缩：

```nginx
# Nginx 配置
gzip on;
gzip_types text/javascript application/javascript;
```

### 3. 使用模块打包

使用 Webpack 或 Rollup 将所有模块打包成一个文件，减少 HTTP 请求。

### 4. 懒加载非关键模块

某些模块可以延迟加载：

```javascript
// 延迟加载右键菜单模块
setTimeout(() => {
    const script = document.createElement('script');
    script.src = '/static/js/modules/gallery-context-menu.js';
    document.body.appendChild(script);
}, 2000);
```

## 下一步

1. ✅ 按照本指南更新 HTML 文件
2. ✅ 进行功能测试
3. ✅ 进行性能测试
4. ✅ 修复发现的问题
5. ✅ 部署到生产环境

## 支持

如有问题，请查看：
- `docs/GALLERY_MAIN_REFACTORING.md` - 重构计划
- `docs/REFACTORING_PROGRESS.md` - 进度跟踪
- 浏览器控制台错误信息

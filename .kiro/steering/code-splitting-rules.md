---
inclusion: auto
---

# 代码拆分规范

## 核心原则

**当任何代码文件超过 1000 行时，必须按功能拆分成多个模块文件。**

## 拆分触发条件

### 自动拆分规则

当满足以下任一条件时，立即进行代码拆分：

1. **单个文件超过 1000 行**
2. **单个函数超过 200 行**
3. **单个类超过 500 行**
4. **文件包含超过 20 个函数**

## 拆分策略

### 1. 按功能模块拆分

将代码按照功能职责拆分成独立的模块：

**示例：gallery-main.js (1700+ 行) 应拆分为：**

```
static/js/
├── gallery/
│   ├── core.js              # 核心初始化和全局变量
│   ├── album-loader.js      # 相册加载相关
│   ├── image-renderer.js    # 图片渲染和画廊
│   ├── modal-handler.js     # 模态框处理
│   ├── settings-manager.js  # 设置管理
│   ├── thumbnail-generator.js # 缩略图生成
│   ├── scroll-handler.js    # 滚动处理
│   ├── search-handler.js    # 搜索功能
│   └── sidebar-manager.js   # 侧边栏管理
└── gallery-main.js          # 主入口（仅负责模块整合）
```

### 2. 按职责拆分

遵循单一职责原则（SRP）：

- **数据层**：API 调用、数据获取
- **业务层**：业务逻辑处理
- **视图层**：UI 渲染和交互
- **工具层**：通用工具函数

### 3. 按生命周期拆分

- **初始化模块**：应用启动和配置
- **运行时模块**：用户交互和事件处理
- **清理模块**：资源释放和状态重置

## 拆分步骤

### 步骤 1：分析现有代码

```bash
# 检查文件行数
wc -l static/js/*.js

# 或使用 PowerShell
Get-ChildItem static/js/*.js | ForEach-Object { 
    [PSCustomObject]@{
        File = $_.Name
        Lines = (Get-Content $_.FullName).Count
    }
} | Sort-Object Lines -Descending
```

### 步骤 2：识别功能模块

分析代码，识别以下功能模块：

1. **初始化相关**
   - 全局变量声明
   - DOM 加载事件
   - 配置加载

2. **数据管理**
   - API 调用
   - 数据缓存
   - 状态管理

3. **UI 渲染**
   - 列表渲染
   - 卡片生成
   - 模态框显示

4. **事件处理**
   - 点击事件
   - 键盘事件
   - 滚动事件

5. **工具函数**
   - 格式化函数
   - 验证函数
   - 辅助函数

### 步骤 3：创建模块文件

为每个功能模块创建独立文件：

```javascript
// static/js/gallery/album-loader.js

/**
 * 相册加载模块
 * 负责加载和管理相册数据
 */

export class AlbumLoader {
    constructor() {
        this.albums = [];
        this.currentAlbumId = null;
    }

    async loadAlbums() {
        // 加载相册列表
    }

    async loadImages(albumId) {
        // 加载图片列表
    }

    renderAlbums() {
        // 渲染相册列表
    }
}
```

### 步骤 4：更新主文件

主文件只负责模块整合：

```javascript
// static/js/gallery-main.js

import { AlbumLoader } from './gallery/album-loader.js';
import { ImageRenderer } from './gallery/image-renderer.js';
import { ModalHandler } from './gallery/modal-handler.js';

// 初始化模块
const albumLoader = new AlbumLoader();
const imageRenderer = new ImageRenderer();
const modalHandler = new ModalHandler();

// 应用初始化
window.addEventListener('DOMContentLoaded', async () => {
    await albumLoader.loadAlbums();
    imageRenderer.render();
});
```

### 步骤 5：更新 HTML 引用

如果使用 ES6 模块：

```html
<script type="module" src="/static/js/gallery-main.js"></script>
```

如果不使用模块系统，按顺序加载：

```html
<script src="/static/js/gallery/core.js"></script>
<script src="/static/js/gallery/album-loader.js"></script>
<script src="/static/js/gallery/image-renderer.js"></script>
<script src="/static/js/gallery-main.js"></script>
```

## 模块命名规范

### 文件命名

- 使用 kebab-case：`album-loader.js`
- 功能明确：`thumbnail-generator.js`
- 避免缩写：`settings-manager.js` 而不是 `set-mgr.js`

### 类命名

- 使用 PascalCase：`AlbumLoader`
- 名词形式：`ImageRenderer`
- 描述职责：`ModalHandler`

### 函数命名

- 使用 camelCase：`loadAlbums()`
- 动词开头：`renderGallery()`
- 描述动作：`generateThumbnail()`

## 模块间通信

### 1. 事件总线模式

```javascript
// static/js/gallery/event-bus.js
export class EventBus {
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

// 使用
const eventBus = new EventBus();
eventBus.on('album:loaded', (album) => {
    console.log('相册已加载:', album);
});
```

### 2. 依赖注入模式

```javascript
// 将依赖作为参数传入
class ImageRenderer {
    constructor(albumLoader, eventBus) {
        this.albumLoader = albumLoader;
        this.eventBus = eventBus;
    }
}
```

### 3. 全局状态管理

```javascript
// static/js/gallery/state.js
export const state = {
    albums: [],
    currentAlbumId: null,
    images: [],
    settings: {}
};
```

## 拆分检查清单

在拆分代码前，确认：

- [ ] 文件是否超过 1000 行？
- [ ] 是否识别出清晰的功能模块？
- [ ] 每个模块是否有单一职责？
- [ ] 模块间依赖关系是否清晰？
- [ ] 是否有循环依赖？
- [ ] 模块命名是否清晰？
- [ ] 是否添加了必要的注释？
- [ ] 是否更新了 HTML 引用？
- [ ] 是否测试了拆分后的功能？

## 拆分后的维护

### 1. 文档更新

在项目 README 中添加模块说明：

```markdown
## 代码结构

### JavaScript 模块

- `gallery/core.js` - 核心初始化和全局变量
- `gallery/album-loader.js` - 相册加载和管理
- `gallery/image-renderer.js` - 图片渲染和画廊布局
- `gallery/modal-handler.js` - 模态框显示和交互
- `gallery/settings-manager.js` - 用户设置管理
```

### 2. 依赖关系图

创建模块依赖关系图：

```
gallery-main.js
├── core.js
├── album-loader.js
│   └── api-client.js
├── image-renderer.js
│   ├── thumbnail-generator.js
│   └── lazy-loader.js
└── modal-handler.js
    └── keyboard-handler.js
```

### 3. 版本控制

拆分代码时使用清晰的 Git 提交信息：

```bash
git commit -m "refactor: 拆分 gallery-main.js 为多个功能模块

- 创建 album-loader.js 处理相册加载
- 创建 image-renderer.js 处理图片渲染
- 创建 modal-handler.js 处理模态框
- 主文件仅保留模块整合逻辑

原文件 1700+ 行，现拆分为 8 个模块，每个 < 300 行"
```

## 常见问题

### Q: 拆分后性能会下降吗？

A: 不会。现代浏览器对多个小文件的加载和解析效率很高。可以使用构建工具（如 Webpack）在生产环境中合并文件。

### Q: 如何处理全局变量？

A: 将全局变量集中到 `core.js` 或 `state.js` 中，通过模块导出共享。

### Q: 如何避免循环依赖？

A: 
1. 使用事件总线解耦模块
2. 提取共享逻辑到独立模块
3. 使用依赖注入而不是直接导入

### Q: 旧浏览器不支持 ES6 模块怎么办？

A: 使用传统的脚本加载方式，或使用 Babel 转译。

## 示例：拆分 gallery-main.js

### 当前状态

```
gallery-main.js: 1708 行
- 全局变量: 15 行
- 初始化: 50 行
- 相册加载: 200 行
- 图片渲染: 300 行
- 模态框: 250 行
- 设置管理: 200 行
- 缩略图生成: 150 行
- 滚动处理: 100 行
- 搜索功能: 80 行
- 侧边栏: 150 行
- 工具函数: 213 行
```

### 拆分后

```
gallery/
├── core.js (100 行)
│   - 全局变量
│   - 初始化逻辑
│
├── album-loader.js (250 行)
│   - loadAlbums()
│   - loadImages()
│   - renderAlbums()
│
├── image-renderer.js (350 行)
│   - renderGallery()
│   - createPhotoCard()
│   - sortImages()
│
├── modal-handler.js (300 行)
│   - openModal()
│   - closeModal()
│   - setupModal()
│
├── settings-manager.js (250 行)
│   - loadUserPreferences()
│   - setupSettings()
│   - toggleDarkMode()
│
├── thumbnail-generator.js (200 行)
│   - generateThumbnail()
│   - setupLazyLoad()
│
├── scroll-handler.js (150 行)
│   - setupScrollZone()
│   - handleScrollZoneMouseMove()
│
├── search-handler.js (100 行)
│   - setupSearch()
│   - filterAlbums()
│
└── utils.js (200 行)
    - formatFileSize()
    - formatDate()
    - escapeHtml()
```

## 总结

- ✅ 文件超过 1000 行立即拆分
- ✅ 按功能模块拆分，单一职责
- ✅ 清晰的命名和文档
- ✅ 避免循环依赖
- ✅ 保持模块间低耦合
- ✅ 使用事件总线或依赖注入通信
- ✅ 更新文档和版本控制

遵循这些规范，代码将更易维护、测试和扩展！

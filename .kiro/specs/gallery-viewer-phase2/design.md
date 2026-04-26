# Gallery Viewer 第二阶段设计文档

## 概述

本文档定义了 Gallery Viewer（ImgBB 图片相册浏览器）第二阶段的技术设计。第一阶段已完成核心功能（IndexedDB 缓存、暗夜模式、懒加载开关、用户偏好设置、缓存管理），第二阶段将实现高级交互功能，包括增强的模态查看器、键盘快捷键系统、操作历史系统、属性面板、感应滚动优化、图片复制功能和文件夹选择功能。

### 设计目标

1. **提升用户体验**：通过键盘快捷键、流畅的缩放拖拽、感应滚动等功能提升操作效率
2. **增强交互性**：实现撤销重做、属性面板、图片复制等高级功能
3. **保持性能**：使用 requestAnimationFrame 优化动画，确保流畅的用户体验
4. **模块化设计**：各功能模块独立，便于维护和扩展

### 技术约束

- **浏览器兼容性**：支持 Chrome 90+、Edge 90+、Firefox 88+、Safari 14+
- **技术栈**：原生 JavaScript (ES6+)，不使用框架
- **存储方案**：使用 localStorage 存储用户配置和图片元数据
- **性能要求**：缩放和拖拽操作帧率不低于 30 FPS，感应滚动响应延迟不超过 50ms

## 架构

### 整体架构

```
Gallery Viewer 第二阶段架构
├── 核心模块 (Core Modules)
│   ├── ModalViewer - 增强的模态查看器
│   ├── KeyboardHandler - 键盘快捷键处理器
│   ├── HistoryManager - 操作历史管理器
│   ├── PropertiesPanel - 属性面板组件
│   └── ScrollSensor - 感应滚动系统
├── 工具模块 (Utility Modules)
│   ├── ClipboardManager - 剪贴板管理器
│   ├── FileSelector - 文件选择器
│   ├── EXIFReader - EXIF 数据读取器
│   └── AnimationHelper - 动画辅助工具
├── 存储层 (Storage Layer)
│   ├── LocalStorageManager - 本地存储管理
│   └── MetadataStore - 图片元数据存储
└── 事件系统 (Event System)
    ├── EventBus - 事件总线
    └── ActionDispatcher - 操作分发器
```

### 模块依赖关系

```mermaid
graph TD
    A[Gallery Main] --> B[ModalViewer]
    A --> C[KeyboardHandler]
    A --> D[HistoryManager]
    A --> E[PropertiesPanel]
    A --> F[ScrollSensor]
    
    B --> G[AnimationHelper]
    B --> H[ClipboardManager]
    
    C --> I[EventBus]
    C --> J[FileSelector]
    
    D --> K[LocalStorageManager]
    
    E --> L[EXIFReader]
    E --> M[MetadataStore]
    
    F --> N[AnimationHelper]
    
    H --> O[Canvas API]
    L --> P[EXIF Library]
```

## 组件和接口

### 1. ModalViewer（增强的模态查看器）

#### 接口定义

```javascript
class ModalViewer {
    constructor(options = {}) {
        this.container = null;
        this.imageElement = null;
        this.currentImage = null;
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        this.isDragging = false;
        this.lastPointerPosition = { x: 0, y: 0 };
        this.animationId = null;
    }

    // 显示模态框
    show(imageData, imageList, currentIndex) {}
    
    // 隐藏模态框
    hide() {}
    
    // 重置缩放和位置
    resetTransform() {}
    
    // 缩放到指定比例
    zoomTo(scale, centerX, centerY) {}
    
    // 切换到下一张图片
    nextImage() {}
    
    // 切换到上一张图片
    previousImage() {}
    
    // 启用/禁用拖拽
    toggleDragging(enabled) {}
    
    // 事件处理
    handleWheel(event) {}
    handlePointerDown(event) {}
    handlePointerMove(event) {}
    handlePointerUp(event) {}
    handleDoubleClick(event) {}
}
```

#### 核心功能

1. **双击重置**：双击图片重置缩放比例到 1.0，位置居中
2. **Ctrl+滚轮缩放**：以鼠标位置为中心点进行缩放
3. **流畅拖拽**：使用 requestAnimationFrame 实现流畅的拖拽效果
4. **智能拖拽控制**：缩放超过 100% 时启用拖拽，否则禁用并重置位置

### 2. KeyboardHandler（键盘快捷键处理器）

#### 接口定义

```javascript
class KeyboardHandler {
    constructor() {
        this.shortcuts = new Map();
        this.isInputFocused = false;
        this.helpPanel = null;
    }

    // 注册快捷键
    register(key, callback, description, category = 'general') {}
    
    // 注销快捷键
    unregister(key) {}
    
    // 显示帮助面板
    showHelp() {}
    
    // 隐藏帮助面板
    hideHelp() {}
    
    // 检查是否在输入框中
    checkInputFocus() {}
    
    // 事件处理
    handleKeyDown(event) {}
}
```

#### 快捷键映射

```javascript
const KEYBOARD_SHORTCUTS = {
    // 图片操作
    'Ctrl+C': { action: 'copyImage', description: '复制当前图片', category: 'image' },
    'Ctrl+O': { action: 'openFolder', description: '打开文件夹', category: 'file' },
    
    // 导航
    'ArrowLeft': { action: 'previousImage', description: '上一张图片', category: 'navigation' },
    'ArrowRight': { action: 'nextImage', description: '下一张图片', category: 'navigation' },
    'Space': { action: 'nextImage', description: '下一张图片', category: 'navigation' },
    'Escape': { action: 'closeModal', description: '关闭模态框', category: 'navigation' },
    
    // 操作历史
    'Ctrl+Z': { action: 'undo', description: '撤销操作', category: 'history' },
    'Ctrl+Y': { action: 'redo', description: '重做操作', category: 'history' },
    'Ctrl+Shift+Z': { action: 'redo', description: '重做操作', category: 'history' },
    
    // 视图
    'I': { action: 'toggleProperties', description: '显示/隐藏属性面板', category: 'view' },
    '?': { action: 'showHelp', description: '显示快捷键帮助', category: 'help' },
    'F1': { action: 'showHelp', description: '显示快捷键帮助', category: 'help' }
};
```

### 3. HistoryManager（操作历史管理器）

#### 接口定义

```javascript
class HistoryManager {
    constructor(maxHistorySize = 50) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = maxHistorySize;
    }

    // 记录操作
    recordAction(action) {}
    
    // 撤销操作
    undo() {}
    
    // 重做操作
    redo() {}
    
    // 清空历史
    clear() {}
    
    // 获取历史状态
    getState() {}
}
```

#### 操作类型定义

```javascript
const ACTION_TYPES = {
    DELETE_IMAGE: 'delete_image',
    RENAME_IMAGE: 'rename_image',
    UPDATE_DESCRIPTION: 'update_description',
    UPDATE_TAGS: 'update_tags'
};

// 操作数据结构
const ActionSchema = {
    id: 'string',           // 操作唯一ID
    type: 'string',         // 操作类型
    timestamp: 'number',    // 时间戳
    data: {                 // 操作数据
        imageId: 'string',
        oldValue: 'any',
        newValue: 'any',
        position: 'number'  // 用于删除操作的位置信息
    }
};
```

### 4. PropertiesPanel（属性面板组件）

#### 接口定义

```javascript
class PropertiesPanel {
    constructor() {
        this.panel = null;
        this.currentImage = null;
        this.exifReader = new EXIFReader();
        this.metadataStore = new MetadataStore();
    }

    // 显示属性面板
    show(imageData) {}
    
    // 隐藏属性面板
    hide() {}
    
    // 更新基本信息
    updateBasicInfo(imageData) {}
    
    // 更新 EXIF 数据
    updateEXIFData(exifData) {}
    
    // 更新可编辑信息
    updateEditableInfo(metadata) {}
    
    // 保存描述
    saveDescription(imageId, description) {}
    
    // 添加标签
    addTag(imageId, tag) {}
    
    // 删除标签
    removeTag(imageId, tag) {}
}
```

#### 面板结构

```html
<div class="properties-panel">
    <div class="panel-header">
        <h3>图片属性</h3>
        <button class="close-btn">&times;</button>
    </div>
    
    <div class="panel-content">
        <!-- 基本信息 -->
        <section class="basic-info">
            <h4>基本信息</h4>
            <div class="info-item">
                <label>文件名：</label>
                <span class="filename"></span>
            </div>
            <div class="info-item">
                <label>文件大小：</label>
                <span class="filesize"></span>
            </div>
            <div class="info-item">
                <label>图片尺寸：</label>
                <span class="dimensions"></span>
            </div>
            <div class="info-item">
                <label>上传日期：</label>
                <span class="upload-date"></span>
            </div>
        </section>
        
        <!-- EXIF 数据 -->
        <section class="exif-data">
            <h4>EXIF 数据</h4>
            <div class="exif-content"></div>
        </section>
        
        <!-- 可编辑信息 -->
        <section class="editable-info">
            <h4>描述和标签</h4>
            <div class="description-editor">
                <label>描述：</label>
                <textarea class="description-input" placeholder="添加图片描述..."></textarea>
            </div>
            <div class="tags-editor">
                <label>标签：</label>
                <div class="tags-container"></div>
                <input type="text" class="tag-input" placeholder="添加标签，按回车确认">
            </div>
        </section>
    </div>
</div>
```

### 5. ScrollSensor（感应滚动系统）

#### 接口定义

```javascript
class ScrollSensor {
    constructor(options = {}) {
        this.enabled = false;
        this.scrollSpeed = 5;
        this.sensorHeight = 100;
        this.isScrolling = false;
        this.animationId = null;
        this.mouseY = 0;
    }

    // 启用感应滚动
    enable() {}
    
    // 禁用感应滚动
    disable() {}
    
    // 更新配置
    updateConfig(config) {}
    
    // 开始滚动
    startScrolling(direction) {}
    
    // 停止滚动
    stopScrolling() {}
    
    // 事件处理
    handleMouseMove(event) {}
}
```

#### 配置选项

```javascript
const ScrollSensorConfig = {
    enabled: true,          // 是否启用
    scrollSpeed: 5,         // 滚动速度 (1-10)
    sensorHeight: 100,      // 感应区域高度 (50-200px)
    smoothness: 0.1         // 滚动平滑度
};
```

## 数据模型

### 1. 图片元数据模型

```javascript
const ImageMetadata = {
    id: 'string',                    // 图片ID
    filename: 'string',              // 文件名
    description: 'string',           // 用户描述
    tags: ['string'],                // 标签数组
    uploadDate: 'number',            // 上传时间戳
    lastModified: 'number',          // 最后修改时间
    exif: {                          // EXIF 数据
        camera: 'string',            // 相机型号
        dateTime: 'string',          // 拍摄时间
        exposureTime: 'string',      // 曝光时间
        fNumber: 'string',           // 光圈值
        iso: 'number',               // ISO 感光度
        focalLength: 'string'        // 焦距
    }
};
```

### 2. 用户配置模型

```javascript
const UserConfig = {
    // 感应滚动配置
    scrollSensor: {
        enabled: true,
        scrollSpeed: 5,
        sensorHeight: 100
    },
    
    // 键盘快捷键配置
    keyboard: {
        enabled: true,
        customShortcuts: {}
    },
    
    // 属性面板配置
    properties: {
        showEXIF: true,
        autoSave: true
    },
    
    // 模态查看器配置
    modal: {
        enableZoom: true,
        enableDrag: true,
        resetOnDoubleClick: true
    }
};
```

### 3. 操作历史模型

```javascript
const HistoryAction = {
    id: 'string',                    // 操作ID
    type: 'string',                  // 操作类型
    timestamp: 'number',             // 时间戳
    data: {
        imageId: 'string',           // 图片ID
        oldValue: 'any',             // 旧值
        newValue: 'any',             // 新值
        position: 'number'           // 位置信息（用于删除操作）
    }
};
```

## 错误处理

### 1. 错误类型定义

```javascript
const ErrorTypes = {
    CLIPBOARD_NOT_SUPPORTED: 'clipboard_not_supported',
    CLIPBOARD_PERMISSION_DENIED: 'clipboard_permission_denied',
    EXIF_PARSE_ERROR: 'exif_parse_error',
    STORAGE_QUOTA_EXCEEDED: 'storage_quota_exceeded',
    INVALID_IMAGE_FORMAT: 'invalid_image_format',
    NETWORK_ERROR: 'network_error'
};
```

### 2. 错误处理策略

```javascript
class ErrorHandler {
    static handle(error, context) {
        switch (error.type) {
            case ErrorTypes.CLIPBOARD_NOT_SUPPORTED:
                this.showToast('您的浏览器不支持剪贴板功能', 'warning');
                break;
                
            case ErrorTypes.CLIPBOARD_PERMISSION_DENIED:
                this.showToast('剪贴板权限被拒绝，请手动保存图片', 'error');
                break;
                
            case ErrorTypes.EXIF_PARSE_ERROR:
                console.warn('EXIF 数据解析失败:', error.message);
                // 不显示错误提示，静默处理
                break;
                
            case ErrorTypes.STORAGE_QUOTA_EXCEEDED:
                this.showToast('存储空间不足，请清理缓存', 'error');
                break;
                
            default:
                this.showToast('操作失败，请重试', 'error');
                console.error('未处理的错误:', error);
        }
    }
    
    static showToast(message, type = 'info') {
        // 显示 Toast 提示
    }
}
```

### 3. 降级处理

```javascript
// 剪贴板功能降级
if (!navigator.clipboard) {
    // 使用传统的 document.execCommand 方法
    // 或提示用户手动保存
}

// EXIF 库加载失败降级
if (!window.EXIF) {
    // 隐藏 EXIF 相关功能
    // 或使用简化的 EXIF 读取
}

// IndexedDB 不可用降级
if (!window.indexedDB) {
    // 使用 localStorage 作为备选方案
}
```

## 测试策略

### 1. 单元测试

```javascript
// 测试 HistoryManager
describe('HistoryManager', () => {
    test('应该正确记录和撤销操作', () => {
        const history = new HistoryManager();
        const action = {
            type: 'delete_image',
            data: { imageId: '123', oldValue: 'image_data' }
        };
        
        history.recordAction(action);
        expect(history.undoStack.length).toBe(1);
        
        history.undo();
        expect(history.undoStack.length).toBe(0);
        expect(history.redoStack.length).toBe(1);
    });
});

// 测试 KeyboardHandler
describe('KeyboardHandler', () => {
    test('应该正确注册和触发快捷键', () => {
        const handler = new KeyboardHandler();
        const callback = jest.fn();
        
        handler.register('Ctrl+C', callback);
        
        const event = new KeyboardEvent('keydown', {
            key: 'c',
            ctrlKey: true
        });
        
        handler.handleKeyDown(event);
        expect(callback).toHaveBeenCalled();
    });
});
```

### 2. 集成测试

```javascript
// 测试模态查看器缩放功能
describe('ModalViewer Integration', () => {
    test('应该正确处理缩放和拖拽', async () => {
        const modal = new ModalViewer();
        const imageData = { url: 'test.jpg', width: 800, height: 600 };
        
        modal.show(imageData);
        
        // 测试缩放
        modal.zoomTo(2.0, 400, 300);
        expect(modal.transform.scale).toBe(2.0);
        
        // 测试拖拽启用
        expect(modal.isDraggingEnabled).toBe(true);
        
        // 测试重置
        modal.resetTransform();
        expect(modal.transform.scale).toBe(1.0);
        expect(modal.isDraggingEnabled).toBe(false);
    });
});
```

### 3. 性能测试

```javascript
// 测试动画性能
describe('Animation Performance', () => {
    test('缩放动画应该保持 30+ FPS', (done) => {
        const modal = new ModalViewer();
        let frameCount = 0;
        const startTime = performance.now();
        
        function measureFPS() {
            frameCount++;
            if (frameCount < 60) {
                requestAnimationFrame(measureFPS);
            } else {
                const endTime = performance.now();
                const fps = frameCount / ((endTime - startTime) / 1000);
                expect(fps).toBeGreaterThan(30);
                done();
            }
        }
        
        // 开始缩放动画
        modal.zoomTo(2.0, 400, 300);
        requestAnimationFrame(measureFPS);
    });
});
```

### 4. 用户体验测试

```javascript
// 测试响应时间
describe('User Experience', () => {
    test('感应滚动响应时间应该小于 50ms', (done) => {
        const scrollSensor = new ScrollSensor();
        const startTime = performance.now();
        
        scrollSensor.enable();
        
        // 模拟鼠标移动到感应区域
        const event = new MouseEvent('mousemove', {
            clientY: 10 // 靠近顶部边缘
        });
        
        scrollSensor.handleMouseMove(event);
        
        setTimeout(() => {
            const responseTime = performance.now() - startTime;
            expect(responseTime).toBeLessThan(50);
            done();
        }, 0);
    });
});
```

现在我需要进行 prework 分析来确定哪些需求适合属性基础测试。

<function_calls>
<invoke name="prework">
<parameter name="featureName">gallery-viewer-phase2

## 正确性属性

*属性是一个特征或行为，应该在系统的所有有效执行中保持为真——本质上是关于系统应该做什么的正式声明。属性作为人类可读规范和机器可验证正确性保证之间的桥梁。*

基于需求分析，以下属性适合属性基础测试：

### 属性 1：双击重置变换状态

*对于任何* 缩放和位置状态，双击图片后应该将缩放比例重置为 1.0，位置重置为居中

**验证需求：1.1**

### 属性 2：缩放中心点保持

*对于任何* 鼠标位置和滚轮缩放操作，缩放应该以鼠标位置为中心点进行

**验证需求：1.2, 1.3**

### 属性 3：拖拽功能状态控制

*对于任何* 缩放比例，当缩放超过 100% 时应启用拖拽功能，当缩放为 100% 或以下时应禁用拖拽功能并重置位置

**验证需求：1.5, 1.6**

### 属性 4：图片导航边界处理

*对于任何* 图片列表和当前位置，导航操作应该正确处理边界条件（第一张和最后一张图片）

**验证需求：2.3, 2.4, 2.6**

### 属性 5：输入状态快捷键过滤

*对于任何* 输入焦点状态，当用户在输入框中输入时，快捷键处理器应该忽略快捷键事件

**验证需求：2.7**

### 属性 6：历史栈操作完整性

*对于任何* 用户操作序列，历史管理器应该正确记录操作类型、数据和时间戳，并维护栈大小限制

**验证需求：4.1, 4.2, 4.3**

### 属性 7：撤销重做状态一致性

*对于任何* 操作历史状态，撤销和重做操作应该保持数据一致性，撤销后重做应该恢复到原状态

**验证需求：5.1, 5.2, 5.3, 5.4, 5.5, 5.6**

### 属性 8：重做栈清理逻辑

*对于任何* 历史状态，执行新操作后应该清空重做栈

**验证需求：4.4**

### 属性 9：元数据保存一致性

*对于任何* 图片描述和标签修改，保存到 localStorage 的数据应该与用户输入保持一致

**验证需求：8.1, 8.2, 8.3**

### 属性 10：感应滚动区域检测

*对于任何* 鼠标位置，感应滚动系统应该正确检测鼠标是否在感应区域内，并相应地启动或停止滚动

**验证需求：9.2, 9.3, 9.4**

### 属性 11：跨域图片处理

*对于任何* 图片资源，当图片为跨域资源时，复制功能应该通过 Canvas 转换为 Blob 进行处理

**验证需求：11.2**

### 属性 12：错误处理一致性

*对于任何* 可能的错误情况，系统应该提供适当的错误提示并优雅降级

**验证需求：11.4**

## 错误处理

### 1. 剪贴板操作错误处理

```javascript
class ClipboardManager {
    static async copyImage(imageUrl) {
        try {
            // 检查浏览器支持
            if (!navigator.clipboard) {
                throw new Error(ErrorTypes.CLIPBOARD_NOT_SUPPORTED);
            }
            
            // 获取图片数据
            const response = await fetch(imageUrl);
            if (!response.ok) {
                throw new Error(ErrorTypes.NETWORK_ERROR);
            }
            
            const blob = await response.blob();
            
            // 写入剪贴板
            await navigator.clipboard.write([
                new ClipboardItem({ [blob.type]: blob })
            ]);
            
            return { success: true };
            
        } catch (error) {
            if (error.name === 'NotAllowedError') {
                throw new Error(ErrorTypes.CLIPBOARD_PERMISSION_DENIED);
            }
            throw error;
        }
    }
}
```

### 2. EXIF 数据解析错误处理

```javascript
class EXIFReader {
    static parseEXIF(imageFile) {
        return new Promise((resolve) => {
            try {
                if (!window.EXIF) {
                    console.warn('EXIF 库未加载');
                    resolve(null);
                    return;
                }
                
                EXIF.getData(imageFile, function() {
                    const exifData = {
                        camera: EXIF.getTag(this, 'Model') || null,
                        dateTime: EXIF.getTag(this, 'DateTime') || null,
                        exposureTime: EXIF.getTag(this, 'ExposureTime') || null,
                        fNumber: EXIF.getTag(this, 'FNumber') || null,
                        iso: EXIF.getTag(this, 'ISOSpeedRatings') || null,
                        focalLength: EXIF.getTag(this, 'FocalLength') || null
                    };
                    
                    resolve(exifData);
                });
                
            } catch (error) {
                console.warn('EXIF 解析失败:', error);
                resolve(null);
            }
        });
    }
}
```

### 3. 存储配额错误处理

```javascript
class LocalStorageManager {
    static setItem(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            if (error.name === 'QuotaExceededError') {
                // 尝试清理旧数据
                this.cleanupOldData();
                
                try {
                    localStorage.setItem(key, JSON.stringify(value));
                    return true;
                } catch (retryError) {
                    throw new Error(ErrorTypes.STORAGE_QUOTA_EXCEEDED);
                }
            }
            throw error;
        }
    }
    
    static cleanupOldData() {
        // 清理超过 30 天的元数据
        const cutoffTime = Date.now() - (30 * 24 * 60 * 60 * 1000);
        
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const key = localStorage.key(i);
            if (key && key.startsWith('image_metadata_')) {
                try {
                    const data = JSON.parse(localStorage.getItem(key));
                    if (data.lastModified < cutoffTime) {
                        localStorage.removeItem(key);
                    }
                } catch (e) {
                    // 删除损坏的数据
                    localStorage.removeItem(key);
                }
            }
        }
    }
}
```

### 4. 动画性能降级

```javascript
class AnimationHelper {
    static requestFrame(callback) {
        // 检查性能
        if (this.isLowPerformance()) {
            // 降级到 setTimeout
            setTimeout(callback, 16); // ~60fps
        } else {
            requestAnimationFrame(callback);
        }
    }
    
    static isLowPerformance() {
        // 简单的性能检测
        return navigator.hardwareConcurrency < 4 || 
               navigator.deviceMemory < 4;
    }
}
```

## 测试策略

### 1. 属性基础测试配置

本项目适合属性基础测试，因为涉及大量的用户交互逻辑、状态管理和数据处理。

**测试库选择**：使用 fast-check（JavaScript 属性测试库）

**测试配置**：
- 每个属性测试运行最少 100 次迭代
- 使用自定义生成器创建测试数据
- 每个测试标记对应的设计属性

### 2. 测试实现示例

```javascript
// 属性 1：双击重置变换状态
fc.test('双击重置变换状态', [
    fc.record({
        scale: fc.float(0.5, 5.0),
        translateX: fc.integer(-1000, 1000),
        translateY: fc.integer(-1000, 1000)
    })
], (initialTransform) => {
    // Feature: gallery-viewer-phase2, Property 1: 双击重置变换状态
    const modal = new ModalViewer();
    
    // 设置初始变换状态
    modal.transform = initialTransform;
    
    // 模拟双击事件
    modal.handleDoubleClick(new MouseEvent('dblclick'));
    
    // 验证重置状态
    expect(modal.transform.scale).toBe(1.0);
    expect(modal.transform.translateX).toBe(0);
    expect(modal.transform.translateY).toBe(0);
});

// 属性 6：历史栈操作完整性
fc.test('历史栈操作完整性', [
    fc.array(fc.record({
        type: fc.constantFrom('delete_image', 'rename_image', 'update_description'),
        imageId: fc.string(),
        oldValue: fc.anything(),
        newValue: fc.anything()
    }), 1, 60)
], (actions) => {
    // Feature: gallery-viewer-phase2, Property 6: 历史栈操作完整性
    const history = new HistoryManager(50);
    
    actions.forEach(action => {
        history.recordAction(action);
    });
    
    // 验证栈大小限制
    expect(history.undoStack.length).toBeLessThanOrEqual(50);
    
    // 验证最新的操作在栈顶
    if (actions.length > 0) {
        const expectedCount = Math.min(actions.length, 50);
        expect(history.undoStack.length).toBe(expectedCount);
        
        const lastAction = actions[actions.length - 1];
        const stackTop = history.undoStack[history.undoStack.length - 1];
        expect(stackTop.type).toBe(lastAction.type);
        expect(stackTop.data.imageId).toBe(lastAction.imageId);
    }
});
```

### 3. 单元测试补充

属性测试主要验证通用逻辑，单元测试补充具体场景：

```javascript
// 边界条件测试
describe('ModalViewer 边界条件', () => {
    test('空图片列表时导航应该无效果', () => {
        const modal = new ModalViewer();
        modal.show(null, [], 0);
        
        modal.nextImage();
        expect(modal.currentIndex).toBe(0);
        
        modal.previousImage();
        expect(modal.currentIndex).toBe(0);
    });
    
    test('单张图片时导航应该保持在当前图片', () => {
        const modal = new ModalViewer();
        const imageList = [{ url: 'test.jpg' }];
        modal.show(imageList[0], imageList, 0);
        
        modal.nextImage();
        expect(modal.currentIndex).toBe(0);
        
        modal.previousImage();
        expect(modal.currentIndex).toBe(0);
    });
});

// 集成测试
describe('键盘快捷键集成', () => {
    test('Ctrl+C 应该触发图片复制', async () => {
        const handler = new KeyboardHandler();
        const clipboardSpy = jest.spyOn(ClipboardManager, 'copyImage');
        
        handler.register('Ctrl+C', () => ClipboardManager.copyImage('test.jpg'));
        
        const event = new KeyboardEvent('keydown', {
            key: 'c',
            ctrlKey: true
        });
        
        await handler.handleKeyDown(event);
        expect(clipboardSpy).toHaveBeenCalledWith('test.jpg');
    });
});
```

### 4. 性能测试

```javascript
describe('性能要求验证', () => {
    test('缩放动画应该保持 30+ FPS', (done) => {
        const modal = new ModalViewer();
        let frameCount = 0;
        const startTime = performance.now();
        
        function measureFPS() {
            frameCount++;
            if (frameCount < 60) {
                requestAnimationFrame(measureFPS);
            } else {
                const endTime = performance.now();
                const fps = frameCount / ((endTime - startTime) / 1000);
                expect(fps).toBeGreaterThan(30);
                done();
            }
        }
        
        modal.zoomTo(2.0, 400, 300);
        requestAnimationFrame(measureFPS);
    });
    
    test('感应滚动响应时间应该小于 50ms', (done) => {
        const scrollSensor = new ScrollSensor();
        const startTime = performance.now();
        
        scrollSensor.enable();
        
        const event = new MouseEvent('mousemove', { clientY: 10 });
        scrollSensor.handleMouseMove(event);
        
        setTimeout(() => {
            const responseTime = performance.now() - startTime;
            expect(responseTime).toBeLessThan(50);
            done();
        }, 0);
    });
});
```

### 5. 测试覆盖率要求

- **属性测试**：覆盖所有核心业务逻辑
- **单元测试**：覆盖边界条件和错误处理
- **集成测试**：覆盖模块间交互
- **性能测试**：验证关键性能指标

**目标覆盖率**：
- 代码覆盖率：≥ 85%
- 分支覆盖率：≥ 80%
- 属性测试覆盖：所有核心属性

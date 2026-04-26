# 错误处理系统使用指南

## 概述

错误处理系统提供统一的错误处理、用户提示和降级方案，确保应用在各种浏览器和设备上都能稳定运行。

## 核心组件

### 1. ErrorHandler 类

主要的错误处理器，负责处理各种错误并显示友好的用户提示。

```javascript
// 创建错误处理器实例
const errorHandler = new ErrorHandler();

// 处理错误
errorHandler.handle(error, '错误上下文');

// 显示 Toast 提示
errorHandler.showToast('操作成功', 'success');
errorHandler.showToast('请注意', 'warning');
errorHandler.showToast('发生错误', 'error');
errorHandler.showToast('提示信息', 'info');
```

### 2. ErrorTypes 枚举

定义了所有支持的错误类型：

```javascript
const ErrorTypes = {
    CLIPBOARD_NOT_SUPPORTED: 'clipboard_not_supported',
    CLIPBOARD_PERMISSION_DENIED: 'clipboard_permission_denied',
    EXIF_PARSE_ERROR: 'exif_parse_error',
    STORAGE_QUOTA_EXCEEDED: 'storage_quota_exceeded',
    INVALID_IMAGE_FORMAT: 'invalid_image_format',
    NETWORK_ERROR: 'network_error',
    BROWSER_NOT_SUPPORTED: 'browser_not_supported',
    FEATURE_NOT_AVAILABLE: 'feature_not_available'
};
```

### 3. Toast 提示系统

自动显示和隐藏的消息提示框，支持四种类型：

- **success** (成功): 绿色，用于成功操作
- **info** (信息): 蓝色，用于一般信息
- **warning** (警告): 橙色，用于警告信息
- **error** (错误): 红色，用于错误信息

## 使用方法

### 基本用法

```javascript
// 1. 引入依赖
<script src="js/utils/error-handler.js"></script>
<script src="js/error-handler-init.js"></script>
<link rel="stylesheet" href="css/toast.css">

// 2. 使用全局实例
errorHandler.showToast('操作成功', 'success');

// 3. 使用辅助函数
showSuccess('操作成功');
showInfo('这是一条信息');
showWarning('请注意');
showError('发生错误');
```

### 创建和处理错误

```javascript
// 创建错误对象
const error = ErrorHandler.createError(
    ErrorTypes.CLIPBOARD_NOT_SUPPORTED,
    '您的浏览器不支持剪贴板功能',
    { browser: navigator.userAgent }
);

// 处理错误
errorHandler.handle(error, 'Clipboard Operation');
```

### 安全执行函数

```javascript
// 同步函数
const result = safeExecute(() => {
    // 可能抛出错误的代码
    return riskyOperation();
}, '操作上下文', '默认值');

// 异步函数
const result = await safeExecuteAsync(async () => {
    // 可能抛出错误的异步代码
    return await riskyAsyncOperation();
}, '操作上下文', '默认值');
```

### 浏览器兼容性检测

```javascript
// 检查所有功能
const compatibility = ErrorHandler.checkBrowserCompatibility();
console.log(compatibility);
// {
//   clipboard: true,
//   indexedDB: true,
//   localStorage: true,
//   requestAnimationFrame: true,
//   fetch: true,
//   promises: true,
//   es6: true
// }

// 检查单个功能
if (ErrorHandler.isFeatureSupported('clipboard')) {
    // 使用剪贴板功能
}

// 获取降级方案
if (!window.requestAnimationFrame) {
    window.requestAnimationFrame = ErrorHandler.getFallback('requestAnimationFrame');
}
```

### 性能检测

```javascript
// 检测设备性能
if (ErrorHandler.isLowPerformance()) {
    // 使用低性能模式
    console.log('使用低性能模式');
} else {
    // 使用正常模式
    console.log('使用正常模式');
}
```

## 集成到现有模块

### ClipboardManager 集成

```javascript
async function copyImage(imageUrl) {
    try {
        if (!ClipboardManager.isSupported()) {
            throw ErrorHandler.createError(
                ErrorTypes.CLIPBOARD_NOT_SUPPORTED,
                '您的浏览器不支持剪贴板功能'
            );
        }
        
        const result = await ClipboardManager.copyImage(imageUrl);
        
        if (result.success) {
            errorHandler.showToast(result.message, 'success');
        } else {
            throw ErrorHandler.createError(result.error, result.message);
        }
    } catch (error) {
        errorHandler.handle(error, 'Copy Image');
    }
}
```

### EXIFReader 集成

```javascript
async function readExifData(imageUrl) {
    try {
        const exifData = await EXIFReader.readFromUrl(imageUrl);
        
        if (!exifData) {
            // EXIF 解析失败静默处理
            console.warn('无法读取 EXIF 数据');
            return null;
        }
        
        return exifData;
    } catch (error) {
        // EXIF 错误不显示给用户
        const exifError = ErrorHandler.createError(
            ErrorTypes.EXIF_PARSE_ERROR,
            'EXIF 数据解析失败'
        );
        errorHandler.handle(exifError, 'EXIF Parse');
        return null;
    }
}
```

### 存储配额处理

```javascript
function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            const quotaError = ErrorHandler.createError(
                ErrorTypes.STORAGE_QUOTA_EXCEEDED,
                '存储空间不足'
            );
            errorHandler.handle(quotaError, 'Save to LocalStorage');
            
            // 尝试清理旧数据后重试
            errorHandler.cleanupOldData();
            
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (retryError) {
                return false;
            }
        }
        throw error;
    }
}
```

## 错误处理策略

### 1. 剪贴板错误

- **不支持**: 显示警告提示，建议手动保存
- **权限拒绝**: 显示错误提示，引导用户检查权限
- **网络错误**: 显示错误提示，建议重试

### 2. EXIF 解析错误

- **静默处理**: 不显示错误提示给用户
- **控制台警告**: 在控制台输出警告信息
- **返回 null**: 返回空值，由调用方处理

### 3. 存储配额错误

- **自动清理**: 尝试清理 30 天前的旧数据
- **显示提示**: 提示用户存储空间不足
- **重试机制**: 清理后自动重试保存

### 4. 浏览器兼容性错误

- **功能检测**: 启动时检测浏览器功能
- **降级方案**: 提供 polyfill 或替代方案
- **友好提示**: 提示用户升级浏览器

## 自定义错误类型

```javascript
// 1. 在 ErrorTypes 中添加新类型
const ErrorTypes = {
    // ... 现有类型
    CUSTOM_ERROR: 'custom_error'
};

// 2. 在 ErrorHandler.handle() 中添加处理逻辑
handle(error, context) {
    switch (error.type) {
        // ... 现有处理
        case ErrorTypes.CUSTOM_ERROR:
            this.showToast('自定义错误消息', 'error');
            break;
    }
}

// 3. 使用自定义错误
const error = ErrorHandler.createError(
    ErrorTypes.CUSTOM_ERROR,
    '自定义错误描述'
);
errorHandler.handle(error, 'Custom Context');
```

## 测试

使用 `test-error-handler.html` 测试所有错误处理功能：

```bash
# 在浏览器中打开
http://localhost:5000/static/test-error-handler.html
```

测试内容包括：
- Toast 提示显示
- 剪贴板错误处理
- EXIF 解析错误处理
- 存储配额错误处理
- 浏览器兼容性检测
- 全局错误捕获
- 辅助函数

## 最佳实践

1. **始终使用 try-catch**: 在可能出错的代码周围使用 try-catch
2. **提供上下文**: 调用 `errorHandler.handle()` 时提供清晰的上下文
3. **适当的错误类型**: 使用正确的 ErrorTypes
4. **用户友好**: 错误消息应该简洁明了，避免技术术语
5. **静默处理**: 非关键错误（如 EXIF 解析）应该静默处理
6. **降级方案**: 为不支持的功能提供降级方案
7. **性能考虑**: 在低性能设备上使用简化的实现

## 注意事项

1. **Toast 容器**: 系统会自动创建 Toast 容器，无需手动创建
2. **全局实例**: `errorHandler` 是全局单例，在 `error-handler-init.js` 中创建
3. **样式依赖**: 需要引入 `toast.css` 才能正确显示 Toast
4. **暗夜模式**: Toast 样式自动适配暗夜模式
5. **移动端**: Toast 在移动端会自动调整布局

## 故障排除

### Toast 不显示

1. 检查是否引入了 `toast.css`
2. 检查是否引入了 `error-handler.js`
3. 检查控制台是否有错误

### 错误处理不生效

1. 确认 `error-handler-init.js` 已加载
2. 确认 `errorHandler` 全局实例存在
3. 检查错误类型是否正确

### 兼容性问题

1. 检查浏览器版本是否支持
2. 使用 `ErrorHandler.checkBrowserCompatibility()` 检查
3. 查看控制台的兼容性警告

## 相关文件

- `static/js/utils/error-handler.js` - 核心错误处理器
- `static/js/error-handler-init.js` - 初始化脚本
- `static/css/toast.css` - Toast 样式
- `static/test-error-handler.html` - 测试页面
- `static/js/utils/clipboard-manager.js` - 剪贴板管理器（已集成）
- `static/js/utils/exif-reader.js` - EXIF 读取器（已集成）

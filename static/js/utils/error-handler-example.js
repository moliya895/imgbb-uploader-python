/**
 * 错误处理系统使用示例
 * 
 * 展示如何在实际应用中使用错误处理系统
 */

// ============================================
// 示例 1: 基本的错误处理
// ============================================

function example1_basicErrorHandling() {
    try {
        // 可能出错的操作
        const result = riskyOperation();
        
        // 成功提示
        errorHandler.showToast('操作成功', 'success');
        
        return result;
    } catch (error) {
        // 处理错误
        errorHandler.handle(error, 'Basic Operation');
        return null;
    }
}

// ============================================
// 示例 2: 异步操作的错误处理
// ============================================

async function example2_asyncErrorHandling() {
    try {
        // 异步操作
        const data = await fetchData();
        
        // 处理数据
        processData(data);
        
        // 成功提示
        showSuccess('数据加载成功');
        
    } catch (error) {
        // 创建网络错误
        const networkError = ErrorHandler.createError(
            ErrorTypes.NETWORK_ERROR,
            '数据加载失败，请检查网络连接',
            { originalError: error.message }
        );
        
        // 处理错误
        errorHandler.handle(networkError, 'Fetch Data');
    }
}

// ============================================
// 示例 3: 剪贴板操作
// ============================================

async function example3_clipboardOperation(imageUrl) {
    // 检查浏览器支持
    if (!ClipboardManager.isSupported()) {
        const error = ErrorHandler.createError(
            ErrorTypes.CLIPBOARD_NOT_SUPPORTED,
            '您的浏览器不支持剪贴板功能'
        );
        errorHandler.handle(error, 'Clipboard Check');
        return;
    }
    
    try {
        // 复制图片
        const result = await ClipboardManager.copyImage(imageUrl);
        
        if (result.success) {
            showSuccess(result.message);
        } else {
            throw ErrorHandler.createError(result.error, result.message);
        }
    } catch (error) {
        errorHandler.handle(error, 'Copy Image');
    }
}

// ============================================
// 示例 4: EXIF 数据读取
// ============================================

async function example4_exifReading(imageUrl) {
    try {
        // 检查 EXIF 库
        if (!EXIFReader.isLibraryLoaded()) {
            console.warn('EXIF 库未加载，跳过 EXIF 读取');
            return null;
        }
        
        // 读取 EXIF 数据
        const exifData = await EXIFReader.readFromUrl(imageUrl);
        
        if (!exifData) {
            // EXIF 解析失败，静默处理
            console.warn('无法读取 EXIF 数据');
            return null;
        }
        
        // 显示 EXIF 数据
        displayExifData(exifData);
        
        return exifData;
        
    } catch (error) {
        // EXIF 错误不显示给用户
        const exifError = ErrorHandler.createError(
            ErrorTypes.EXIF_PARSE_ERROR,
            'EXIF 数据解析失败',
            { url: imageUrl, error: error.message }
        );
        errorHandler.handle(exifError, 'EXIF Reading');
        return null;
    }
}

// ============================================
// 示例 5: 本地存储操作
// ============================================

function example5_localStorageOperation(key, value) {
    try {
        // 保存到 localStorage
        localStorage.setItem(key, JSON.stringify(value));
        
        showSuccess('数据已保存');
        return true;
        
    } catch (error) {
        if (error.name === 'QuotaExceededError') {
            // 存储配额超出
            const quotaError = ErrorHandler.createError(
                ErrorTypes.STORAGE_QUOTA_EXCEEDED,
                '存储空间不足，正在清理旧数据...'
            );
            errorHandler.handle(quotaError, 'Save to LocalStorage');
            
            // 尝试清理旧数据
            errorHandler.cleanupOldData();
            
            // 重试保存
            try {
                localStorage.setItem(key, JSON.stringify(value));
                showSuccess('数据已保存（已清理旧数据）');
                return true;
            } catch (retryError) {
                showError('存储空间不足，请手动清理缓存');
                return false;
            }
        } else {
            // 其他错误
            errorHandler.handle(error, 'Save to LocalStorage');
            return false;
        }
    }
}

// ============================================
// 示例 6: 浏览器兼容性检查
// ============================================

function example6_browserCompatibilityCheck() {
    // 检查所有功能
    const compatibility = ErrorHandler.checkBrowserCompatibility();
    
    console.log('浏览器兼容性:', compatibility);
    
    // 检查关键功能
    const criticalFeatures = ['localStorage', 'promises', 'es6'];
    const missingFeatures = criticalFeatures.filter(
        feature => !compatibility[feature]
    );
    
    if (missingFeatures.length > 0) {
        // 浏览器不支持关键功能
        const error = ErrorHandler.createError(
            ErrorTypes.BROWSER_NOT_SUPPORTED,
            '您的浏览器版本过低，部分功能可能无法使用',
            { missingFeatures }
        );
        errorHandler.handle(error, 'Browser Compatibility');
        return false;
    }
    
    // 检查可选功能
    if (!compatibility.clipboard) {
        showWarning('您的浏览器不支持剪贴板功能');
    }
    
    if (!compatibility.indexedDB) {
        showWarning('您的浏览器不支持 IndexedDB，将使用 localStorage');
    }
    
    return true;
}

// ============================================
// 示例 7: 性能检测和降级
// ============================================

function example7_performanceDetection() {
    // 检测设备性能
    const isLowPerf = ErrorHandler.isLowPerformance();
    
    if (isLowPerf) {
        console.log('检测到低性能设备，启用性能优化模式');
        
        // 使用简化的动画
        enableSimplifiedAnimations();
        
        // 减少并发请求
        setMaxConcurrentRequests(2);
        
        // 降低图片质量
        setImageQuality('low');
        
        showInfo('已启用性能优化模式');
    } else {
        console.log('设备性能正常，使用标准模式');
    }
    
    return !isLowPerf;
}

// ============================================
// 示例 8: 安全执行函数
// ============================================

function example8_safeExecution() {
    // 同步函数
    const result1 = safeExecute(() => {
        // 可能抛出错误的代码
        return JSON.parse(invalidJson);
    }, 'Parse JSON', null);
    
    console.log('解析结果:', result1); // null（如果出错）
    
    // 异步函数
    const result2 = await safeExecuteAsync(async () => {
        // 可能抛出错误的异步代码
        const response = await fetch('/api/data');
        return await response.json();
    }, 'Fetch API Data', []);
    
    console.log('API 数据:', result2); // []（如果出错）
}

// ============================================
// 示例 9: 自定义错误类型
// ============================================

function example9_customErrorType() {
    // 定义自定义错误类型
    const CUSTOM_ERROR_TYPES = {
        UPLOAD_FAILED: 'upload_failed',
        VALIDATION_ERROR: 'validation_error',
        TIMEOUT_ERROR: 'timeout_error'
    };
    
    // 创建自定义错误
    const uploadError = ErrorHandler.createError(
        CUSTOM_ERROR_TYPES.UPLOAD_FAILED,
        '文件上传失败，请重试',
        { fileName: 'image.jpg', size: 1024000 }
    );
    
    // 处理自定义错误
    errorHandler.handle(uploadError, 'File Upload');
}

// ============================================
// 示例 10: 批量操作的错误处理
// ============================================

async function example10_batchOperations(items) {
    const results = [];
    const errors = [];
    
    for (const item of items) {
        try {
            // 处理单个项目
            const result = await processItem(item);
            results.push(result);
            
        } catch (error) {
            // 记录错误但继续处理其他项目
            errors.push({ item, error });
            console.error('处理失败:', item, error);
        }
    }
    
    // 显示结果
    if (errors.length === 0) {
        showSuccess(`成功处理 ${results.length} 个项目`);
    } else if (results.length === 0) {
        showError('所有项目处理失败');
    } else {
        showWarning(
            `成功处理 ${results.length} 个项目，` +
            `${errors.length} 个项目失败`
        );
    }
    
    return { results, errors };
}

// ============================================
// 辅助函数（示例用）
// ============================================

function riskyOperation() {
    // 模拟可能出错的操作
    if (Math.random() > 0.5) {
        throw new Error('随机错误');
    }
    return 'success';
}

async function fetchData() {
    // 模拟网络请求
    const response = await fetch('/api/data');
    if (!response.ok) {
        throw new Error('Network error');
    }
    return await response.json();
}

function processData(data) {
    // 处理数据
    console.log('Processing data:', data);
}

function displayExifData(exifData) {
    // 显示 EXIF 数据
    console.log('EXIF Data:', exifData);
}

function enableSimplifiedAnimations() {
    // 启用简化动画
    console.log('Simplified animations enabled');
}

function setMaxConcurrentRequests(max) {
    // 设置最大并发请求数
    console.log('Max concurrent requests:', max);
}

function setImageQuality(quality) {
    // 设置图片质量
    console.log('Image quality:', quality);
}

async function processItem(item) {
    // 处理单个项目
    return { item, processed: true };
}

// ============================================
// 导出示例函数
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        example1_basicErrorHandling,
        example2_asyncErrorHandling,
        example3_clipboardOperation,
        example4_exifReading,
        example5_localStorageOperation,
        example6_browserCompatibilityCheck,
        example7_performanceDetection,
        example8_safeExecution,
        example9_customErrorType,
        example10_batchOperations
    };
}

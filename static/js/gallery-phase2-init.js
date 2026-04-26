/**
 * Gallery Phase 2 Initialization
 * 
 * 初始化第二阶段的所有功能模块：
 * - 增强的模态查看器
 * - 键盘快捷键系统
 * - 操作历史管理
 * - 属性面板
 * - 感应滚动系统
 */

// 全局实例
let enhancedModalViewer = null;
let keyboardHandler = null;
let historyManager = null;
let propertiesPanel = null;
let scrollSensor = null;

/**
 * 初始化第二阶段功能
 */
function initPhase2Features() {
    console.log('[Phase2] 开始初始化第二阶段功能...');
    
    try {
        // 1. 初始化增强的模态查看器
        initEnhancedModalViewer();
        
        // 2. 初始化键盘快捷键系统
        initKeyboardHandler();
        
        // 3. 初始化操作历史管理器
        initHistoryManager();
        
        // 4. 初始化属性面板
        initPropertiesPanel();
        
        // 5. 初始化感应滚动系统
        initScrollSensor();
        
        console.log('[Phase2] 第二阶段功能初始化完成');
    } catch (error) {
        console.error('[Phase2] 初始化失败:', error);
    }
}

/**
 * 初始化增强的模态查看器
 */
function initEnhancedModalViewer() {
    enhancedModalViewer = new ModalViewer({
        minScale: 0.1,
        maxScale: 5.0,
        zoomStep: 0.1,
        resetOnDoubleClick: true,
        enableDrag: true,
        enableZoom: true
    });
    
    console.log('[Phase2] 增强的模态查看器已初始化');
}

/**
 * 初始化键盘快捷键系统
 */
function initKeyboardHandler() {
    keyboardHandler = new KeyboardHandler();
    
    // 注册快捷键
    registerKeyboardShortcuts();
    
    console.log('[Phase2] 键盘快捷键系统已初始化');
}

/**
 * 注册所有键盘快捷键
 */
function registerKeyboardShortcuts() {
    // 图片操作
    keyboardHandler.register('Ctrl+C', () => {
        if (enhancedModalViewer && enhancedModalViewer.currentImage) {
            copyCurrentImage();
        }
    }, '复制当前图片', 'image');
    
    keyboardHandler.register('Ctrl+O', () => {
        openFolderDialog();
    }, '打开文件夹', 'file');
    
    // 导航
    keyboardHandler.register('ArrowLeft', () => {
        if (enhancedModalViewer && enhancedModalViewer.container?.classList.contains('active')) {
            enhancedModalViewer.previousImage();
        }
    }, '上一张图片', 'navigation');
    
    keyboardHandler.register('ArrowRight', () => {
        if (enhancedModalViewer && enhancedModalViewer.container?.classList.contains('active')) {
            enhancedModalViewer.nextImage();
        }
    }, '下一张图片', 'navigation');
    
    // 空格键：切换收藏
    keyboardHandler.register('Space', () => {
        if (enhancedModalViewer && enhancedModalViewer.container?.classList.contains('active')) {
            enhancedModalViewer.toggleFavorite();
        }
    }, '切换收藏', 'image');
    
    keyboardHandler.register('Escape', () => {
        if (enhancedModalViewer && enhancedModalViewer.container?.classList.contains('active')) {
            enhancedModalViewer.hide();
        } else if (propertiesPanel && propertiesPanel.panel?.classList.contains('active')) {
            propertiesPanel.hide();
        } else if (keyboardHandler.helpPanel?.classList.contains('active')) {
            keyboardHandler.hideHelp();
        }
    }, '关闭模态框/面板', 'navigation');
    
    // 操作历史
    keyboardHandler.register('Ctrl+Z', () => {
        undoLastAction();
    }, '撤销操作', 'history');
    
    keyboardHandler.register('Ctrl+Y', () => {
        redoLastAction();
    }, '重做操作', 'history');
    
    keyboardHandler.register('Ctrl+Shift+Z', () => {
        redoLastAction();
    }, '重做操作', 'history');
    
    // 视图
    keyboardHandler.register('I', () => {
        if (enhancedModalViewer && enhancedModalViewer.currentImage) {
            togglePropertiesPanel();
        }
    }, '显示/隐藏属性面板', 'view');
    
    // 帮助
    keyboardHandler.register('?', () => {
        keyboardHandler.showHelp();
    }, '显示快捷键帮助', 'help');
    
    keyboardHandler.register('F1', () => {
        keyboardHandler.showHelp();
    }, '显示快捷键帮助', 'help');
}

/**
 * 复制当前图片
 */
async function copyCurrentImage() {
    if (!enhancedModalViewer || !enhancedModalViewer.currentImage) {
        if (typeof errorHandler !== 'undefined') {
            errorHandler.showToast('没有可复制的图片', 'warning');
        }
        return;
    }
    
    const imageUrl = enhancedModalViewer.currentImage.url || 
                     enhancedModalViewer.currentImage.display_url || 
                     enhancedModalViewer.currentImage.src;
    
    const result = await ClipboardManager.copyImage(imageUrl);
    
    if (result.success) {
        if (typeof errorHandler !== 'undefined') {
            errorHandler.showToast(result.message, 'success');
        }
    } else {
        if (typeof errorHandler !== 'undefined') {
            errorHandler.handle(
                ErrorHandler.createError(result.error, result.message),
                'Copy Image'
            );
        }
    }
}

/**
 * 打开文件夹对话框
 */
function openFolderDialog() {
    // 创建隐藏的文件输入框（如果不存在）
    let fileInput = document.getElementById('hidden-file-input');
    if (!fileInput) {
        fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = 'hidden-file-input';
        fileInput.multiple = true;
        fileInput.accept = 'image/*';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);
        
        // 绑定文件选择事件
        fileInput.addEventListener('change', (e) => {
            const files = Array.from(e.target.files);
            if (files.length > 0) {
                handleFileUpload(files);
            }
        });
    }
    
    // 触发点击
    fileInput.click();
}

/**
 * 处理文件上传
 * @param {Array} files - 文件列表
 */
function handleFileUpload(files) {
    console.log('[Phase2] 选择了', files.length, '个文件');
    showToast(`已选择 ${files.length} 个文件`, 'info');
    
    // 这里可以集成到现有的上传系统
    // 或者跳转到批量上传页面
    if (confirm(`是否跳转到批量上传页面上传 ${files.length} 个文件？`)) {
        window.location.href = '/static/upload-folder.html';
    }
}

/**
 * 初始化操作历史管理器
 */
function initHistoryManager() {
    historyManager = new HistoryManager(50);
    
    // 监听历史变化
    historyManager.on('change', () => {
        updateHistoryUI();
    });
    
    console.log('[Phase2] 操作历史管理器已初始化');
}

/**
 * 撤销最后一次操作
 */
function undoLastAction() {
    if (!historyManager) return;
    
    const action = historyManager.undo();
    
    if (action) {
        // 执行撤销逻辑
        executeUndoAction(action);
        showToast('已撤销操作', 'success');
    } else {
        showToast('没有可撤销的操作', 'info');
    }
}

/**
 * 重做最后一次操作
 */
function redoLastAction() {
    if (!historyManager) return;
    
    const action = historyManager.redo();
    
    if (action) {
        // 执行重做逻辑
        executeRedoAction(action);
        showToast('已重做操作', 'success');
    } else {
        showToast('没有可重做的操作', 'info');
    }
}

/**
 * 执行撤销操作
 * @param {Object} action - 操作对象
 */
function executeUndoAction(action) {
    console.log('[Phase2] 执行撤销:', action.type);
    
    switch (action.type) {
        case ACTION_TYPES.DELETE_IMAGE:
            // 恢复删除的图片
            restoreDeletedImage(action.data);
            break;
        case ACTION_TYPES.RENAME_IMAGE:
            // 恢复原名称
            renameImage(action.data.imageId, action.data.oldValue);
            break;
        case ACTION_TYPES.UPDATE_DESCRIPTION:
            // 恢复原描述
            updateImageDescription(action.data.imageId, action.data.oldValue);
            break;
        case ACTION_TYPES.UPDATE_TAGS:
            // 恢复原标签
            updateImageTags(action.data.imageId, action.data.oldValue);
            break;
    }
}

/**
 * 执行重做操作
 * @param {Object} action - 操作对象
 */
function executeRedoAction(action) {
    console.log('[Phase2] 执行重做:', action.type);
    
    switch (action.type) {
        case ACTION_TYPES.DELETE_IMAGE:
            // 再次删除图片
            deleteImage(action.data.imageId);
            break;
        case ACTION_TYPES.RENAME_IMAGE:
            // 应用新名称
            renameImage(action.data.imageId, action.data.newValue);
            break;
        case ACTION_TYPES.UPDATE_DESCRIPTION:
            // 应用新描述
            updateImageDescription(action.data.imageId, action.data.newValue);
            break;
        case ACTION_TYPES.UPDATE_TAGS:
            // 应用新标签
            updateImageTags(action.data.imageId, action.data.newValue);
            break;
    }
}

/**
 * 更新历史 UI
 */
function updateHistoryUI() {
    const state = historyManager.getState();
    console.log('[Phase2] 历史状态:', state);
    
    // 这里可以更新 UI 显示撤销/重做按钮的状态
}

/**
 * 初始化属性面板
 */
function initPropertiesPanel() {
    propertiesPanel = new PropertiesPanel();
    
    // 监听属性面板事件
    document.addEventListener('properties-panel:descriptionChanged', (e) => {
        const { imageId, oldValue, newValue } = e.detail;
        
        // 记录到历史
        historyManager.recordAction({
            type: ACTION_TYPES.UPDATE_DESCRIPTION,
            data: { imageId, oldValue, newValue }
        });
    });
    
    document.addEventListener('properties-panel:tagAdded', (e) => {
        const { imageId, tag } = e.detail;
        console.log('[Phase2] 标签已添加:', tag);
    });
    
    document.addEventListener('properties-panel:tagRemoved', (e) => {
        const { imageId, tag } = e.detail;
        console.log('[Phase2] 标签已删除:', tag);
    });
    
    console.log('[Phase2] 属性面板已初始化');
}

/**
 * 切换属性面板
 */
function togglePropertiesPanel() {
    if (!propertiesPanel || !enhancedModalViewer) return;
    
    if (propertiesPanel.panel?.classList.contains('active')) {
        propertiesPanel.hide();
    } else {
        propertiesPanel.show(enhancedModalViewer.currentImage);
    }
}

/**
 * 初始化感应滚动系统
 */
function initScrollSensor() {
    // 从 localStorage 加载配置
    const savedConfig = localStorage.getItem('scrollSensorConfig');
    const config = savedConfig ? JSON.parse(savedConfig) : {
        enabled: false,
        scrollSpeed: 5,
        sensorHeight: 100
    };
    
    scrollSensor = new ScrollSensor(config);
    
    // 如果启用，立即启动
    if (config.enabled) {
        scrollSensor.enable();
    }
    
    console.log('[Phase2] 感应滚动系统已初始化');
}

/**
 * 切换感应滚动
 */
function toggleScrollSensor() {
    if (!scrollSensor) return;
    
    const config = scrollSensor.getConfig();
    
    if (config.enabled) {
        scrollSensor.disable();
        showToast('已禁用感应滚动', 'info');
    } else {
        scrollSensor.enable();
        showToast('已启用感应滚动', 'success');
    }
    
    // 保存配置
    localStorage.setItem('scrollSensorConfig', JSON.stringify(scrollSensor.getConfig()));
}

/**
 * 更新感应滚动配置
 * @param {Object} config - 配置对象
 */
function updateScrollSensorConfig(config) {
    if (!scrollSensor) return;
    
    scrollSensor.updateConfig(config);
    
    // 保存配置
    localStorage.setItem('scrollSensorConfig', JSON.stringify(scrollSensor.getConfig()));
}

/**
 * 显示 Toast 提示
 * @param {string} message - 提示信息
 * @param {string} type - 类型 (success, error, warning, info)
 */
function showToast(message, type = 'info') {
    // 检查是否已有 Toast 容器
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 10001;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(toastContainer);
    }
    
    // 创建 Toast 元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        background: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : type === 'warning' ? '#ff9800' : '#2196f3'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        font-size: 14px;
        font-weight: 500;
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // 3秒后自动移除
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// 添加动画样式
if (!document.getElementById('toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

/**
 * 替换原有的 openModal 函数
 */
function openModalEnhanced(imgData, index) {
    if (enhancedModalViewer) {
        enhancedModalViewer.show(imgData, allImages, index);
    }
}

// 导出全局函数
window.initPhase2Features = initPhase2Features;
window.openModalEnhanced = openModalEnhanced;
window.togglePropertiesPanel = togglePropertiesPanel;
window.toggleScrollSensor = toggleScrollSensor;
window.updateScrollSensorConfig = updateScrollSensorConfig;
window.copyCurrentImage = copyCurrentImage;
window.showToast = showToast;

// 占位函数（待实现）
function restoreDeletedImage(data) {
    console.log('[Phase2] 恢复删除的图片:', data);
}

function deleteImage(imageId) {
    console.log('[Phase2] 删除图片:', imageId);
}

function renameImage(imageId, newName) {
    console.log('[Phase2] 重命名图片:', imageId, newName);
}

function updateImageDescription(imageId, description) {
    console.log('[Phase2] 更新图片描述:', imageId, description);
}

function updateImageTags(imageId, tags) {
    console.log('[Phase2] 更新图片标签:', imageId, tags);
}

console.log('[Phase2] 初始化脚本已加载');

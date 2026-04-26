/**
 * KeyboardHandler - 键盘快捷键处理器
 * 
 * 功能：
 * - 注册和管理键盘快捷键
 * - 检测输入框焦点状态
 * - 显示快捷键帮助面板
 * - 按功能分类显示快捷键
 */

class KeyboardHandler {
    constructor() {
        // 快捷键映射表
        this.shortcuts = new Map();
        
        // 输入框焦点状态
        this.isInputFocused = false;
        
        // 帮助面板
        this.helpPanel = null;
        
        // 初始化
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        // 绑定全局键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        
        // 监听输入框焦点
        document.addEventListener('focusin', () => this.checkInputFocus());
        document.addEventListener('focusout', () => this.checkInputFocus());
        
        // 创建帮助面板
        this.createHelpPanel();
    }
    
    /**
     * 注册快捷键
     * @param {string} key - 快捷键组合（如 'Ctrl+C', 'ArrowLeft'）
     * @param {Function} callback - 回调函数
     * @param {string} description - 功能描述
     * @param {string} category - 分类（navigation, image, history, view, help）
     */
    register(key, callback, description = '', category = 'general') {
        this.shortcuts.set(key, {
            callback,
            description,
            category
        });
    }
    
    /**
     * 注销快捷键
     * @param {string} key - 快捷键组合
     */
    unregister(key) {
        this.shortcuts.delete(key);
    }
    
    /**
     * 显示帮助面板
     */
    showHelp() {
        if (this.helpPanel) {
            this.helpPanel.classList.add('active');
            
            // 更新帮助内容
            this.updateHelpContent();
        }
    }
    
    /**
     * 隐藏帮助面板
     */
    hideHelp() {
        if (this.helpPanel) {
            this.helpPanel.classList.remove('active');
        }
    }
    
    /**
     * 检查是否在输入框中
     */
    checkInputFocus() {
        const activeElement = document.activeElement;
        this.isInputFocused = activeElement && (
            activeElement.tagName === 'INPUT' ||
            activeElement.tagName === 'TEXTAREA' ||
            activeElement.isContentEditable
        );
    }
    
    /**
     * 处理键盘按下事件
     * @param {KeyboardEvent} event - 键盘事件
     */
    handleKeyDown(event) {
        // 如果在输入框中，忽略快捷键（除了 ESC）
        if (this.isInputFocused && event.key !== 'Escape') {
            return;
        }
        
        // 构建快捷键字符串
        const key = this.buildKeyString(event);
        
        // 查找并执行快捷键
        const shortcut = this.shortcuts.get(key);
        if (shortcut) {
            event.preventDefault();
            shortcut.callback(event);
        }
    }
    
    /**
     * 构建快捷键字符串
     * @param {KeyboardEvent} event - 键盘事件
     * @returns {string} 快捷键字符串
     */
    buildKeyString(event) {
        const parts = [];
        
        if (event.ctrlKey) parts.push('Ctrl');
        if (event.shiftKey) parts.push('Shift');
        if (event.altKey) parts.push('Alt');
        if (event.metaKey) parts.push('Meta');
        
        // 处理特殊键
        let key = event.key;
        if (key === ' ') {
            key = 'Space';
        } else if (key.length === 1) {
            // 单字符键转换为大写
            key = key.toUpperCase();
        }
        
        parts.push(key);
        
        return parts.join('+');
    }
    
    /**
     * 创建帮助面板
     */
    createHelpPanel() {
        // 检查是否已存在
        let panel = document.getElementById('keyboard-help-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'keyboard-help-panel';
            panel.className = 'keyboard-help-panel';
            panel.innerHTML = `
                <div class="help-backdrop"></div>
                <div class="help-content">
                    <div class="help-header">
                        <h3>键盘快捷键</h3>
                        <button class="help-close" aria-label="关闭">&times;</button>
                    </div>
                    <div class="help-body">
                        <!-- 快捷键列表将动态生成 -->
                    </div>
                </div>
            `;
            document.body.appendChild(panel);
            
            // 绑定关闭事件
            const closeBtn = panel.querySelector('.help-close');
            const backdrop = panel.querySelector('.help-backdrop');
            
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.hideHelp());
            }
            if (backdrop) {
                backdrop.addEventListener('click', () => this.hideHelp());
            }
        }
        
        this.helpPanel = panel;
    }
    
    /**
     * 更新帮助内容
     */
    updateHelpContent() {
        if (!this.helpPanel) return;
        
        const helpBody = this.helpPanel.querySelector('.help-body');
        if (!helpBody) return;
        
        // 按分类组织快捷键
        const categories = {
            navigation: { title: '导航', shortcuts: [] },
            image: { title: '图片操作', shortcuts: [] },
            file: { title: '文件操作', shortcuts: [] },
            history: { title: '历史操作', shortcuts: [] },
            view: { title: '视图', shortcuts: [] },
            help: { title: '帮助', shortcuts: [] },
            general: { title: '其他', shortcuts: [] }
        };
        
        // 分类快捷键
        this.shortcuts.forEach((shortcut, key) => {
            const category = shortcut.category || 'general';
            if (categories[category]) {
                categories[category].shortcuts.push({
                    key,
                    description: shortcut.description
                });
            }
        });
        
        // 生成 HTML
        let html = '';
        for (const [categoryKey, category] of Object.entries(categories)) {
            if (category.shortcuts.length > 0) {
                html += `
                    <div class="help-category">
                        <h4>${category.title}</h4>
                        <ul class="help-shortcuts">
                            ${category.shortcuts.map(s => `
                                <li>
                                    <kbd>${this.formatKey(s.key)}</kbd>
                                    <span>${s.description}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }
        }
        
        helpBody.innerHTML = html;
    }
    
    /**
     * 格式化快捷键显示
     * @param {string} key - 快捷键字符串
     * @returns {string} 格式化后的字符串
     */
    formatKey(key) {
        return key
            .replace(/Ctrl/g, 'Ctrl')
            .replace(/Shift/g, 'Shift')
            .replace(/Alt/g, 'Alt')
            .replace(/Meta/g, 'Cmd')
            .replace(/ArrowLeft/g, '←')
            .replace(/ArrowRight/g, '→')
            .replace(/ArrowUp/g, '↑')
            .replace(/ArrowDown/g, '↓')
            .replace(/Space/g, '空格')
            .replace(/Escape/g, 'ESC')
            .replace(/\+/g, ' + ');
    }
    
    /**
     * 获取所有已注册的快捷键
     * @returns {Array} 快捷键列表
     */
    getAllShortcuts() {
        const shortcuts = [];
        this.shortcuts.forEach((shortcut, key) => {
            shortcuts.push({
                key,
                description: shortcut.description,
                category: shortcut.category
            });
        });
        return shortcuts;
    }
    
    /**
     * 清空所有快捷键
     */
    clear() {
        this.shortcuts.clear();
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KeyboardHandler;
}

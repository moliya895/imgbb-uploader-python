/**
 * Gallery Sidebar - 侧边栏管理
 * 
 * 管理侧边栏的显示、固定和宽度调整
 */

class GallerySidebar {
    constructor(config) {
        this.config = config;
        this.sidebar = null;
        this.pinBtn = null;
        this.resizeHelper = null;
        this.mainContent = null;
        
        this.isPinned = false;
        this.isResizing = false;
        this.startX = 0;
        this.startWidth = 0;
        this.edgeTimer = null;
        
        this.init();
    }
    
    /**
     * 初始化侧边栏
     */
    init() {
        this.sidebar = document.getElementById('sidebar');
        this.pinBtn = document.getElementById('pinSidebarBtn');
        this.resizeHelper = document.getElementById('resize-helper');
        this.mainContent = document.querySelector('.main-content');
        
        if (!this.sidebar || !this.pinBtn || !this.resizeHelper) {
            console.error('[GallerySidebar] 侧边栏元素未找到');
            return;
        }
        
        this.loadState();
        this.bindEvents();
    }
    
    /**
     * 加载保存的状态
     */
    loadState() {
        // 加载固定状态
        const savedPinned = localStorage.getItem('sidebarPinned') === 'true';
        const savedWidth = localStorage.getItem('sidebarWidth');
        
        if (savedWidth) {
            this.sidebar.style.width = savedWidth + 'px';
        }
        
        if (savedPinned) {
            this.pin();
        }
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 鼠标进入左侧边缘，显示侧边栏
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        
        // 固定/取消固定
        this.pinBtn.addEventListener('click', () => this.togglePin());
        
        // 调整宽度
        this.resizeHelper.addEventListener('mousedown', (e) => this.onResizeStart(e));
        document.addEventListener('mousemove', (e) => this.onResizeMove(e));
        document.addEventListener('mouseup', () => this.onResizeEnd());
    }
    
    /**
     * 处理鼠标移动
     * @param {MouseEvent} e - 鼠标事件
     */
    handleMouseMove(e) {
        if (this.isPinned) return;
        
        if (e.clientX < 20) {
            clearTimeout(this.edgeTimer);
            this.show();
        } else if (e.clientX > this.sidebar.offsetWidth + 20) {
            this.edgeTimer = setTimeout(() => {
                if (!this.isPinned) {
                    this.hide();
                }
            }, 300);
        }
    }
    
    /**
     * 显示侧边栏
     */
    show() {
        this.sidebar.classList.add('show');
    }
    
    /**
     * 隐藏侧边栏
     */
    hide() {
        if (!this.isPinned) {
            this.sidebar.classList.remove('show');
        }
    }
    
    /**
     * 切换固定状态
     */
    togglePin() {
        if (this.isPinned) {
            this.unpin();
        } else {
            this.pin();
        }
    }
    
    /**
     * 固定侧边栏
     */
    pin() {
        this.isPinned = true;
        this.config.sidebarPinned = true;
        this.pinBtn.classList.add('pinned');
        this.sidebar.classList.add('pinned');
        this.sidebar.classList.add('show');
        document.body.classList.add('sidebar-pinned');
        localStorage.setItem('sidebarPinned', 'true');
    }
    
    /**
     * 取消固定侧边栏
     */
    unpin() {
        this.isPinned = false;
        this.config.sidebarPinned = false;
        this.pinBtn.classList.remove('pinned');
        this.sidebar.classList.remove('pinned');
        document.body.classList.remove('sidebar-pinned');
        localStorage.setItem('sidebarPinned', 'false');
    }
    
    /**
     * 开始调整宽度
     * @param {MouseEvent} e - 鼠标事件
     */
    onResizeStart(e) {
        this.isResizing = true;
        this.startX = e.clientX;
        this.startWidth = this.sidebar.offsetWidth;
        this.resizeHelper.classList.add('resizing');
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
        e.preventDefault();
    }
    
    /**
     * 调整宽度中
     * @param {MouseEvent} e - 鼠标事件
     */
    onResizeMove(e) {
        if (!this.isResizing) return;

        const deltaX = e.clientX - this.startX;
        const newWidth = this.startWidth + deltaX;
        
        // 限制宽度范围
        const minWidth = 200;
        const maxWidth = 600;
        const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
        
        this.sidebar.style.width = clampedWidth + 'px';
        
        // 如果侧边栏固定，调整主内容区域
        if (this.isPinned && this.mainContent) {
            this.mainContent.style.marginLeft = clampedWidth + 'px';
        }
    }
    
    /**
     * 结束调整宽度
     */
    onResizeEnd() {
        if (this.isResizing) {
            this.isResizing = false;
            this.resizeHelper.classList.remove('resizing');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            
            // 保存宽度
            localStorage.setItem('sidebarWidth', this.sidebar.offsetWidth);
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GallerySidebar;
}

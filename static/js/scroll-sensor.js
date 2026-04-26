/**
 * ScrollSensor - 感应滚动系统
 * 
 * 功能：
 * - 鼠标靠近屏幕边缘时自动滚动
 * - 可配置滚动速度和感应区域高度
 * - 使用 requestAnimationFrame 实现流畅滚动
 * - 支持启用/禁用
 */

class ScrollSensor {
    constructor(options = {}) {
        // 配置
        this.config = {
            enabled: false,
            scrollSpeed: 5,           // 滚动速度 (1-10)
            sensorHeight: 100,        // 感应区域高度 (50-200px)
            smoothness: 0.1,          // 滚动平滑度
            ...options
        };
        
        // 状态
        this.isScrolling = false;
        this.scrollDirection = null; // 'up' or 'down'
        this.animationId = null;
        this.mouseY = 0;
        
        // 绑定方法
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.scrollLoop = this.scrollLoop.bind(this);
    }
    
    /**
     * 启用感应滚动
     */
    enable() {
        if (this.config.enabled) return;
        
        this.config.enabled = true;
        
        // 监听鼠标移动
        document.addEventListener('mousemove', this.handleMouseMove);
    }
    
    /**
     * 禁用感应滚动
     */
    disable() {
        if (!this.config.enabled) return;
        
        this.config.enabled = false;
        
        // 停止滚动
        this.stopScrolling();
        
        // 移除监听
        document.removeEventListener('mousemove', this.handleMouseMove);
    }
    
    /**
     * 更新配置
     * @param {Object} config - 配置对象
     */
    updateConfig(config) {
        this.config = {
            ...this.config,
            ...config
        };
        
        // 如果启用状态改变
        if (config.enabled !== undefined) {
            if (config.enabled) {
                this.enable();
            } else {
                this.disable();
            }
        }
    }
    
    /**
     * 处理鼠标移动事件
     * @param {MouseEvent} event - 鼠标事件
     */
    handleMouseMove(event) {
        if (!this.config.enabled) return;
        
        this.mouseY = event.clientY;
        const windowHeight = window.innerHeight;
        const sensorHeight = this.config.sensorHeight;
        
        // 检查是否在感应区域
        if (this.mouseY < sensorHeight) {
            // 顶部感应区域 - 向上滚动
            if (!this.isScrolling || this.scrollDirection !== 'up') {
                this.startScrolling('up');
            }
        } else if (this.mouseY > windowHeight - sensorHeight) {
            // 底部感应区域 - 向下滚动
            if (!this.isScrolling || this.scrollDirection !== 'down') {
                this.startScrolling('down');
            }
        } else {
            // 不在感应区域 - 停止滚动
            if (this.isScrolling) {
                this.stopScrolling();
            }
        }
    }
    
    /**
     * 开始滚动
     * @param {string} direction - 滚动方向 ('up' or 'down')
     */
    startScrolling(direction) {
        this.isScrolling = true;
        this.scrollDirection = direction;
        
        // 如果动画未运行，启动动画循环
        if (!this.animationId) {
            this.scrollLoop();
        }
    }
    
    /**
     * 停止滚动
     */
    stopScrolling() {
        this.isScrolling = false;
        this.scrollDirection = null;
        
        // 取消动画
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
    
    /**
     * 滚动循环（使用 requestAnimationFrame）
     */
    scrollLoop() {
        if (!this.isScrolling) {
            this.animationId = null;
            return;
        }
        
        // 计算滚动距离
        const scrollAmount = this.calculateScrollAmount();
        
        // 执行滚动
        if (this.scrollDirection === 'up') {
            window.scrollBy(0, -scrollAmount);
        } else if (this.scrollDirection === 'down') {
            window.scrollBy(0, scrollAmount);
        }
        
        // 继续动画循环
        this.animationId = requestAnimationFrame(this.scrollLoop);
    }
    
    /**
     * 计算滚动距离
     * @returns {number} 滚动距离
     */
    calculateScrollAmount() {
        const baseSpeed = this.config.scrollSpeed;
        const sensorHeight = this.config.sensorHeight;
        
        // 计算鼠标在感应区域内的位置比例
        let ratio = 1.0;
        
        if (this.scrollDirection === 'up') {
            // 越靠近顶部，滚动越快
            ratio = 1 - (this.mouseY / sensorHeight);
        } else if (this.scrollDirection === 'down') {
            // 越靠近底部，滚动越快
            const windowHeight = window.innerHeight;
            ratio = (this.mouseY - (windowHeight - sensorHeight)) / sensorHeight;
        }
        
        // 确保比例在 0-1 之间
        ratio = Math.max(0, Math.min(1, ratio));
        
        // 计算最终滚动距离
        return baseSpeed * ratio * 2;
    }
    
    /**
     * 获取当前配置
     * @returns {Object} 配置对象
     */
    getConfig() {
        return { ...this.config };
    }
    
    /**
     * 获取当前状态
     * @returns {Object} 状态对象
     */
    getState() {
        return {
            enabled: this.config.enabled,
            isScrolling: this.isScrolling,
            scrollDirection: this.scrollDirection
        };
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ScrollSensor;
}

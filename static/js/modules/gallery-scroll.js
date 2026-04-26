/**
 * Gallery Scroll - 滚动区域管理
 * 
 * 管理鼠标感应滚动功能
 */

class GalleryScroll {
    constructor(config) {
        this.config = config;
    }
    
    /**
     * 设置滚动区域
     */
    setup() {
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseleave', () => {
            this.hideZones();
            this.stop();
        });
    }
    
    /**
     * 处理鼠标移动
     * @param {MouseEvent} e - 鼠标事件
     */
    handleMouseMove(e) {
        const topZone = document.getElementById('topScrollZone');
        const bottomZone = document.getElementById('bottomScrollZone');
        
        if (!topZone || !bottomZone) return;
        
        const topRect = topZone.getBoundingClientRect();
        const bottomRect = bottomZone.getBoundingClientRect();

        if (e.clientY >= topRect.top && e.clientY <= topRect.bottom) {
            const intensity = 1 - ((e.clientY - topRect.top) / topRect.height);
            this.showZones();
            this.start(-1, intensity);
        } else if (e.clientY >= bottomRect.top && e.clientY <= bottomRect.bottom) {
            const intensity = (e.clientY - bottomRect.top) / bottomRect.height;
            this.showZones();
            this.start(1, intensity);
        } else {
            if (this.config.scrollZoneActive) {
                this.hideZones();
                this.stop();
            }
        }
    }
    
    /**
     * 开始滚动
     * @param {number} direction - 方向 (-1: 向上, 1: 向下)
     * @param {number} intensity - 强度 (0-1)
     */
    start(direction, intensity) {
        if (this.config.scrollZoneActive) return;
        
        this.config.scrollZoneActive = true;
        this.config.scrollZoneInterval = setInterval(() => {
            const scrollAmount = 5 * intensity * this.config.scrollZoneSpeed * direction;
            window.scrollBy({ top: scrollAmount, behavior: 'instant' });
        }, 16);
    }
    
    /**
     * 停止滚动
     */
    stop() {
        this.config.scrollZoneActive = false;
        if (this.config.scrollZoneInterval) {
            clearInterval(this.config.scrollZoneInterval);
            this.config.scrollZoneInterval = null;
        }
    }
    
    /**
     * 显示滚动区域
     */
    showZones() {
        const topZone = document.getElementById('topScrollZone');
        const bottomZone = document.getElementById('bottomScrollZone');
        if (topZone) topZone.classList.add('visible');
        if (bottomZone) bottomZone.classList.add('visible');
    }
    
    /**
     * 隐藏滚动区域
     */
    hideZones() {
        const topZone = document.getElementById('topScrollZone');
        const bottomZone = document.getElementById('bottomScrollZone');
        if (topZone) topZone.classList.remove('visible');
        if (bottomZone) bottomZone.classList.remove('visible');
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryScroll;
}

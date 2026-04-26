/**
 * AnimationHelper - 动画辅助工具
 * 
 * 功能：
 * - 提供 requestAnimationFrame 封装
 * - 性能检测和降级处理
 * - 缓动函数
 * - 动画队列管理
 */

class AnimationHelper {
    constructor() {
        // 性能检测结果
        this.isLowPerformance = this.detectPerformance();
        
        // 动画队列
        this.animationQueue = new Map();
        
        // 帧率统计
        this.frameStats = {
            lastTime: 0,
            frameCount: 0,
            fps: 60
        };
    }
    
    /**
     * 请求动画帧
     * @param {Function} callback - 回调函数
     * @returns {number} 动画 ID
     */
    requestFrame(callback) {
        if (this.isLowPerformance) {
            // 降级到 setTimeout
            return setTimeout(callback, 16); // ~60fps
        } else {
            return requestAnimationFrame(callback);
        }
    }
    
    /**
     * 取消动画帧
     * @param {number} id - 动画 ID
     */
    cancelFrame(id) {
        if (this.isLowPerformance) {
            clearTimeout(id);
        } else {
            cancelAnimationFrame(id);
        }
    }
    
    /**
     * 检测性能
     * @returns {boolean} 是否为低性能设备
     */
    detectPerformance() {
        // 检查硬件并发数
        const cores = navigator.hardwareConcurrency || 4;
        
        // 检查设备内存（如果可用）
        const memory = navigator.deviceMemory || 4;
        
        // 简单的性能判断
        return cores < 4 || memory < 4;
    }
    
    /**
     * 缓动函数 - 线性
     * @param {number} t - 时间进度 (0-1)
     * @returns {number} 缓动值
     */
    easeLinear(t) {
        return t;
    }
    
    /**
     * 缓动函数 - 缓入
     * @param {number} t - 时间进度 (0-1)
     * @returns {number} 缓动值
     */
    easeIn(t) {
        return t * t;
    }
    
    /**
     * 缓动函数 - 缓出
     * @param {number} t - 时间进度 (0-1)
     * @returns {number} 缓动值
     */
    easeOut(t) {
        return t * (2 - t);
    }
    
    /**
     * 缓动函数 - 缓入缓出
     * @param {number} t - 时间进度 (0-1)
     * @returns {number} 缓动值
     */
    easeInOut(t) {
        return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    }
    
    /**
     * 动画过渡
     * @param {Object} options - 配置选项
     * @param {number} options.from - 起始值
     * @param {number} options.to - 结束值
     * @param {number} options.duration - 持续时间（毫秒）
     * @param {Function} options.onUpdate - 更新回调
     * @param {Function} options.onComplete - 完成回调
     * @param {Function} options.easing - 缓动函数
     * @returns {number} 动画 ID
     */
    animate(options) {
        const {
            from,
            to,
            duration = 300,
            onUpdate,
            onComplete,
            easing = this.easeInOut.bind(this)
        } = options;
        
        const startTime = performance.now();
        const id = Math.random().toString(36).substr(2, 9);
        
        const step = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easing(progress);
            
            // 计算当前值
            const currentValue = from + (to - from) * easedProgress;
            
            // 调用更新回调
            if (onUpdate) {
                onUpdate(currentValue, progress);
            }
            
            // 检查是否完成
            if (progress < 1) {
                const frameId = this.requestFrame(step);
                this.animationQueue.set(id, frameId);
            } else {
                this.animationQueue.delete(id);
                if (onComplete) {
                    onComplete();
                }
            }
        };
        
        const frameId = this.requestFrame(step);
        this.animationQueue.set(id, frameId);
        
        return id;
    }
    
    /**
     * 停止动画
     * @param {string} id - 动画 ID
     */
    stopAnimation(id) {
        const frameId = this.animationQueue.get(id);
        if (frameId) {
            this.cancelFrame(frameId);
            this.animationQueue.delete(id);
        }
    }
    
    /**
     * 停止所有动画
     */
    stopAllAnimations() {
        this.animationQueue.forEach((frameId) => {
            this.cancelFrame(frameId);
        });
        this.animationQueue.clear();
    }
    
    /**
     * 测量帧率
     * @param {Function} callback - 回调函数，接收 FPS 值
     */
    measureFPS(callback) {
        let frameCount = 0;
        const startTime = performance.now();
        const duration = 1000; // 测量 1 秒
        
        const measure = () => {
            frameCount++;
            const elapsed = performance.now() - startTime;
            
            if (elapsed < duration) {
                this.requestFrame(measure);
            } else {
                const fps = Math.round(frameCount / (elapsed / 1000));
                if (callback) {
                    callback(fps);
                }
            }
        };
        
        this.requestFrame(measure);
    }
    
    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} wait - 等待时间（毫秒）
     * @returns {Function} 节流后的函数
     */
    throttle(func, wait = 16) {
        let lastTime = 0;
        
        return function(...args) {
            const now = performance.now();
            
            if (now - lastTime >= wait) {
                lastTime = now;
                func.apply(this, args);
            }
        };
    }
    
    /**
     * 防抖函数
     * @param {Function} func - 要防抖的函数
     * @param {number} wait - 等待时间（毫秒）
     * @returns {Function} 防抖后的函数
     */
    debounce(func, wait = 300) {
        let timeout;
        
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                func.apply(this, args);
            }, wait);
        };
    }
}

// 创建单例
const animationHelper = new AnimationHelper();

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = animationHelper;
} else {
    window.AnimationHelper = animationHelper;
}

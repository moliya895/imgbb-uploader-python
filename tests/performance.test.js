/**
 * 性能测试
 * 测试 FPS、响应时间等性能指标
 */

import { describe, test, expect } from '@jest/globals';

// 模拟性能测试所需的类
class ModalViewer {
    constructor() {
        this.transform = { scale: 1.0, translateX: 0, translateY: 0 };
        this.animationId = null;
        this.frameCount = 0;
    }
    
    zoomTo(scale, centerX, centerY) {
        scale = Math.max(0.1, Math.min(5.0, scale));
        const oldScale = this.transform.scale;
        const scaleRatio = scale / oldScale;
        
        if (centerX !== undefined && centerY !== undefined) {
            this.transform.translateX = centerX - (centerX - this.transform.translateX) * scaleRatio;
            this.transform.translateY = centerY - (centerY - this.transform.translateY) * scaleRatio;
        }
        
        this.transform.scale = scale;
    }
    
    simulateDrag(deltaX, deltaY) {
        // 模拟使用 requestAnimationFrame 的拖拽
        return new Promise((resolve) => {
            this.animationId = requestAnimationFrame(() => {
                this.transform.translateX += deltaX;
                this.transform.translateY += deltaY;
                this.frameCount++;
                resolve();
            });
        });
    }
}

class ScrollSensor {
    constructor(options = {}) {
        this.scrollSpeed = options.scrollSpeed || 5;
        this.sensorHeight = options.sensorHeight || 100;
        this.isScrolling = false;
        this.responseTime = 0;
    }
    
    handleMouseMove(event) {
        const startTime = performance.now();
        
        const mouseY = event.clientY;
        const windowHeight = window.innerHeight || 800;
        
        if (mouseY < this.sensorHeight) {
            this.isScrolling = true;
        } else if (mouseY > windowHeight - this.sensorHeight) {
            this.isScrolling = true;
        } else {
            this.isScrolling = false;
        }
        
        this.responseTime = performance.now() - startTime;
    }
}

class HistoryManager {
    constructor(maxHistorySize = 50) {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = maxHistorySize;
    }
    
    recordAction(action) {
        if (!action || !action.type) return;
        
        const record = {
            id: `action_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            type: action.type,
            timestamp: Date.now(),
            data: action.data || {}
        };
        
        this.undoStack.push(record);
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }
        this.redoStack = [];
    }
    
    undo() {
        if (this.undoStack.length === 0) return null;
        const action = this.undoStack.pop();
        this.redoStack.push(action);
        return action;
    }
    
    redo() {
        if (this.redoStack.length === 0) return null;
        const action = this.redoStack.pop();
        this.undoStack.push(action);
        return action;
    }
}

describe('性能测试', () => {
    describe('ModalViewer 动画性能', () => {
        test('缩放动画应该保持 30+ FPS', async () => {
            const modal = new ModalViewer();
            let frameCount = 0;
            const startTime = performance.now();
            const duration = 1000; // 1 秒
            
            // 模拟连续缩放动画
            const animate = () => {
                return new Promise((resolve) => {
                    const frame = () => {
                        if (performance.now() - startTime < duration) {
                            frameCount++;
                            modal.zoomTo(1.0 + Math.sin(frameCount * 0.1) * 0.5, 0, 0);
                            requestAnimationFrame(frame);
                        } else {
                            resolve();
                        }
                    };
                    requestAnimationFrame(frame);
                });
            };
            
            await animate();
            
            const endTime = performance.now();
            const actualDuration = (endTime - startTime) / 1000;
            const fps = frameCount / actualDuration;
            
            // 验证 FPS 不低于 30
            expect(fps).toBeGreaterThan(30);
        }, 10000);
        
        test('拖拽操作应该流畅（使用 requestAnimationFrame）', async () => {
            const modal = new ModalViewer();
            const dragCount = 60; // 模拟 60 次拖拽
            const startTime = performance.now();
            
            // 模拟连续拖拽
            for (let i = 0; i < dragCount; i++) {
                await modal.simulateDrag(1, 1);
            }
            
            const endTime = performance.now();
            const duration = endTime - startTime;
            const avgFrameTime = duration / dragCount;
            
            // 验证平均帧时间小于 33ms（约 30 FPS）
            expect(avgFrameTime).toBeLessThan(33);
            expect(modal.frameCount).toBe(dragCount);
        });
    });
    
    describe('ScrollSensor 响应时间', () => {
        test('感应滚动响应时间应该小于 50ms', () => {
            const sensor = new ScrollSensor();
            
            // 模拟多次鼠标移动
            const iterations = 100;
            const responseTimes = [];
            
            for (let i = 0; i < iterations; i++) {
                const event = new MouseEvent('mousemove', {
                    clientY: Math.random() * 800
                });
                
                sensor.handleMouseMove(event);
                responseTimes.push(sensor.responseTime);
            }
            
            // 计算平均响应时间
            const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
            
            // 验证平均响应时间小于 50ms
            expect(avgResponseTime).toBeLessThan(50);
            
            // 验证最大响应时间小于 100ms
            const maxResponseTime = Math.max(...responseTimes);
            expect(maxResponseTime).toBeLessThan(100);
        });
        
        test('感应滚动配置更新应该即时生效', () => {
            const sensor = new ScrollSensor({ scrollSpeed: 5, sensorHeight: 100 });
            
            const startTime = performance.now();
            
            // 更新配置
            sensor.scrollSpeed = 8;
            sensor.sensorHeight = 150;
            
            const updateTime = performance.now() - startTime;
            
            // 验证配置更新时间小于 1ms
            expect(updateTime).toBeLessThan(1);
            expect(sensor.scrollSpeed).toBe(8);
            expect(sensor.sensorHeight).toBe(150);
        });
    });
    
    describe('HistoryManager 操作性能', () => {
        test('撤销操作响应时间应该小于 100ms', () => {
            const history = new HistoryManager();
            
            // 添加 50 个操作
            for (let i = 0; i < 50; i++) {
                history.recordAction({
                    type: 'delete_image',
                    data: { imageId: `image_${i}` }
                });
            }
            
            // 测试撤销性能
            const startTime = performance.now();
            history.undo();
            const undoTime = performance.now() - startTime;
            
            // 验证撤销时间小于 100ms
            expect(undoTime).toBeLessThan(100);
        });
        
        test('重做操作响应时间应该小于 100ms', () => {
            const history = new HistoryManager();
            
            // 添加并撤销操作
            history.recordAction({
                type: 'delete_image',
                data: { imageId: 'image_1' }
            });
            history.undo();
            
            // 测试重做性能
            const startTime = performance.now();
            history.redo();
            const redoTime = performance.now() - startTime;
            
            // 验证重做时间小于 100ms
            expect(redoTime).toBeLessThan(100);
        });
        
        test('批量操作记录性能', () => {
            const history = new HistoryManager();
            const operationCount = 1000;
            
            const startTime = performance.now();
            
            // 批量记录操作
            for (let i = 0; i < operationCount; i++) {
                history.recordAction({
                    type: 'delete_image',
                    data: { imageId: `image_${i}` }
                });
            }
            
            const endTime = performance.now();
            const totalTime = endTime - startTime;
            const avgTime = totalTime / operationCount;
            
            // 验证平均每个操作时间小于 1ms
            expect(avgTime).toBeLessThan(1);
            
            // 验证总时间小于 1 秒
            expect(totalTime).toBeLessThan(1000);
        });
    });
    
    describe('内存使用优化', () => {
        test('历史栈应该正确限制大小以避免内存泄漏', () => {
            const maxSize = 50;
            const history = new HistoryManager(maxSize);
            
            // 添加大量操作
            for (let i = 0; i < 1000; i++) {
                history.recordAction({
                    type: 'delete_image',
                    data: { imageId: `image_${i}`, largeData: new Array(1000).fill('x') }
                });
            }
            
            // 验证栈大小被正确限制
            expect(history.undoStack.length).toBe(maxSize);
            
            // 验证最早的记录被删除
            const firstAction = history.undoStack[0];
            expect(firstAction.data.imageId).toBe('image_950');
        });
        
        test('缩放操作不应该累积内存', () => {
            const modal = new ModalViewer();
            
            // 执行大量缩放操作
            for (let i = 0; i < 1000; i++) {
                modal.zoomTo(1.0 + Math.random(), 0, 0);
            }
            
            // 验证变换对象结构保持简单
            expect(Object.keys(modal.transform).length).toBe(3);
            expect(modal.transform).toHaveProperty('scale');
            expect(modal.transform).toHaveProperty('translateX');
            expect(modal.transform).toHaveProperty('translateY');
        });
    });
    
    describe('并发操作性能', () => {
        test('同时处理多个快捷键应该不影响性能', () => {
            const history = new HistoryManager();
            const operations = [];
            
            const startTime = performance.now();
            
            // 模拟并发操作
            for (let i = 0; i < 100; i++) {
                operations.push(
                    Promise.resolve().then(() => {
                        history.recordAction({
                            type: 'delete_image',
                            data: { imageId: `image_${i}` }
                        });
                    })
                );
            }
            
            return Promise.all(operations).then(() => {
                const endTime = performance.now();
                const totalTime = endTime - startTime;
                
                // 验证总时间小于 100ms
                expect(totalTime).toBeLessThan(100);
                
                // 验证所有操作都被记录（受栈大小限制）
                expect(history.undoStack.length).toBeGreaterThan(0);
            });
        });
    });
});

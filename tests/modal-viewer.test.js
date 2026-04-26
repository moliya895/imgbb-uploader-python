/**
 * ModalViewer 单元测试
 * 测试边界条件和错误处理
 */

import { describe, test, expect, beforeEach } from '@jest/globals';

// 模拟 ModalViewer 类
class ModalViewer {
    constructor(options = {}) {
        this.container = null;
        this.imageElement = null;
        this.currentImage = null;
        this.imageList = [];
        this.currentIndex = 0;
        
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        
        this.isDragging = false;
        this.isDraggingEnabled = false;
        
        this.config = {
            minScale: 0.1,
            maxScale: 5.0,
            zoomStep: 0.1,
            resetOnDoubleClick: true,
            enableDrag: true,
            enableZoom: true,
            ...options
        };
    }
    
    show(imageData, imageList = [], currentIndex = 0) {
        if (!imageData) return;
        
        this.currentImage = imageData;
        this.imageList = imageList;
        this.currentIndex = currentIndex;
        this.resetTransform();
    }
    
    resetTransform() {
        this.transform = {
            scale: 1.0,
            translateX: 0,
            translateY: 0
        };
        this.toggleDragging(false);
    }
    
    zoomTo(scale, centerX, centerY) {
        if (!this.config.enableZoom) return;
        
        scale = Math.max(this.config.minScale, Math.min(this.config.maxScale, scale));
        
        const oldScale = this.transform.scale;
        const scaleRatio = scale / oldScale;
        
        if (centerX !== undefined && centerY !== undefined) {
            this.transform.translateX = centerX - (centerX - this.transform.translateX) * scaleRatio;
            this.transform.translateY = centerY - (centerY - this.transform.translateY) * scaleRatio;
        }
        
        this.transform.scale = scale;
        this.toggleDragging(scale > 1.0);
    }
    
    toggleDragging(enabled) {
        this.isDraggingEnabled = enabled && this.config.enableDrag;
        
        if (!this.isDraggingEnabled) {
            this.transform.translateX = 0;
            this.transform.translateY = 0;
        }
    }
    
    nextImage() {
        if (this.imageList.length === 0) return;
        this.currentIndex = (this.currentIndex + 1) % this.imageList.length;
    }
    
    previousImage() {
        if (this.imageList.length === 0) return;
        this.currentIndex = (this.currentIndex - 1 + this.imageList.length) % this.imageList.length;
    }
}

describe('ModalViewer 单元测试 - 边界条件', () => {
    let modal;
    
    beforeEach(() => {
        modal = new ModalViewer();
    });
    
    describe('空图片列表处理', () => {
        test('空图片列表时导航应该无效果', () => {
            modal.show(null, [], 0);
            
            modal.nextImage();
            expect(modal.currentIndex).toBe(0);
            
            modal.previousImage();
            expect(modal.currentIndex).toBe(0);
        });
        
        test('单张图片时导航应该保持在当前图片', () => {
            const imageList = [{ url: 'test.jpg' }];
            modal.show(imageList[0], imageList, 0);
            
            modal.nextImage();
            expect(modal.currentIndex).toBe(0);
            
            modal.previousImage();
            expect(modal.currentIndex).toBe(0);
        });
    });
    
    describe('缩放边界条件', () => {
        test('缩放不应超过最大值', () => {
            modal.zoomTo(10.0, 0, 0);
            expect(modal.transform.scale).toBe(modal.config.maxScale);
        });
        
        test('缩放不应低于最小值', () => {
            modal.zoomTo(0.01, 0, 0);
            expect(modal.transform.scale).toBe(modal.config.minScale);
        });
        
        test('缩放为 0 应该设置为最小值', () => {
            modal.zoomTo(0, 0, 0);
            expect(modal.transform.scale).toBe(modal.config.minScale);
        });
        
        test('负数缩放应该设置为最小值', () => {
            modal.zoomTo(-1.5, 0, 0);
            expect(modal.transform.scale).toBe(modal.config.minScale);
        });
    });
    
    describe('拖拽状态控制', () => {
        test('缩放为 1.0 时应禁用拖拽', () => {
            modal.zoomTo(1.0, 0, 0);
            expect(modal.isDraggingEnabled).toBe(false);
        });
        
        test('缩放小于 1.0 时应禁用拖拽', () => {
            modal.zoomTo(0.5, 0, 0);
            expect(modal.isDraggingEnabled).toBe(false);
        });
        
        test('缩放大于 1.0 时应启用拖拽', () => {
            modal.zoomTo(1.5, 0, 0);
            expect(modal.isDraggingEnabled).toBe(true);
        });
        
        test('禁用拖拽时应重置位置', () => {
            modal.transform.translateX = 100;
            modal.transform.translateY = 100;
            modal.toggleDragging(false);
            
            expect(modal.transform.translateX).toBe(0);
            expect(modal.transform.translateY).toBe(0);
        });
    });
    
    describe('配置选项', () => {
        test('禁用缩放时 zoomTo 应该无效', () => {
            const modal = new ModalViewer({ enableZoom: false });
            modal.zoomTo(2.0, 0, 0);
            expect(modal.transform.scale).toBe(1.0);
        });
        
        test('禁用拖拽时 toggleDragging 应该无效', () => {
            const modal = new ModalViewer({ enableDrag: false });
            modal.toggleDragging(true);
            expect(modal.isDraggingEnabled).toBe(false);
        });
    });
    
    describe('错误处理', () => {
        test('show 方法传入 null 应该不抛出错误', () => {
            expect(() => modal.show(null)).not.toThrow();
        });
        
        test('show 方法传入 undefined 应该不抛出错误', () => {
            expect(() => modal.show(undefined)).not.toThrow();
        });
        
        test('zoomTo 传入 NaN 应该不抛出错误', () => {
            expect(() => modal.zoomTo(NaN, 0, 0)).not.toThrow();
            // NaN 会被 Math.max/Math.min 处理，结果仍然是 NaN
            // 实际实现中应该添加 NaN 检查
        });
    });
});

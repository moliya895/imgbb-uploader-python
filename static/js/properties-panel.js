/**
 * PropertiesPanel - 属性面板组件
 * 
 * 功能：
 * - 显示图片基本信息（文件名、大小、尺寸、日期）
 * - 显示 EXIF 数据（相机型号、拍摄参数等）
 * - 支持编辑描述和标签
 * - 保存元数据到 localStorage
 */

class PropertiesPanel {
    constructor() {
        // 面板元素
        this.panel = null;
        
        // 当前图片
        this.currentImage = null;
        
        // 元数据存储
        this.metadataStore = null;
        
        // EXIF 读取器
        this.exifReader = null;
        
        // 初始化
        this.init();
    }
    
    /**
     * 初始化
     */
    init() {
        // 创建面板
        this.createPanel();
        
        // 初始化元数据存储
        this.metadataStore = new MetadataStore();
    }
    
    /**
     * 创建面板
     */
    createPanel() {
        // 检查是否已存在
        let panel = document.getElementById('properties-panel');
        if (!panel) {
            panel = document.createElement('div');
            panel.id = 'properties-panel';
            panel.className = 'properties-panel';
            panel.innerHTML = `
                <div class="panel-backdrop"></div>
                <div class="panel-container">
                    <div class="panel-header">
                        <h3>图片属性</h3>
                        <button class="panel-close" aria-label="关闭">&times;</button>
                    </div>
                    
                    <div class="panel-content">
                        <!-- 基本信息 -->
                        <section class="basic-info">
                            <h4>基本信息</h4>
                            <div class="info-item">
                                <label>文件名：</label>
                                <span class="filename"></span>
                            </div>
                            <div class="info-item">
                                <label>文件大小：</label>
                                <span class="filesize"></span>
                            </div>
                            <div class="info-item">
                                <label>图片尺寸：</label>
                                <span class="dimensions"></span>
                            </div>
                            <div class="info-item">
                                <label>上传日期：</label>
                                <span class="upload-date"></span>
                            </div>
                        </section>
                        
                        <!-- EXIF 数据 -->
                        <section class="exif-data">
                            <h4>EXIF 数据</h4>
                            <div class="exif-content">
                                <p class="no-exif">无 EXIF 数据</p>
                            </div>
                        </section>
                        
                        <!-- 可编辑信息 -->
                        <section class="editable-info">
                            <h4>描述和标签</h4>
                            <div class="description-editor">
                                <label>描述：</label>
                                <textarea class="description-input" placeholder="添加图片描述..." rows="3"></textarea>
                            </div>
                            <div class="tags-editor">
                                <label>标签：</label>
                                <div class="tags-container"></div>
                                <input type="text" class="tag-input" placeholder="添加标签，按回车或逗号确认">
                            </div>
                        </section>
                    </div>
                </div>
            `;
            document.body.appendChild(panel);
            
            // 绑定事件
            this.bindEvents(panel);
        }
        
        this.panel = panel;
    }
    
    /**
     * 绑定事件
     * @param {HTMLElement} panel - 面板元素
     */
    bindEvents(panel) {
        // 关闭按钮
        const closeBtn = panel.querySelector('.panel-close');
        const backdrop = panel.querySelector('.panel-backdrop');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hide());
        }
        if (backdrop) {
            backdrop.addEventListener('click', () => this.hide());
        }
        
        // 描述输入框
        const descInput = panel.querySelector('.description-input');
        if (descInput) {
            descInput.addEventListener('blur', () => this.saveDescription());
            descInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.saveDescription();
                }
            });
        }
        
        // 标签输入框
        const tagInput = panel.querySelector('.tag-input');
        if (tagInput) {
            tagInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    this.addTag();
                }
            });
        }
    }
    
    /**
     * 显示属性面板
     * @param {Object} imageData - 图片数据
     */
    show(imageData) {
        if (!imageData) return;
        
        this.currentImage = imageData;
        
        // 更新基本信息
        this.updateBasicInfo(imageData);
        
        // 更新 EXIF 数据
        this.updateEXIFData(imageData);
        
        // 更新可编辑信息
        this.updateEditableInfo(imageData);
        
        // 显示面板
        if (this.panel) {
            this.panel.classList.add('active');
        }
    }
    
    /**
     * 隐藏属性面板
     */
    hide() {
        if (this.panel) {
            this.panel.classList.remove('active');
        }
        
        this.currentImage = null;
    }
    
    /**
     * 更新基本信息
     * @param {Object} imageData - 图片数据
     */
    updateBasicInfo(imageData) {
        if (!this.panel) return;
        
        // 文件名
        const filename = this.panel.querySelector('.filename');
        if (filename) {
            filename.textContent = imageData.title || imageData.name || '未知';
        }
        
        // 文件大小
        const filesize = this.panel.querySelector('.filesize');
        if (filesize) {
            const size = imageData.size || 0;
            filesize.textContent = this.formatFileSize(size);
        }
        
        // 图片尺寸
        const dimensions = this.panel.querySelector('.dimensions');
        if (dimensions) {
            const width = imageData.width || 0;
            const height = imageData.height || 0;
            dimensions.textContent = `${width} × ${height} 像素`;
        }
        
        // 上传日期
        const uploadDate = this.panel.querySelector('.upload-date');
        if (uploadDate) {
            const date = imageData.datetime || imageData.created_at || Date.now();
            uploadDate.textContent = this.formatDate(date);
        }
    }
    
    /**
     * 更新 EXIF 数据
     * @param {Object} imageData - 图片数据
     */
    updateEXIFData(imageData) {
        if (!this.panel) return;
        
        const exifContent = this.panel.querySelector('.exif-content');
        if (!exifContent) return;
        
        // 检查是否有 EXIF 数据
        const exifData = imageData.exif || null;
        
        if (!exifData || Object.keys(exifData).length === 0) {
            exifContent.innerHTML = '<p class="no-exif">无 EXIF 数据</p>';
            return;
        }
        
        // 显示 EXIF 数据
        let html = '<div class="exif-items">';
        
        if (exifData.camera) {
            html += `<div class="exif-item"><label>相机型号：</label><span>${exifData.camera}</span></div>`;
        }
        if (exifData.dateTime) {
            html += `<div class="exif-item"><label>拍摄时间：</label><span>${exifData.dateTime}</span></div>`;
        }
        if (exifData.exposureTime) {
            html += `<div class="exif-item"><label>曝光时间：</label><span>${exifData.exposureTime}</span></div>`;
        }
        if (exifData.fNumber) {
            html += `<div class="exif-item"><label>光圈值：</label><span>f/${exifData.fNumber}</span></div>`;
        }
        if (exifData.iso) {
            html += `<div class="exif-item"><label>ISO：</label><span>${exifData.iso}</span></div>`;
        }
        if (exifData.focalLength) {
            html += `<div class="exif-item"><label>焦距：</label><span>${exifData.focalLength}mm</span></div>`;
        }
        
        html += '</div>';
        exifContent.innerHTML = html;
    }
    
    /**
     * 更新可编辑信息
     * @param {Object} imageData - 图片数据
     */
    updateEditableInfo(imageData) {
        if (!this.panel) return;
        
        const imageId = imageData.id || imageData.image_id;
        const metadata = this.metadataStore.get(imageId) || {};
        
        // 描述
        const descInput = this.panel.querySelector('.description-input');
        if (descInput) {
            descInput.value = metadata.description || '';
        }
        
        // 标签
        const tagsContainer = this.panel.querySelector('.tags-container');
        if (tagsContainer) {
            tagsContainer.innerHTML = '';
            const tags = metadata.tags || [];
            tags.forEach(tag => {
                this.renderTag(tag);
            });
        }
    }
    
    /**
     * 保存描述
     */
    saveDescription() {
        if (!this.currentImage || !this.panel) return;
        
        const descInput = this.panel.querySelector('.description-input');
        if (!descInput) return;
        
        const imageId = this.currentImage.id || this.currentImage.image_id;
        const description = descInput.value.trim();
        
        // 获取现有元数据
        const metadata = this.metadataStore.get(imageId) || {};
        const oldDescription = metadata.description || '';
        
        // 保存新描述
        metadata.description = description;
        this.metadataStore.set(imageId, metadata);
        
        // 触发事件（用于历史记录）
        this.emit('descriptionChanged', {
            imageId,
            oldValue: oldDescription,
            newValue: description
        });
    }
    
    /**
     * 添加标签
     */
    addTag() {
        if (!this.currentImage || !this.panel) return;
        
        const tagInput = this.panel.querySelector('.tag-input');
        if (!tagInput) return;
        
        const tag = tagInput.value.trim().replace(/,/g, '');
        if (!tag) return;
        
        const imageId = this.currentImage.id || this.currentImage.image_id;
        
        // 获取现有元数据
        const metadata = this.metadataStore.get(imageId) || {};
        const tags = metadata.tags || [];
        
        // 检查是否已存在
        if (tags.includes(tag)) {
            tagInput.value = '';
            return;
        }
        
        // 添加标签
        tags.push(tag);
        metadata.tags = tags;
        this.metadataStore.set(imageId, metadata);
        
        // 渲染标签
        this.renderTag(tag);
        
        // 清空输入框
        tagInput.value = '';
        
        // 触发事件（用于历史记录）
        this.emit('tagAdded', {
            imageId,
            tag
        });
    }
    
    /**
     * 删除标签
     * @param {string} tag - 标签
     */
    removeTag(tag) {
        if (!this.currentImage) return;
        
        const imageId = this.currentImage.id || this.currentImage.image_id;
        
        // 获取现有元数据
        const metadata = this.metadataStore.get(imageId) || {};
        const tags = metadata.tags || [];
        
        // 删除标签
        const index = tags.indexOf(tag);
        if (index > -1) {
            tags.splice(index, 1);
            metadata.tags = tags;
            this.metadataStore.set(imageId, metadata);
            
            // 触发事件（用于历史记录）
            this.emit('tagRemoved', {
                imageId,
                tag
            });
        }
    }
    
    /**
     * 渲染标签
     * @param {string} tag - 标签
     */
    renderTag(tag) {
        if (!this.panel) return;
        
        const tagsContainer = this.panel.querySelector('.tags-container');
        if (!tagsContainer) return;
        
        const tagElement = document.createElement('span');
        tagElement.className = 'tag';
        tagElement.innerHTML = `
            ${tag}
            <button class="tag-remove" aria-label="删除标签">&times;</button>
        `;
        
        // 绑定删除事件
        const removeBtn = tagElement.querySelector('.tag-remove');
        if (removeBtn) {
            removeBtn.addEventListener('click', () => {
                tagElement.remove();
                this.removeTag(tag);
            });
        }
        
        tagsContainer.appendChild(tagElement);
    }
    
    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的大小
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    /**
     * 格式化日期
     * @param {number|string} date - 日期
     * @returns {string} 格式化后的日期
     */
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
    
    /**
     * 触发事件
     * @param {string} event - 事件名称
     * @param {*} data - 事件数据
     */
    emit(event, data) {
        const customEvent = new CustomEvent(`properties-panel:${event}`, {
            detail: data
        });
        document.dispatchEvent(customEvent);
    }
}

/**
 * MetadataStore - 元数据存储
 * 使用 localStorage 存储图片元数据
 */
class MetadataStore {
    constructor() {
        this.prefix = 'image_metadata_';
    }
    
    /**
     * 获取元数据
     * @param {string} imageId - 图片 ID
     * @returns {Object|null} 元数据
     */
    get(imageId) {
        try {
            const key = this.prefix + imageId;
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to get metadata:', error);
            return null;
        }
    }
    
    /**
     * 保存元数据
     * @param {string} imageId - 图片 ID
     * @param {Object} metadata - 元数据
     */
    set(imageId, metadata) {
        try {
            const key = this.prefix + imageId;
            metadata.lastModified = Date.now();
            localStorage.setItem(key, JSON.stringify(metadata));
        } catch (error) {
            console.error('Failed to set metadata:', error);
        }
    }
    
    /**
     * 删除元数据
     * @param {string} imageId - 图片 ID
     */
    remove(imageId) {
        try {
            const key = this.prefix + imageId;
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Failed to remove metadata:', error);
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PropertiesPanel, MetadataStore };
}

/**
 * 上传管理模块
 * 
 * 负责文件选择、拖拽上传、进度显示和结果展示
 */

class UploadManager {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.selectedFiles = [];
        this.uploading = false;
        this.failedUploads = []; // 失败的上传记录
        this.retryAttempts = 3; // 最大重试次数
        this.retryDelay = 2000; // 重试延迟（毫秒）
    }

    /**
     * 初始化上传管理器
     */
    init() {
        this.bindEvents();
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        console.log('绑定上传事件...');
        
        // 文件选择
        const fileInput = document.getElementById('file-input');
        console.log('文件输入元素:', fileInput);
        
        if (fileInput) {
            // 确保文件输入支持多选
            fileInput.setAttribute('multiple', 'multiple');
            
            fileInput.addEventListener('change', (e) => {
                console.log('文件选择事件触发:', e.target.files);
                this.handleFileSelect(e.target.files);
            });
        }

        // 选择文件按钮
        const selectBtn = document.getElementById('select-files-btn');
        console.log('选择文件按钮:', selectBtn);
        
        if (selectBtn) {
            selectBtn.addEventListener('click', () => {
                console.log('选择文件按钮被点击');
                if (fileInput) {
                    console.log('触发文件输入点击');
                    fileInput.click();
                } else {
                    console.error('文件输入元素不存在！');
                }
            });
        } else {
            console.error('选择文件按钮不存在！');
        }

        // 上传按钮
        const uploadBtn = document.getElementById('upload-btn');
        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => {
                this.startUpload();
            });
        }

        // 清空按钮
        const clearBtn = document.getElementById('clear-files-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearFiles();
            });
        }

        // 重试按钮
        const retryBtn = document.getElementById('retry-failed-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => {
                this.retryFailedUploads();
            });
        }

        // 拖拽上传
        const dropZone = document.getElementById('drop-zone');
        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('drag-over');
            });

            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('drag-over');
            });

            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('drag-over');
                this.handleFileSelect(e.dataTransfer.files);
            });
        }
        
        console.log('上传事件绑定完成');
    }

    /**
     * 处理文件选择
     * @param {FileList} files - 文件列表
     */
    handleFileSelect(files) {
        const fileArray = Array.from(files);

        // 验证文件
        const validFiles = fileArray.filter(file => {
            // 检查文件类型
            if (!file.type.startsWith('image/')) {
                this.showError(`文件 "${file.name}" 不是图片格式`);
                return false;
            }

            // 检查文件大小（32MB）
            if (file.size > 32 * 1024 * 1024) {
                this.showError(`文件 "${file.name}" 超过 32MB 限制`);
                return false;
            }

            return true;
        });

        // 添加到选中文件列表
        this.selectedFiles = [...this.selectedFiles, ...validFiles];

        // 限制最多 10 个文件
        if (this.selectedFiles.length > 10) {
            this.showError('最多只能选择 10 个文件');
            this.selectedFiles = this.selectedFiles.slice(0, 10);
        }

        this.renderFileList();
    }

    /**
     * 渲染文件列表
     */
    renderFileList() {
        const container = document.getElementById('file-list');
        if (!container) return;

        if (this.selectedFiles.length === 0) {
            container.innerHTML = '<div class="empty-state">未选择文件</div>';
            return;
        }

        container.innerHTML = this.selectedFiles.map((file, index) => `
            <div class="file-item" data-index="${index}">
                <div class="file-info">
                    <div class="file-name">${this.escapeHtml(file.name)}</div>
                    <div class="file-size">${this.formatFileSize(file.size)}</div>
                </div>
                <button class="btn-icon remove-file-btn" data-index="${index}" title="移除">
                    <i class="icon-remove">❌</i>
                </button>
            </div>
        `).join('');

        // 绑定移除按钮事件
        container.querySelectorAll('.remove-file-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.getAttribute('data-index'));
                this.removeFile(index);
            });
        });

        // 更新按钮状态
        this.updateButtons();
    }

    /**
     * 移除文件
     * @param {number} index - 文件索引
     */
    removeFile(index) {
        this.selectedFiles.splice(index, 1);
        this.renderFileList();
    }

    /**
     * 清空文件列表
     */
    clearFiles() {
        this.selectedFiles = [];
        this.renderFileList();

        // 清空文件输入
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.value = '';
        }
    }

    /**
     * 开始上传
     */
    async startUpload() {
        if (this.selectedFiles.length === 0) {
            this.showError('请先选择文件');
            return;
        }

        // 获取相册名称
        const albumInput = document.getElementById('album-name-input');
        const albumName = albumInput?.value.trim();

        if (!albumName) {
            this.showError('请输入相册名称');
            return;
        }

        this.uploading = true;
        this.failedUploads = []; // 清空失败记录
        this.updateButtons();
        this.showProgress();

        try {
            let result;

            if (this.selectedFiles.length === 1) {
                // 单张上传（带重试）
                result = await this.uploadWithRetry(this.selectedFiles[0], albumName);
                if (result.success) {
                    this.showSuccess('上传成功！');
                } else {
                    this.showError('上传失败: ' + result.error);
                }
            } else {
                // 批量上传（带重试）
                result = await this.uploadBatchWithRetry(this.selectedFiles, albumName);
                this.showUploadResults(result);
            }

            // 如果所有上传都成功，清空文件列表
            if (this.failedUploads.length === 0) {
                this.clearFiles();
            } else {
                // 显示重试按钮
                this.showRetryButton();
            }

            // 刷新相册列表
            if (window.albumManager) {
                await window.albumManager.loadAlbums();
            }

            // 如果当前选中的相册是上传目标，刷新图片列表
            if (window.imageManager) {
                await window.imageManager.loadImages();
            }

        } catch (error) {
            console.error('上传失败:', error);
            this.showError('上传失败: ' + error.message);
        } finally {
            this.uploading = false;
            this.updateButtons();
            this.hideProgress();
        }
    }

    /**
     * 单个文件上传（带重试）
     * @param {File} file - 文件对象
     * @param {string} albumName - 相册名称
     * @param {number} attempt - 当前尝试次数
     * @returns {Promise<Object>} 上传结果
     */
    async uploadWithRetry(file, albumName, attempt = 1) {
        try {
            const result = await this.apiClient.uploadImage(file, albumName);
            return { success: true, data: result };
        } catch (error) {
            console.error(`上传失败 (尝试 ${attempt}/${this.retryAttempts}):`, error);
            
            if (attempt < this.retryAttempts) {
                // 等待后重试
                await this.delay(this.retryDelay);
                return await this.uploadWithRetry(file, albumName, attempt + 1);
            } else {
                // 记录失败
                this.failedUploads.push({ file, albumName, error: error.message });
                return { success: false, error: error.message };
            }
        }
    }

    /**
     * 批量上传（带重试）
     * @param {Array<File>} files - 文件列表
     * @param {string} albumName - 相册名称
     * @returns {Promise<Object>} 上传结果
     */
    async uploadBatchWithRetry(files, albumName) {
        const results = {
            succeeded: 0,
            failed: 0,
            results: []
        };

        for (const file of files) {
            const result = await this.uploadWithRetry(file, albumName);
            
            if (result.success) {
                results.succeeded++;
                results.results.push({
                    file_name: file.name,
                    success: true
                });
            } else {
                results.failed++;
                results.results.push({
                    file_name: file.name,
                    success: false,
                    error: result.error
                });
            }
        }

        return { data: results };
    }

    /**
     * 重试失败的上传
     */
    async retryFailedUploads() {
        if (this.failedUploads.length === 0) {
            this.showError('没有失败的上传需要重试');
            return;
        }

        const failedCopy = [...this.failedUploads];
        this.failedUploads = [];
        
        this.uploading = true;
        this.updateButtons();
        this.showProgress();

        try {
            let succeeded = 0;
            let failed = 0;

            for (const { file, albumName } of failedCopy) {
                const result = await this.uploadWithRetry(file, albumName);
                if (result.success) {
                    succeeded++;
                } else {
                    failed++;
                }
            }

            if (failed === 0) {
                this.showSuccess(`重试成功！已上传 ${succeeded} 个文件`);
                this.clearFiles();
                this.hideRetryButton();
            } else {
                this.showError(`重试完成：成功 ${succeeded} 个，失败 ${failed} 个`);
                this.showRetryButton();
            }

            // 刷新相册列表
            if (window.albumManager) {
                await window.albumManager.loadAlbums();
            }

        } catch (error) {
            console.error('重试失败:', error);
            this.showError('重试失败: ' + error.message);
        } finally {
            this.uploading = false;
            this.updateButtons();
            this.hideProgress();
        }
    }

    /**
     * 延迟函数
     * @param {number} ms - 延迟毫秒数
     * @returns {Promise}
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * 显示重试按钮
     */
    showRetryButton() {
        const retryBtn = document.getElementById('retry-failed-btn');
        if (retryBtn) {
            retryBtn.style.display = 'inline-block';
            retryBtn.textContent = `重试失败的上传 (${this.failedUploads.length})`;
        }
    }

    /**
     * 隐藏重试按钮
     */
    hideRetryButton() {
        const retryBtn = document.getElementById('retry-failed-btn');
        if (retryBtn) {
            retryBtn.style.display = 'none';
        }
    }

    /**
     * 显示批量上传结果
     * @param {Object} data - 上传结果数据
     */
    showUploadResults(data) {
        const message = `上传完成！\n\n成功: ${data.succeeded} 个\n失败: ${data.failed} 个`;
        
        if (data.failed > 0) {
            const failedFiles = data.results
                .filter(r => !r.success)
                .map(r => `${r.file_name}: ${r.error}`)
                .join('\n');
            
            alert(message + '\n\n失败的文件:\n' + failedFiles);
            console.error('上传失败的文件:\n', failedFiles);
        } else {
            alert(message);
        }
    }

    /**
     * 更新按钮状态
     */
    updateButtons() {
        const uploadBtn = document.getElementById('upload-btn');
        const clearBtn = document.getElementById('clear-files-btn');
        const retryBtn = document.getElementById('retry-failed-btn');

        if (uploadBtn) {
            uploadBtn.disabled = this.uploading || this.selectedFiles.length === 0;
            uploadBtn.textContent = this.uploading ? '上传中...' : '开始上传';
        }

        if (clearBtn) {
            clearBtn.disabled = this.uploading || this.selectedFiles.length === 0;
        }

        if (retryBtn) {
            retryBtn.disabled = this.uploading;
        }
    }

    /**
     * 显示上传进度
     */
    showProgress() {
        const progress = document.getElementById('upload-progress');
        if (progress) {
            progress.style.display = 'block';
        }
    }

    /**
     * 隐藏上传进度
     */
    hideProgress() {
        const progress = document.getElementById('upload-progress');
        if (progress) {
            progress.style.display = 'none';
        }
    }

    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的大小
     */
    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }

    /**
     * 转义 HTML 特殊字符
     * @param {string} text - 文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 显示成功消息
     * @param {string} message - 消息内容
     */
    showSuccess(message) {
        alert(message);
    }

    /**
     * 显示错误消息
     * @param {string} message - 消息内容
     */
    showError(message) {
        alert('错误: ' + message);
    }
}

// 创建全局上传管理器实例
let uploadManager;

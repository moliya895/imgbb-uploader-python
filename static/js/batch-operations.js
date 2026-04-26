/**
 * BatchOperations - 批量操作管理器
 * 
 * 负责处理批量删除、复制、移动操作
 * 支持进度显示、错误处理和部分失败处理
 */

class BatchOperations {
    /**
     * 构造函数
     * @param {APIClient} apiClient - API 客户端实例
     * @param {SelectionManager} selectionManager - 选择管理器实例
     */
    constructor(apiClient, selectionManager) {
        this.apiClient = apiClient;
        this.selectionManager = selectionManager;
        this.MAX_BATCH_SIZE = 100; // 最大批量操作数量
        this.progressDialog = null; // 进度对话框引用
        this.currentOperation = null; // 当前操作类型
    }

    /**
     * 批量删除图片
     * @param {Array<number>} imageIds - 图片 ID 列表
     * @returns {Promise<Object>} 操作结果
     */
    async batchDelete(imageIds) {
        // 验证参数
        if (!imageIds || imageIds.length === 0) {
            throw new Error('请至少选择一张图片');
        }

        if (imageIds.length > this.MAX_BATCH_SIZE) {
            throw new Error(`单次批量操作不能超过 ${this.MAX_BATCH_SIZE} 张图片`);
        }

        // 显示确认对话框
        const confirmed = await this.showConfirmDialog('delete', imageIds.length);
        if (!confirmed) {
            return { cancelled: true };
        }

        try {
            // 显示进度对话框
            this.showProgressDialog('delete', imageIds.length);

            // 调用后端 API
            const response = await this.apiClient.request('POST', '/images/batch/delete', {
                image_ids: imageIds
            });

            // 关闭进度对话框
            this.closeProgressDialog();

            // 处理结果
            if (response && response.failed && response.failed.length > 0) {
                this.handlePartialFailure(response, 'delete');
            } else if (response && response.success) {
                this.showSuccessMessage(`成功删除 ${response.success.length} 张图片`);
            }

            // 清空选中状态
            this.selectionManager.clearSelection();

            // 触发刷新事件
            this.triggerRefreshEvent();

            return response;
        } catch (error) {
            this.closeProgressDialog();
            this.showErrorMessage('批量删除失败: ' + error.message);
            throw error;
        }
    }

    /**
     * 批量复制图片到目标相册
     * @param {Array<number>} imageIds - 图片 ID 列表
     * @param {number} targetAlbumId - 目标相册 ID（可选，如果不提供则显示选择对话框）
     * @returns {Promise<Object>} 操作结果
     */
    async batchCopy(imageIds, targetAlbumId = null) {
        // 验证参数
        if (!imageIds || imageIds.length === 0) {
            throw new Error('请至少选择一张图片');
        }

        if (imageIds.length > this.MAX_BATCH_SIZE) {
            throw new Error(`单次批量操作不能超过 ${this.MAX_BATCH_SIZE} 张图片`);
        }

        // 如果没有提供目标相册 ID，显示选择对话框
        if (!targetAlbumId) {
            const currentAlbumId = this.getCurrentAlbumId();
            targetAlbumId = await this.showAlbumSelector(currentAlbumId);
            if (!targetAlbumId) {
                return { cancelled: true };
            }
        }

        try {
            // 显示进度对话框
            this.showProgressDialog('copy', imageIds.length);

            // 调用后端 API
            const response = await this.apiClient.request('POST', '/images/batch/copy', {
                image_ids: imageIds,
                target_album_id: targetAlbumId
            });

            // 关闭进度对话框
            this.closeProgressDialog();

            // 处理结果
            if (response.failed && response.failed.length > 0) {
                this.handlePartialFailure(response, 'copy');
            } else {
                this.showSuccessMessage(`成功复制 ${response.success.length} 张图片`);
            }

            // 保持选中状态（复制操作不清空选中）

            return response;
        } catch (error) {
            this.closeProgressDialog();
            this.showErrorMessage('批量复制失败: ' + error.message);
            throw error;
        }
    }

    /**
     * 批量移动图片到目标相册
     * @param {Array<number>} imageIds - 图片 ID 列表
     * @param {number} targetAlbumId - 目标相册 ID（可选，如果不提供则显示选择对话框）
     * @returns {Promise<Object>} 操作结果
     */
    async batchMove(imageIds, targetAlbumId = null) {
        // 验证参数
        if (!imageIds || imageIds.length === 0) {
            throw new Error('请至少选择一张图片');
        }

        if (imageIds.length > this.MAX_BATCH_SIZE) {
            throw new Error(`单次批量操作不能超过 ${this.MAX_BATCH_SIZE} 张图片`);
        }

        // 如果没有提供目标相册 ID，显示选择对话框
        if (!targetAlbumId) {
            const currentAlbumId = this.getCurrentAlbumId();
            targetAlbumId = await this.showAlbumSelector(currentAlbumId);
            if (!targetAlbumId) {
                return { cancelled: true };
            }
        }

        try {
            // 显示进度对话框
            this.showProgressDialog('move', imageIds.length);

            // 调用后端 API
            const response = await this.apiClient.request('POST', '/images/batch/move', {
                image_ids: imageIds,
                target_album_id: targetAlbumId
            });

            // 关闭进度对话框
            this.closeProgressDialog();

            // 处理结果
            if (response.failed && response.failed.length > 0) {
                this.handlePartialFailure(response, 'move');
            } else {
                this.showSuccessMessage(`成功移动 ${response.success.length} 张图片`);
            }

            // 清空选中状态
            this.selectionManager.clearSelection();

            // 触发刷新事件
            this.triggerRefreshEvent();

            return response;
        } catch (error) {
            this.closeProgressDialog();
            this.showErrorMessage('批量移动失败: ' + error.message);
            throw error;
        }
    }

    /**
     * 显示相册选择对话框
     * @param {number} excludeAlbumId - 要排除的相册 ID（通常是当前相册）
     * @returns {Promise<number|null>} 选中的相册 ID，如果取消则返回 null
     */
    async showAlbumSelector(excludeAlbumId = null) {
        return new Promise(async (resolve) => {
            try {
                // 获取相册列表
                const response = await this.apiClient.getAlbums();
                const albums = response.data || [];

                // 过滤掉当前相册
                const availableAlbums = albums.filter(album => album.id !== excludeAlbumId);

                if (availableAlbums.length === 0) {
                    this.showErrorMessage('没有可用的目标相册');
                    resolve(null);
                    return;
                }

                // 创建对话框
                const dialog = document.createElement('div');
                dialog.className = 'batch-dialog-overlay';
                dialog.innerHTML = `
                    <div class="batch-dialog">
                        <div class="batch-dialog-header">
                            <h3>选择目标相册</h3>
                            <button class="batch-dialog-close" aria-label="关闭">&times;</button>
                        </div>
                        <div class="batch-dialog-body">
                            <div class="album-selector-list">
                                ${availableAlbums.map(album => `
                                    <div class="album-selector-item" data-album-id="${album.id}">
                                        <div class="album-selector-info">
                                            <div class="album-selector-name">${this.escapeHtml(album.name)}</div>
                                            <div class="album-selector-count">${album.image_count} 张图片</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="batch-dialog-footer">
                            <button class="btn btn-secondary batch-dialog-cancel">取消</button>
                        </div>
                    </div>
                `;

                document.body.appendChild(dialog);

                // 绑定事件
                const closeBtn = dialog.querySelector('.batch-dialog-close');
                const cancelBtn = dialog.querySelector('.batch-dialog-cancel');
                const albumItems = dialog.querySelectorAll('.album-selector-item');

                const cleanup = () => {
                    dialog.remove();
                };

                closeBtn.addEventListener('click', () => {
                    cleanup();
                    resolve(null);
                });

                cancelBtn.addEventListener('click', () => {
                    cleanup();
                    resolve(null);
                });

                albumItems.forEach(item => {
                    item.addEventListener('click', () => {
                        const albumId = parseInt(item.dataset.albumId);
                        cleanup();
                        resolve(albumId);
                    });
                });

                // 点击背景关闭
                dialog.addEventListener('click', (e) => {
                    if (e.target === dialog) {
                        cleanup();
                        resolve(null);
                    }
                });

            } catch (error) {
                console.error('获取相册列表失败:', error);
                this.showErrorMessage('获取相册列表失败: ' + error.message);
                resolve(null);
            }
        });
    }

    /**
     * 显示确认对话框
     * @param {string} operation - 操作类型 ('delete', 'copy', 'move')
     * @param {number} count - 图片数量
     * @returns {Promise<boolean>} 是否确认
     */
    async showConfirmDialog(operation, count) {
        return new Promise((resolve) => {
            const messages = {
                delete: {
                    title: '确认删除',
                    content: `确定要删除选中的 ${count} 张图片吗？`,
                    warning: '此操作不可撤销',
                    confirmText: '删除',
                    confirmClass: 'btn-danger'
                },
                copy: {
                    title: '确认复制',
                    content: `确定要复制选中的 ${count} 张图片吗？`,
                    warning: '',
                    confirmText: '复制',
                    confirmClass: 'btn-primary'
                },
                move: {
                    title: '确认移动',
                    content: `确定要移动选中的 ${count} 张图片吗？`,
                    warning: '图片将从当前相册中移除',
                    confirmText: '移动',
                    confirmClass: 'btn-primary'
                }
            };

            const config = messages[operation] || messages.delete;

            // 创建对话框
            const dialog = document.createElement('div');
            dialog.className = 'batch-dialog-overlay';
            dialog.innerHTML = `
                <div class="batch-dialog">
                    <div class="batch-dialog-header">
                        <h3>${config.title}</h3>
                        <button class="batch-dialog-close" aria-label="关闭">&times;</button>
                    </div>
                    <div class="batch-dialog-body">
                        <p>${config.content}</p>
                        ${config.warning ? `<p class="batch-dialog-warning">${config.warning}</p>` : ''}
                    </div>
                    <div class="batch-dialog-footer">
                        <button class="btn btn-secondary batch-dialog-cancel">取消</button>
                        <button class="btn ${config.confirmClass} batch-dialog-confirm">${config.confirmText}</button>
                    </div>
                </div>
            `;

            document.body.appendChild(dialog);

            // 绑定事件
            const closeBtn = dialog.querySelector('.batch-dialog-close');
            const cancelBtn = dialog.querySelector('.batch-dialog-cancel');
            const confirmBtn = dialog.querySelector('.batch-dialog-confirm');

            const cleanup = () => {
                dialog.remove();
            };

            closeBtn.addEventListener('click', () => {
                cleanup();
                resolve(false);
            });

            cancelBtn.addEventListener('click', () => {
                cleanup();
                resolve(false);
            });

            confirmBtn.addEventListener('click', () => {
                cleanup();
                resolve(true);
            });

            // 点击背景关闭
            dialog.addEventListener('click', (e) => {
                if (e.target === dialog) {
                    cleanup();
                    resolve(false);
                }
            });
        });
    }

    /**
     * 显示进度对话框
     * @param {string} operation - 操作类型 ('delete', 'copy', 'move')
     * @param {number} total - 总数量
     */
    showProgressDialog(operation, total) {
        this.currentOperation = operation;

        const titles = {
            delete: '正在删除',
            copy: '正在复制',
            move: '正在移动'
        };

        const title = titles[operation] || '正在处理';

        // 创建进度对话框
        const dialog = document.createElement('div');
        dialog.className = 'batch-dialog-overlay';
        dialog.innerHTML = `
            <div class="batch-dialog batch-progress-dialog">
                <div class="batch-dialog-header">
                    <h3>${title}</h3>
                </div>
                <div class="batch-dialog-body">
                    <div class="batch-progress-info">
                        <p>正在处理 ${total} 张图片...</p>
                    </div>
                    <div class="batch-progress-bar">
                        <div class="batch-progress-fill" style="width: 0%"></div>
                    </div>
                    <div class="batch-progress-text">0%</div>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);
        this.progressDialog = dialog;

        // 模拟进度（因为后端是一次性返回结果）
        this.simulateProgress(total);
    }

    /**
     * 模拟进度更新
     * @param {number} total - 总数量
     */
    simulateProgress(total) {
        if (!this.progressDialog) return;

        const progressFill = this.progressDialog.querySelector('.batch-progress-fill');
        const progressText = this.progressDialog.querySelector('.batch-progress-text');

        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            if (progress >= 90) {
                clearInterval(interval);
                progress = 90; // 停在 90%，等待实际完成
            }

            if (progressFill) {
                progressFill.style.width = progress + '%';
            }
            if (progressText) {
                progressText.textContent = progress + '%';
            }
        }, 100);
    }

    /**
     * 更新进度
     * @param {number} current - 当前进度
     * @param {number} total - 总数量
     */
    updateProgress(current, total) {
        if (!this.progressDialog) return;

        const progressFill = this.progressDialog.querySelector('.batch-progress-fill');
        const progressText = this.progressDialog.querySelector('.batch-progress-text');
        const progressInfo = this.progressDialog.querySelector('.batch-progress-info p');

        const percentage = Math.round((current / total) * 100);

        if (progressFill) {
            progressFill.style.width = percentage + '%';
        }
        if (progressText) {
            progressText.textContent = percentage + '%';
        }
        if (progressInfo) {
            progressInfo.textContent = `正在处理 ${current}/${total} 张图片...`;
        }
    }

    /**
     * 关闭进度对话框
     */
    closeProgressDialog() {
        if (this.progressDialog) {
            // 先显示 100% 完成
            const progressFill = this.progressDialog.querySelector('.batch-progress-fill');
            const progressText = this.progressDialog.querySelector('.batch-progress-text');
            if (progressFill) progressFill.style.width = '100%';
            if (progressText) progressText.textContent = '100%';

            // 延迟关闭，让用户看到完成状态
            setTimeout(() => {
                if (this.progressDialog) {
                    this.progressDialog.remove();
                    this.progressDialog = null;
                }
            }, 500);
        }
    }

    /**
     * 处理部分失败的情况
     * @param {Object} results - 操作结果 {success: [], failed: [], total: int}
     * @param {string} operation - 操作类型
     */
    handlePartialFailure(results, operation) {
        const successCount = results.success.length;
        const failedCount = results.failed.length;

        const operations = {
            delete: '删除',
            copy: '复制',
            move: '移动'
        };

        const operationName = operations[operation] || '操作';

        // 创建详细错误信息
        const failedDetails = results.failed.map(item => {
            return `• 图片 ID ${item.id}: ${item.reason}`;
        }).join('\n');

        const message = `批量${operationName}部分成功：\n\n` +
            `✓ 成功：${successCount} 张\n` +
            `✗ 失败：${failedCount} 张\n\n` +
            `失败详情：\n${failedDetails}`;

        this.showWarningMessage(message);
    }

    /**
     * 显示成功消息
     * @param {string} message - 消息内容
     */
    showSuccessMessage(message) {
        // 使用简单的 alert，可以替换为更好的 toast 组件
        alert('✓ ' + message);
    }

    /**
     * 显示错误消息
     * @param {string} message - 消息内容
     */
    showErrorMessage(message) {
        alert('✗ ' + message);
    }

    /**
     * 显示警告消息
     * @param {string} message - 消息内容
     */
    showWarningMessage(message) {
        alert('⚠ ' + message);
    }

    /**
     * 获取当前相册 ID
     * @returns {number|null} 当前相册 ID
     */
    getCurrentAlbumId() {
        // 尝试从全局 albumManager 获取
        if (typeof albumManager !== 'undefined' && albumManager.getCurrentAlbumId) {
            return albumManager.getCurrentAlbumId();
        }
        return null;
    }

    /**
     * 触发刷新事件
     */
    triggerRefreshEvent() {
        // 触发自定义事件，通知其他组件刷新
        const event = new CustomEvent('batchOperationCompleted', {
            detail: { operation: this.currentOperation }
        });
        document.dispatchEvent(event);
    }

    /**
     * 转义 HTML 特殊字符
     * @param {string} text - 文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, (m) => map[m]);
    }
}

// 导出类（ES6 模块）
// export default BatchOperations;  // 注释掉，避免在非模块环境中报错

// 全局变量（用于浏览器环境）
if (typeof window !== 'undefined') {
    window.BatchOperations = BatchOperations;
}

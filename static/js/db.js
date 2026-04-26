/**
 * IndexedDB 缓存管理模块
 * 用于存储和管理缩略图缓存
 */

const DB_NAME = 'ImgBBGalleryDB';
const DB_VERSION = 1;
const STORE_NAME = 'thumbnails';
let db = null;

/**
 * 初始化 IndexedDB
 */
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onupgradeneeded = (e) => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
                // 创建索引以便查询
                store.createIndex('timestamp', 'timestamp', { unique: false });
                store.createIndex('lastAccessed', 'lastAccessed', { unique: false });
            }
        };
        
        request.onsuccess = (e) => {
            db = e.target.result;
            console.log('[IndexedDB] 数据库初始化成功');
            resolve(db);
        };
        
        request.onerror = (e) => {
            console.error('[IndexedDB] 初始化失败:', e);
            reject(e);
        };
    });
}

/**
 * 获取数据库实例
 */
function getDB() {
    return db;
}

/**
 * 保存缩略图到数据库
 * @param {Object} data - 缩略图数据
 * @param {string} data.id - 缓存键（图片ID_尺寸）
 * @param {Blob} data.blob - 缩略图 Blob
 * @param {number} data.width - 缩略图宽度
 * @param {number} data.timestamp - 创建时间戳
 * @param {number} data.imageId - 图片ID
 */
function saveThumbnailToDB(data) {
    if (!db) {
        console.warn('[IndexedDB] 数据库未初始化');
        return;
    }
    
    try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        // 添加最后访问时间
        data.lastAccessed = Date.now();
        
        store.put(data);
        
        transaction.oncomplete = () => {
            console.log('[IndexedDB] 缩略图已保存:', data.id);
        };
        
        transaction.onerror = (e) => {
            console.error('[IndexedDB] 保存失败:', e);
        };
    } catch (e) {
        console.error('[IndexedDB] 保存异常:', e);
    }
}

/**
 * 从数据库获取缩略图
 * @param {number} imageId - 图片ID
 * @param {number} width - 缩略图宽度
 * @returns {Promise<Object|null>} 缩略图数据或 null
 */
function getThumbnailFromDB(imageId, width) {
    return new Promise((resolve) => {
        if (!db) {
            resolve(null);
            return;
        }
        
        const cacheKey = `${imageId}_${width}`;
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(cacheKey);
        
        request.onsuccess = (e) => {
            const result = e.target.result;
            if (result) {
                // 更新最后访问时间
                updateLastAccessed(cacheKey);
                console.log('[IndexedDB] 缓存命中:', cacheKey);
            }
            resolve(result);
        };
        
        request.onerror = () => {
            console.error('[IndexedDB] 读取失败:', cacheKey);
            resolve(null);
        };
    });
}

/**
 * 更新缩略图的最后访问时间
 * @param {string} id - 缓存键
 */
function updateLastAccessed(id) {
    if (!db) return;
    
    try {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);
        
        request.onsuccess = (e) => {
            const data = e.target.result;
            if (data) {
                data.lastAccessed = Date.now();
                store.put(data);
            }
        };
    } catch (e) {
        console.error('[IndexedDB] 更新访问时间失败:', e);
    }
}

/**
 * 清空所有缓存
 */
function clearAllCache() {
    if (!db) {
        console.warn('[IndexedDB] 数据库未初始化');
        return;
    }
    
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();
    
    request.onsuccess = () => {
        console.log('[IndexedDB] 所有缓存已清空');
        if (typeof showToast === 'function') {
            showToast('所有缓存已清空', 'success');
        }
        if (typeof updateStorageUsage === 'function') {
            updateStorageUsage();
        }
    };
    
    request.onerror = (e) => {
        console.error('[IndexedDB] 清空失败:', e);
        if (typeof showToast === 'function') {
            showToast('清空缓存失败', 'error');
        }
    };
}

/**
 * 清理过期缓存（超过指定天数未访问）
 * @param {number} days - 天数阈值，默认 20 天
 */
function cleanOldCache(days = 20) {
    if (!db) {
        console.warn('[IndexedDB] 数据库未初始化');
        return;
    }
    
    const threshold = Date.now() - (days * 24 * 60 * 60 * 1000);
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.openCursor();
    let deletedCount = 0;
    
    request.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
            const record = cursor.value;
            const lastTime = record.lastAccessed || record.timestamp || Date.now();
            
            if (lastTime < threshold) {
                cursor.delete();
                deletedCount++;
            }
            cursor.continue();
        }
    };
    
    transaction.oncomplete = () => {
        console.log(`[IndexedDB] 清理完成，删除 ${deletedCount} 项`);
        if (typeof showToast === 'function') {
            if (deletedCount > 0) {
                showToast(`已清理 ${deletedCount} 张过期缩略图`, 'success');
            } else {
                showToast(`没有超过 ${days} 天未访问的缓存`, 'info');
            }
        }
        if (typeof updateStorageUsage === 'function') {
            updateStorageUsage();
        }
    };
    
    transaction.onerror = (e) => {
        console.error('[IndexedDB] 清理失败:', e);
        if (typeof showToast === 'function') {
            showToast('清理缓存失败', 'error');
        }
    };
}

/**
 * 删除指定缩略图
 * @param {string} id - 缓存键
 */
function deleteThumbnail(id) {
    if (!db) return;
    
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(id);
    
    transaction.oncomplete = () => {
        console.log('[IndexedDB] 缩略图已删除:', id);
    };
}

/**
 * 获取缓存统计信息
 * @returns {Promise<Object>} 统计信息
 */
async function getCacheStats() {
    if (!db) {
        return { count: 0, size: 0 };
    }
    
    return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const countRequest = store.count();
        
        countRequest.onsuccess = () => {
            const count = countRequest.result;
            
            // 尝试获取存储大小
            if (navigator.storage && navigator.storage.estimate) {
                navigator.storage.estimate().then(estimate => {
                    resolve({
                        count: count,
                        size: estimate.usage || 0,
                        quota: estimate.quota || 0
                    });
                }).catch(() => {
                    resolve({ count: count, size: 0, quota: 0 });
                });
            } else {
                resolve({ count: count, size: 0, quota: 0 });
            }
        };
        
        countRequest.onerror = () => {
            resolve({ count: 0, size: 0, quota: 0 });
        };
    });
}

/**
 * 更新存储使用情况显示
 */
async function updateStorageUsage() {
    const infoValue = document.getElementById('storageInfoValue');
    if (!infoValue) return;
    
    try {
        const stats = await getCacheStats();
        const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
        const quotaMB = (stats.quota / (1024 * 1024)).toFixed(0);
        
        if (stats.quota > 0) {
            infoValue.textContent = `${sizeMB} MB / ${quotaMB} MB (${stats.count} 项)`;
        } else {
            infoValue.textContent = `${sizeMB} MB (${stats.count} 项)`;
        }
    } catch (e) {
        console.error('[IndexedDB] 获取存储信息失败:', e);
        infoValue.textContent = '无法获取存储信息';
    }
}

// 导出函数（如果使用模块化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initDB,
        getDB,
        saveThumbnailToDB,
        getThumbnailFromDB,
        clearAllCache,
        cleanOldCache,
        deleteThumbnail,
        getCacheStats,
        updateStorageUsage
    };
}

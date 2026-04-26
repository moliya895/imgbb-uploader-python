/**
 * EXIFReader - EXIF 数据读取器
 * 
 * 功能：
 * - 读取图片 EXIF 数据
 * - 提取常用拍摄参数（相机型号、曝光时间、光圈、ISO、焦距等）
 * - 错误处理和降级
 * 
 * 依赖：ErrorHandler, ErrorTypes
 * 外部库：exif-js (CDN: https://cdn.jsdelivr.net/npm/exif-js)
 */

class EXIFReader {
    /**
     * 检查 EXIF 库是否已加载
     * @returns {boolean} 是否已加载
     */
    static isLibraryLoaded() {
        return typeof EXIF !== 'undefined';
    }
    
    /**
     * 从图片 URL 读取 EXIF 数据
     * @param {string} imageUrl - 图片 URL
     * @returns {Promise<Object|null>} EXIF 数据对象
     */
    static async readFromUrl(imageUrl) {
        try {
            // 检查库是否加载
            if (!this.isLibraryLoaded()) {
                console.warn('EXIF library not loaded');
                return null;
            }
            
            // 创建图片对象
            const img = await this.loadImage(imageUrl);
            
            // 读取 EXIF 数据
            return await this.readFromImage(img);
            
        } catch (error) {
            // EXIF 解析错误静默处理
            if (typeof ErrorHandler !== 'undefined') {
                const exifError = ErrorHandler.createError(
                    ErrorTypes.EXIF_PARSE_ERROR,
                    'EXIF 数据解析失败',
                    { url: imageUrl, originalError: error.message }
                );
                console.warn('EXIF parse error:', exifError);
            } else {
                console.warn('Failed to read EXIF from URL:', error);
            }
            return null;
        }
    }
    
    /**
     * 从图片元素读取 EXIF 数据
     * @param {HTMLImageElement} img - 图片元素
     * @returns {Promise<Object|null>} EXIF 数据对象
     */
    static async readFromImage(img) {
        return new Promise((resolve) => {
            try {
                if (!this.isLibraryLoaded()) {
                    resolve(null);
                    return;
                }
                
                EXIF.getData(img, function() {
                    const exifData = {
                        // 相机信息
                        camera: EXIF.getTag(this, 'Model') || null,
                        make: EXIF.getTag(this, 'Make') || null,
                        
                        // 拍摄时间
                        dateTime: EXIF.getTag(this, 'DateTime') || null,
                        dateTimeOriginal: EXIF.getTag(this, 'DateTimeOriginal') || null,
                        
                        // 曝光参数
                        exposureTime: EXIF.getTag(this, 'ExposureTime') || null,
                        fNumber: EXIF.getTag(this, 'FNumber') || null,
                        iso: EXIF.getTag(this, 'ISOSpeedRatings') || null,
                        
                        // 焦距
                        focalLength: EXIF.getTag(this, 'FocalLength') || null,
                        focalLengthIn35mm: EXIF.getTag(this, 'FocalLengthIn35mmFilm') || null,
                        
                        // 其他参数
                        flash: EXIF.getTag(this, 'Flash') || null,
                        whiteBalance: EXIF.getTag(this, 'WhiteBalance') || null,
                        orientation: EXIF.getTag(this, 'Orientation') || null,
                        
                        // GPS 信息
                        gpsLatitude: EXIF.getTag(this, 'GPSLatitude') || null,
                        gpsLongitude: EXIF.getTag(this, 'GPSLongitude') || null,
                        
                        // 图片尺寸
                        width: EXIF.getTag(this, 'PixelXDimension') || null,
                        height: EXIF.getTag(this, 'PixelYDimension') || null
                    };
                    
                    // 格式化数据
                    const formatted = EXIFReader.formatExifData(exifData);
                    
                    resolve(formatted);
                });
                
            } catch (error) {
                console.warn('Failed to read EXIF from image:', error);
                resolve(null);
            }
        });
    }
    
    /**
     * 从文件读取 EXIF 数据
     * @param {File} file - 文件对象
     * @returns {Promise<Object|null>} EXIF 数据对象
     */
    static async readFromFile(file) {
        try {
            // 创建图片对象
            const img = await this.loadImageFromFile(file);
            
            // 读取 EXIF 数据
            return await this.readFromImage(img);
            
        } catch (error) {
            console.warn('Failed to read EXIF from file:', error);
            return null;
        }
    }
    
    /**
     * 加载图片
     * @param {string} imageUrl - 图片 URL
     * @returns {Promise<HTMLImageElement>} 图片元素
     */
    static loadImage(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to load image'));
            
            img.src = imageUrl;
        });
    }
    
    /**
     * 从文件加载图片
     * @param {File} file - 文件对象
     * @returns {Promise<HTMLImageElement>} 图片元素
     */
    static loadImageFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error('Failed to load image'));
                img.src = e.target.result;
            };
            
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }
    
    /**
     * 格式化 EXIF 数据
     * @param {Object} exifData - 原始 EXIF 数据
     * @returns {Object} 格式化后的数据
     */
    static formatExifData(exifData) {
        const formatted = { ...exifData };
        
        // 格式化曝光时间
        if (exifData.exposureTime) {
            if (typeof exifData.exposureTime === 'number') {
                if (exifData.exposureTime < 1) {
                    formatted.exposureTime = `1/${Math.round(1 / exifData.exposureTime)}`;
                } else {
                    formatted.exposureTime = `${exifData.exposureTime}s`;
                }
            }
        }
        
        // 格式化光圈值
        if (exifData.fNumber) {
            if (typeof exifData.fNumber === 'number') {
                formatted.fNumber = exifData.fNumber.toFixed(1);
            }
        }
        
        // 格式化焦距
        if (exifData.focalLength) {
            if (typeof exifData.focalLength === 'number') {
                formatted.focalLength = Math.round(exifData.focalLength);
            }
        }
        
        // 格式化日期时间
        if (exifData.dateTime) {
            formatted.dateTime = this.formatDateTime(exifData.dateTime);
        }
        if (exifData.dateTimeOriginal) {
            formatted.dateTimeOriginal = this.formatDateTime(exifData.dateTimeOriginal);
        }
        
        return formatted;
    }
    
    /**
     * 格式化日期时间
     * @param {string} dateTimeStr - 日期时间字符串
     * @returns {string} 格式化后的字符串
     */
    static formatDateTime(dateTimeStr) {
        try {
            // EXIF 日期格式: "YYYY:MM:DD HH:mm:ss"
            const parts = dateTimeStr.split(' ');
            if (parts.length === 2) {
                const datePart = parts[0].replace(/:/g, '-');
                return `${datePart} ${parts[1]}`;
            }
            return dateTimeStr;
        } catch (error) {
            return dateTimeStr;
        }
    }
    
    /**
     * 检查是否有有效的 EXIF 数据
     * @param {Object} exifData - EXIF 数据对象
     * @returns {boolean} 是否有有效数据
     */
    static hasValidData(exifData) {
        if (!exifData) return false;
        
        // 检查是否至少有一个非空字段
        const keys = Object.keys(exifData);
        return keys.some(key => exifData[key] !== null && exifData[key] !== undefined);
    }
    
    /**
     * 获取简化的 EXIF 数据（仅常用字段）
     * @param {Object} exifData - 完整 EXIF 数据
     * @returns {Object} 简化的数据
     */
    static getSimplifiedData(exifData) {
        if (!exifData) return null;
        
        return {
            camera: exifData.camera,
            dateTime: exifData.dateTime || exifData.dateTimeOriginal,
            exposureTime: exifData.exposureTime,
            fNumber: exifData.fNumber,
            iso: exifData.iso,
            focalLength: exifData.focalLength
        };
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EXIFReader;
} else {
    window.EXIFReader = EXIFReader;
}

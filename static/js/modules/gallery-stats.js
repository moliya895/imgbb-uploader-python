/**
 * Gallery Stats - 统计信息管理
 * 
 * 负责加载和显示统计信息
 */

class GalleryStats {
    /**
     * 加载统计信息
     * @returns {Promise}
     */
    async load() {
        try {
            const response = await fetch('/api/stats');
            const data = await response.json();
            
            const statsAlbums = document.getElementById('stats-albums');
            const statsImages = document.getElementById('stats-images');
            
            if (statsAlbums) {
                statsAlbums.innerHTML = `<i class="fas fa-folder"></i> ${data.data.total_albums} 个相册`;
            }
            
            if (statsImages) {
                statsImages.innerHTML = `<i class="fas fa-image"></i> ${data.data.total_images} 张图片`;
            }
            
            return data.data;
        } catch (error) {
            console.error('加载统计失败:', error);
            throw error;
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GalleryStats;
}

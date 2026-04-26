/**
 * Gallery Search - 搜索功能
 * 
 * 管理相册搜索功能
 */

class GallerySearch {
    constructor() {
        this.searchInput = null;
        this.init();
    }
    
    /**
     * 初始化搜索功能
     */
    init() {
        this.searchInput = document.getElementById('searchInput');
        if (!this.searchInput) {
            console.error('[GallerySearch] 搜索输入框未找到');
            return;
        }
        
        this.bindEvents();
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        this.searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            this.filter(searchTerm);
        });
    }
    
    /**
     * 过滤相册
     * @param {string} searchTerm - 搜索词
     */
    filter(searchTerm) {
        const albumItems = document.querySelectorAll('.album-item');
        
        albumItems.forEach(item => {
            const albumName = item.querySelector('.album-name');
            if (!albumName) return;
            
            const name = albumName.textContent.toLowerCase();
            if (name.includes(searchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 清空搜索
     */
    clear() {
        if (this.searchInput) {
            this.searchInput.value = '';
            this.filter('');
        }
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GallerySearch;
}

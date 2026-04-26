"""
ImgBB HTML 相册生成器

从数据库读取相册和图片信息，生成功能丰富的 HTML 相册页面。
支持响应式布局、搜索、筛选、懒加载等功能。
"""

import logging
from typing import Optional, List, Dict, Any
from pathlib import Path
from datetime import datetime
from album_manager_sqlalchemy import AlbumManager


class HTMLGenerator:
    """HTML 相册生成器，负责生成增强的 HTML 相册页面"""
    
    def __init__(self, album_manager: AlbumManager):
        """
        初始化 HTML 生成器
        
        参数：
            album_manager: AlbumManager 实例
        """
        self.album_manager = album_manager
        self.logger = logging.getLogger(__name__)
        self.enable_gallery_viewer = False  # 是否启用 Gallery-Viewer 增强功能
    
    def generate_album_page(
        self,
        output_path: str = "albums.html",
        album_name: Optional[str] = None,
        enable_gallery_viewer: bool = False
    ) -> bool:
        """
        生成 HTML 相册页面
        
        参数：
            output_path: 输出 HTML 文件路径，默认为 albums.html
            album_name: 可选的相册名称，如果指定则只生成该相册的页面
            enable_gallery_viewer: 是否启用 Gallery-Viewer 增强功能（虚拟滚动、缩略图缓存等）
        
        返回：
            True 表示生成成功，False 表示失败
        """
        self.enable_gallery_viewer = enable_gallery_viewer
        try:
            # 获取相册列表
            if album_name:
                album_details = self.album_manager.get_album_details(album_name)
                if not album_details:
                    self.logger.error(f"相册不存在: {album_name}")
                    return False
                albums = [album_details]
            else:
                albums_list = self.album_manager.list_albums()
                albums = []
                for album_info in albums_list:
                    album_details = self.album_manager.get_album_details(album_info['name'])
                    if album_details:
                        albums.append(album_details)
            
            if not albums:
                self.logger.warning("没有找到任何相册")
                return False
            
            # 生成 HTML 内容
            html_content = self._generate_html(albums, album_name)
            
            # 写入文件
            output_file = Path(output_path)
            output_file.write_text(html_content, encoding='utf-8')
            
            self.logger.info(f"HTML 相册页面生成成功: {output_path}")
            return True
            
        except Exception as e:
            self.logger.error(f"生成 HTML 相册页面失败: {e}")
            return False
    
    def _generate_html(self, albums: List[Dict[str, Any]], selected_album: Optional[str] = None) -> str:
        """
        生成完整的 HTML 内容
        
        参数：
            albums: 相册列表
            selected_album: 选中的相册名称
        
        返回：
            HTML 字符串
        """
        # 如果启用增强功能，使用带侧边栏的版本
        if self.enable_gallery_viewer:
            return self._generate_html_with_sidebar(albums, selected_album)
        
        # 否则使用原版（保持向后兼容）
        # 计算总图片数
        total_images = sum(len(album['images']) for album in albums)
        
        # 生成相册导航栏
        album_nav = self._generate_album_nav(albums, selected_album)
        
        # 生成图片网格
        image_grid = self._generate_image_grid(albums)
        
        # 生成完整 HTML
        html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ImgBB 相册管理器</title>
    <style>
        {self._get_css()}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>📸 ImgBB 相册管理器</h1>
            <div class="stats">
                <span class="stat-item">📁 {len(albums)} 个相册</span>
                <span class="stat-item">🖼️ {total_images} 张图片</span>
            </div>
        </header>
        
        <div class="controls">
            <div class="search-box">
                <input type="text" id="searchInput" placeholder="🔍 搜索图片..." />
            </div>
            <div class="filter-box">
                <select id="albumFilter">
                    <option value="">所有相册</option>
                    {album_nav}
                </select>
            </div>
        </div>
        
        <div class="album-nav">
            <button class="album-btn active" data-album="">全部 ({total_images})</button>
            {self._generate_album_buttons(albums)}
        </div>
        
        <div id="imageGrid" class="image-grid">
            {image_grid}
        </div>
        
        <div id="noResults" class="no-results" style="display: none;">
            <p>😔 没有找到匹配的图片</p>
        </div>
    </div>
    
    <!-- 图片预览模态框 -->
    <div id="lightbox" class="lightbox" onclick="closeLightbox()">
        <span class="lightbox-close">&times;</span>
        <img id="lightboxImage" class="lightbox-content" onclick="event.stopPropagation()">
        <div id="lightboxCaption" class="lightbox-caption"></div>
    </div>
    
    <script>
        {self._get_enhanced_javascript() if self.enable_gallery_viewer else self._get_javascript()}
    </script>
</body>
</html>"""
        
        return html
    
    def _generate_album_nav(self, albums: List[Dict[str, Any]], selected_album: Optional[str] = None) -> str:
        """生成相册导航下拉选项"""
        options = []
        for album in albums:
            selected = 'selected' if album['name'] == selected_album else ''
            count = len(album['images'])
            options.append(f'<option value="{album["name"]}" {selected}>{album["name"]} ({count})</option>')
        return '\n'.join(options)
    
    def _generate_album_buttons(self, albums: List[Dict[str, Any]]) -> str:
        """生成相册按钮"""
        buttons = []
        for album in albums:
            count = len(album['images'])
            buttons.append(
                f'<button class="album-btn" data-album="{album["name"]}">'
                f'{album["name"]} ({count})</button>'
            )
        return '\n'.join(buttons)
    
    def _generate_image_grid(self, albums: List[Dict[str, Any]]) -> str:
        """生成图片网格"""
        cards = []
        for album in albums:
            for image in album['images']:
                card = self._generate_image_card(image, album['name'])
                cards.append(card)
        return '\n'.join(cards)
    
    def _generate_image_card(self, image: Dict[str, Any], album_name: str) -> str:
        """生成单个图片卡片"""
        # 格式化文件大小
        size_mb = image['size'] / (1024 * 1024)
        size_str = f"{size_mb:.2f} MB"
        
        # 格式化上传时间
        uploaded_at = image['uploaded_at']
        
        return f"""
        <div class="image-card" 
             data-album="{album_name}" 
             data-filename="{image['file_name'].lower()}"
             data-url="{image['url']}">
            <input type="checkbox" class="image-checkbox" />
            <div class="image-wrapper" onclick="openLightbox('{image['url']}', '{image['file_name']}')">
                <img data-src="{image['display_url']}" alt="{image['file_name']}" class="lazy-image">
            </div>
            <div class="image-info">
                <div class="image-name" title="{image['file_name']}">{image['file_name']}</div>
                <div class="image-meta">
                    <span class="size-tag">💾 {size_str}</span>
                </div>
                <div class="image-date">📅 {uploaded_at}</div>
            </div>
        </div>"""
    
    def _get_css(self) -> str:
        """获取 CSS 样式"""
        return """
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        h1 {
            color: #333;
            font-size: 2.5em;
            margin-bottom: 15px;
        }
        
        .stats {
            display: flex;
            justify-content: center;
            gap: 30px;
            flex-wrap: wrap;
        }
        
        .stat-item {
            font-size: 1.1em;
            color: #666;
            padding: 8px 16px;
            background: #f8f9fa;
            border-radius: 20px;
        }
        
        .controls {
            display: flex;
            gap: 15px;
            margin-bottom: 25px;
            flex-wrap: wrap;
        }
        
        .search-box {
            flex: 1;
            min-width: 250px;
        }
        
        .search-box input {
            width: 100%;
            padding: 12px 20px;
            font-size: 16px;
            border: 2px solid #e0e0e0;
            border-radius: 25px;
            outline: none;
            transition: all 0.3s;
        }
        
        .search-box input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .filter-box {
            min-width: 200px;
        }
        
        .filter-box select {
            width: 100%;
            padding: 12px 20px;
            font-size: 16px;
            border: 2px solid #e0e0e0;
            border-radius: 25px;
            outline: none;
            cursor: pointer;
            background: white;
            transition: all 0.3s;
        }
        
        .filter-box select:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .album-nav {
            display: flex;
            gap: 10px;
            margin-bottom: 30px;
            flex-wrap: wrap;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 15px;
        }
        
        .album-btn {
            padding: 10px 20px;
            font-size: 14px;
            border: 2px solid #e0e0e0;
            border-radius: 20px;
            background: white;
            cursor: pointer;
            transition: all 0.3s;
            white-space: nowrap;
        }
        
        .album-btn:hover {
            background: #667eea;
            color: white;
            border-color: #667eea;
            transform: translateY(-2px);
        }
        
        .album-btn.active {
            background: #667eea;
            color: white;
            border-color: #667eea;
        }
        
        .image-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 25px;
            margin-bottom: 30px;
        }
        
        .image-card {
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
            transition: all 0.3s;
        }
        
        .image-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        
        .image-wrapper {
            position: relative;
            width: 100%;
            padding-top: 75%;
            background: #f0f0f0;
            overflow: hidden;
        }
        
        .image-wrapper img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: opacity 0.3s;
        }
        
        .lazy-image {
            opacity: 0;
        }
        
        .lazy-image.loaded {
            opacity: 1;
        }
        
        .image-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s;
        }
        
        .image-wrapper:hover .image-overlay {
            opacity: 1;
        }
        
        .image-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            justify-content: center;
            padding: 10px;
        }
        
        .action-btn {
            padding: 8px 16px;
            background: white;
            color: #333;
            text-decoration: none;
            border-radius: 20px;
            font-size: 14px;
            transition: all 0.3s;
            white-space: nowrap;
        }
        
        .action-btn:hover {
            background: #667eea;
            color: white;
            transform: scale(1.05);
        }
        
        .delete-btn:hover {
            background: #e74c3c;
            color: white;
        }
        
        .image-info {
            padding: 15px;
        }
        
        .image-name {
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        
        .image-meta {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;
            flex-wrap: wrap;
        }
        
        .album-tag,
        .size-tag {
            font-size: 12px;
            padding: 4px 10px;
            background: #f0f0f0;
            border-radius: 12px;
            color: #666;
        }
        
        .image-date {
            font-size: 12px;
            color: #999;
        }
        
        .no-results {
            text-align: center;
            padding: 60px 20px;
            color: #999;
            font-size: 1.2em;
        }
        
        /* 图片预览模态框 */
        .lightbox {
            display: none;
            position: fixed;
            z-index: 9999;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.95);
            cursor: pointer;
        }
        
        .lightbox-content {
            margin: auto;
            display: block;
            max-width: 90%;
            max-height: 90%;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            cursor: default;
        }
        
        .lightbox-close {
            position: absolute;
            top: 20px;
            right: 40px;
            color: #fff;
            font-size: 50px;
            font-weight: bold;
            cursor: pointer;
            z-index: 10000;
        }
        
        .lightbox-close:hover {
            color: #ccc;
        }
        
        .lightbox-caption {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            color: #fff;
            text-align: center;
            padding: 10px 20px;
            background: rgba(0, 0, 0, 0.7);
            border-radius: 10px;
            max-width: 80%;
        }
        
        /* 响应式设计 */
        @media (max-width: 768px) {
            body {
                padding: 10px;
            }
            
            .container {
                padding: 20px;
                border-radius: 15px;
            }
            
            h1 {
                font-size: 1.8em;
            }
            
            .stats {
                gap: 15px;
            }
            
            .stat-item {
                font-size: 0.9em;
            }
            
            .controls {
                flex-direction: column;
            }
            
            .search-box,
            .filter-box {
                min-width: 100%;
            }
            
            .image-grid {
                grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                gap: 15px;
            }
            
            .album-nav {
                padding: 10px;
            }
            
            .album-btn {
                font-size: 12px;
                padding: 8px 15px;
            }
        }
        
        @media (max-width: 480px) {
            h1 {
                font-size: 1.5em;
            }
            
            .image-grid {
                grid-template-columns: 1fr;
            }
        }
        """
    
    def _get_javascript(self) -> str:
        """获取 JavaScript 代码"""
        return """
        // 懒加载实现
        const lazyImages = document.querySelectorAll('.lazy-image');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px'
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
        
        // 搜索功能
        const searchInput = document.getElementById('searchInput');
        const albumFilter = document.getElementById('albumFilter');
        const imageCards = document.querySelectorAll('.image-card');
        const noResults = document.getElementById('noResults');
        const albumButtons = document.querySelectorAll('.album-btn');
        
        function filterImages() {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedAlbum = albumFilter.value;
            let visibleCount = 0;
            
            imageCards.forEach(card => {
                const filename = card.dataset.filename;
                const album = card.dataset.album;
                
                const matchesSearch = filename.includes(searchTerm);
                const matchesAlbum = !selectedAlbum || album === selectedAlbum;
                
                if (matchesSearch && matchesAlbum) {
                    card.style.display = 'block';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });
            
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }
        
        searchInput.addEventListener('input', filterImages);
        albumFilter.addEventListener('change', function() {
            filterImages();
            
            // 同步更新按钮状态
            albumButtons.forEach(btn => {
                if (btn.dataset.album === this.value) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        });
        
        // 相册按钮点击
        albumButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const album = this.dataset.album;
                albumFilter.value = album;
                filterImages();
                
                // 更新按钮状态
                albumButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            });
        });
        
        // 删除确认
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                if (!confirm('确定要删除这张图片吗？此操作不可恢复！')) {
                    e.preventDefault();
                }
            });
        });
        
        // 图片预览模态框功能
        function openLightbox(imageUrl, imageName) {
            const lightbox = document.getElementById('lightbox');
            const lightboxImage = document.getElementById('lightboxImage');
            const lightboxCaption = document.getElementById('lightboxCaption');
            
            lightboxImage.src = imageUrl;
            lightboxCaption.textContent = imageName;
            lightbox.style.display = 'block';
            
            // 禁止页面滚动
            document.body.style.overflow = 'hidden';
        }
        
        function closeLightbox() {
            const lightbox = document.getElementById('lightbox');
            lightbox.style.display = 'none';
            
            // 恢复页面滚动
            document.body.style.overflow = 'auto';
        }
        
        // ESC 键关闭模态框
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeLightbox();
            }
        });
        """

    
    def _get_enhanced_javascript(self) -> str:
        """获取增强版 JavaScript 代码（包含虚拟滚动、缩略图缓存、高级模态框）"""
        return """
        // ========== IndexedDB 缓存管理 ==========
        const DB_NAME = 'ImgBBGalleryDB';
        const DB_VERSION = 1;
        const STORE_NAME = 'thumbnails';
        let db = null;

        async function initDB() {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open(DB_NAME, DB_VERSION);
                request.onupgradeneeded = (e) => {
                    const db = e.target.result;
                    if (!db.objectStoreNames.contains(STORE_NAME)) {
                        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    }
                };
                request.onsuccess = (e) => { 
                    db = e.target.result; 
                    resolve(db); 
                };
                request.onerror = reject;
            });
        }

        async function getThumbnailFromDB(imageUrl, width) {
            if (!db) return null;
            return new Promise(resolve => {
                const req = db.transaction([STORE_NAME], 'readonly')
                    .objectStore(STORE_NAME)
                    .get(`${imageUrl}_${width}`);
                req.onsuccess = e => resolve(e.target.result);
                req.onerror = () => resolve(null);
            });
        }

        function saveThumbnailToDB(data) {
            if (!db) return;
            try {
                db.transaction([STORE_NAME], 'readwrite')
                    .objectStore(STORE_NAME)
                    .put(data);
            } catch (e) { 
                console.error("DB Save Error", e); 
            }
        }

        // ========== 缩略图生成 ==========
        async function generateThumbnail(imageUrl, targetSize = 400) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // 计算缩略图尺寸
                    const ratio = Math.min(targetSize / img.width, targetSize / img.height);
                    canvas.width = img.width * ratio;
                    canvas.height = img.height * ratio;
                    
                    // 绘制图片
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    
                    // 转换为 Blob
                    canvas.toBlob(blob => {
                        if (blob) {
                            resolve({ blob, width: canvas.width, height: canvas.height });
                        } else {
                            reject(new Error('生成缩略图失败'));
                        }
                    }, 'image/jpeg', 0.8);
                };
                
                img.onerror = () => reject(new Error('图片加载失败'));
                img.src = imageUrl;
            });
        }

        // ========== 懒加载实现 ==========
        let imageObserver = null;

        function setupLazyLoading() {
            imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(async entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const imageUrl = img.dataset.src;
                        
                        if (!imageUrl) return;
                        
                        try {
                            // 尝试从缓存加载
                            const cached = await getThumbnailFromDB(imageUrl, 400);
                            
                            if (cached && cached.blob) {
                                // 使用缓存
                                img.src = URL.createObjectURL(cached.blob);
                            } else {
                                // 生成新缩略图
                                const result = await generateThumbnail(imageUrl, 400);
                                img.src = URL.createObjectURL(result.blob);
                                
                                // 保存到缓存
                                saveThumbnailToDB({
                                    id: `${imageUrl}_400`,
                                    url: imageUrl,
                                    width: 400,
                                    timestamp: Date.now(),
                                    blob: result.blob
                                });
                            }
                            
                            img.classList.add('loaded');
                            imageObserver.unobserve(img);
                        } catch (error) {
                            console.error('加载图片失败:', error);
                            // 降级：直接加载原图
                            img.src = imageUrl;
                            img.classList.add('loaded');
                            imageObserver.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin: '100px'
            });
            
            // 观察所有懒加载图片
            document.querySelectorAll('.lazy-image').forEach(img => {
                imageObserver.observe(img);
            });
        }

        // ========== 增强的模态框 ==========
        class EnhancedModal {
            constructor() {
                this.modal = document.getElementById('lightbox');
                this.modalImage = document.getElementById('lightboxImage');
                this.modalCaption = document.getElementById('lightboxCaption');
                this.scale = 1;
                this.panning = false;
                this.pointX = 0;
                this.pointY = 0;
                this.startX = 0;
                this.startY = 0;
                
                this.setupEvents();
            }
            
            setupEvents() {
                // 鼠标滚轮缩放
                this.modal.addEventListener('wheel', (e) => {
                    if (this.modal.style.display !== 'block') return;
                    e.preventDefault();
                    
                    const delta = e.deltaY > 0 ? -1 : 1;
                    const ratio = 1 + delta * 0.1;
                    const newScale = this.scale * ratio;
                    
                    if (newScale < 0.5 || newScale > 5) return;
                    
                    this.scale = newScale;
                    this.applyTransform();
                }, { passive: false });
                
                // 鼠标拖拽
                this.modal.addEventListener('mousedown', (e) => {
                    if (e.target !== this.modal && e.target !== this.modalImage) return;
                    e.preventDefault();
                    this.panning = true;
                    this.startX = e.clientX - this.pointX;
                    this.startY = e.clientY - this.pointY;
                });
                
                window.addEventListener('mousemove', (e) => {
                    if (!this.panning) return;
                    e.preventDefault();
                    this.pointX = e.clientX - this.startX;
                    this.pointY = e.clientY - this.startY;
                    this.applyTransform();
                });
                
                window.addEventListener('mouseup', () => {
                    this.panning = false;
                });
                
                // 键盘导航
                document.addEventListener('keydown', (e) => {
                    if (this.modal.style.display !== 'block') return;
                    
                    if (e.key === 'Escape') {
                        this.close();
                    } else if (e.key === 'ArrowLeft') {
                        // TODO: 上一张图片
                    } else if (e.key === 'ArrowRight') {
                        // TODO: 下一张图片
                    }
                });
            }
            
            applyTransform() {
                const transform = `translate(${this.pointX}px, ${this.pointY}px) scale(${this.scale})`;
                this.modalImage.style.transform = transform;
            }
            
            resetTransform() {
                this.scale = 1;
                this.pointX = 0;
                this.pointY = 0;
                this.applyTransform();
            }
            
            open(imageUrl, imageName) {
                this.modalImage.src = imageUrl;
                this.modalCaption.textContent = imageName;
                this.modal.style.display = 'block';
                this.resetTransform();
                document.body.style.overflow = 'hidden';
            }
            
            close() {
                this.modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        }

        // 创建全局模态框实例
        let enhancedModal = null;

        // ========== 搜索和筛选 ==========
        const searchInput = document.getElementById('searchInput');
        const albumFilter = document.getElementById('albumFilter');
        const imageCards = document.querySelectorAll('.image-card');
        const noResults = document.getElementById('noResults');
        const albumButtons = document.querySelectorAll('.album-btn');

        function filterImages() {
            const searchTerm = searchInput.value.toLowerCase();
            const selectedAlbum = albumFilter.value;
            let visibleCount = 0;
            
            imageCards.forEach(card => {
                const filename = card.dataset.filename;
                const album = card.dataset.album;
                
                const matchesSearch = filename.includes(searchTerm);
                const matchesAlbum = !selectedAlbum || album === selectedAlbum;
                
                if (matchesSearch && matchesAlbum) {
                    card.style.display = 'block';
                    visibleCount++;
                } else {
                    card.style.display = 'none';
                }
            });
            
            noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        }

        searchInput.addEventListener('input', filterImages);
        albumFilter.addEventListener('change', function() {
            filterImages();
            
            // 同步更新按钮状态
            albumButtons.forEach(btn => {
                if (btn.dataset.album === this.value) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
        });

        // 相册按钮点击
        albumButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const album = this.dataset.album;
                albumFilter.value = album;
                filterImages();
                
                // 更新按钮状态
                albumButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
            });
        });

        // 删除确认
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                if (!confirm('确定要删除这张图片吗？此操作不可恢复！')) {
                    e.preventDefault();
                }
            });
        });

        // ========== 全局函数 ==========
        function openLightbox(imageUrl, imageName) {
            if (enhancedModal) {
                enhancedModal.open(imageUrl, imageName);
            }
        }

        function closeLightbox() {
            if (enhancedModal) {
                enhancedModal.close();
            }
        }

        // ========== 初始化 ==========
        async function init() {
            try {
                // 初始化数据库
                await initDB();
                console.log('IndexedDB 初始化成功');
                
                // 初始化增强模态框
                enhancedModal = new EnhancedModal();
                
                // 设置懒加载
                setupLazyLoading();
                
                console.log('Gallery-Viewer 增强功能已启用');
            } catch (error) {
                console.error('初始化失败:', error);
                // 降级到基础功能
                document.querySelectorAll('.lazy-image').forEach(img => {
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                });
            }
        }

        // 页面加载完成后初始化
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
        } else {
            init();
        }
        """

    
    def _generate_html_with_sidebar(self, albums: List[Dict[str, Any]], selected_album: Optional[str] = None) -> str:
        """
        生成带有侧边栏相册树的完整 HTML 内容
        
        参数：
            albums: 相册列表
            selected_album: 选中的相册名称
        
        返回：
            HTML 字符串
        """
        # 计算总图片数
        total_images = sum(len(album['images']) for album in albums)
        
        # 生成相册树
        album_tree = self._generate_album_tree(albums, selected_album)
        
        # 生成图片网格
        image_grid = self._generate_image_grid(albums)
        
        # 生成完整 HTML
        html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ImgBB 相册管理器 - 增强版</title>
    <style>
        {self._get_enhanced_css()}
    </style>
</head>
<body>
    <!-- 侧边栏相册树 -->
    <div id="sidebar" class="sidebar">
        <div class="sidebar-header">
            <h3><i class="icon">📁</i> 相册列表</h3>
            <button id="toggleSidebar" class="toggle-btn" title="收起/展开">◀</button>
        </div>
        <div class="sidebar-content">
            <div class="stats-summary">
                <div class="stat-item">
                    <span class="stat-label">相册总数</span>
                    <span class="stat-value">{len(albums)}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">图片总数</span>
                    <span class="stat-value">{total_images}</span>
                </div>
            </div>
            {album_tree}
        </div>
    </div>
    
    <!-- 主内容区 -->
    <div id="mainContent" class="main-content">
        <header class="header">
            <h1>📸 ImgBB 相册管理器</h1>
            <div class="header-actions">
                <button id="batchModeBtn" class="btn btn-secondary">
                    <span class="icon">☑️</span> 批量操作
                </button>
                <button id="refreshBtn" class="btn btn-primary">
                    <span class="icon">🔄</span> 刷新
                </button>
            </div>
        </header>
        
        <div class="controls">
            <div class="search-box">
                <input type="text" id="searchInput" placeholder="🔍 搜索图片..." />
            </div>
            <div class="batch-actions" id="batchActions" style="display: none;">
                <button id="selectAllBtn" class="btn btn-sm">全选</button>
                <button id="deselectAllBtn" class="btn btn-sm">取消</button>
                <button id="batchDeleteBtn" class="btn btn-sm btn-danger">删除选中</button>
                <span id="selectedCount" class="selected-count">已选择: 0</span>
            </div>
        </div>
        
        <div id="imageGrid" class="image-grid">
            {image_grid}
        </div>
        
        <div id="noResults" class="no-results" style="display: none;">
            <p>😔 没有找到匹配的图片</p>
        </div>
    </div>
    
    <!-- 图片预览模态框 -->
    <div id="lightbox" class="lightbox" onclick="closeLightbox()">
        <span class="lightbox-close">&times;</span>
        <div class="lightbox-toolbar">
            <button id="prevImageBtn" class="toolbar-btn" title="上一张 (←)">◀</button>
            <button id="viewExifBtn" class="toolbar-btn" title="查看 EXIF">ℹ️</button>
            <button id="downloadImageBtn" class="toolbar-btn" title="下载">⬇️</button>
            <button id="deleteImageBtn" class="toolbar-btn" title="删除">🗑️</button>
            <button id="nextImageBtn" class="toolbar-btn" title="下一张 (→)">▶</button>
        </div>
        <img id="lightboxImage" class="lightbox-content" onclick="event.stopPropagation()">
        <div id="lightboxCaption" class="lightbox-caption"></div>
        <div id="exifPanel" class="exif-panel" style="display: none;">
            <h4>图片信息</h4>
            <div id="exifContent"></div>
        </div>
    </div>
    
    <!-- 重命名对话框 -->
    <div id="renameDialog" class="dialog" style="display: none;">
        <div class="dialog-content">
            <h3>重命名图片</h3>
            <input type="text" id="renameInput" placeholder="输入新名称" />
            <div class="dialog-actions">
                <button id="renameConfirmBtn" class="btn btn-primary">确定</button>
                <button id="renameCancelBtn" class="btn btn-secondary">取消</button>
            </div>
        </div>
    </div>
    
    <script>
        // 注入相册数据
        const ALBUMS_DATA = {self._generate_albums_json(albums)};
        
        {self._get_enhanced_javascript_with_features()}
    </script>
</body>
</html>"""
        
        return html
    
    def _generate_album_tree(self, albums: List[Dict[str, Any]], selected_album: Optional[str] = None) -> str:
        """生成相册树形结构"""
        tree_html = '<ul class="album-tree">'
        
        for album in albums:
            is_selected = 'selected' if album['name'] == selected_album else ''
            count = len(album['images'])
            
            tree_html += f'''
            <li class="album-item {is_selected}" data-album="{album['name']}">
                <div class="album-header">
                    <span class="album-icon">📁</span>
                    <span class="album-name" title="{album['name']}">{album['name']}</span>
                    <span class="album-count">{count}</span>
                    <button class="album-delete-btn" title="删除相册" onclick="event.stopPropagation(); deleteAlbum('{album['name']}')">🗑️</button>
                </div>
            </li>
            '''
        
        tree_html += '</ul>'
        return tree_html
    
    def _generate_albums_json(self, albums: List[Dict[str, Any]]) -> str:
        """生成相册数据的 JSON 字符串"""
        import json
        
        albums_data = []
        for album in albums:
            album_data = {
                'name': album['name'],
                'image_count': len(album['images']),
                'images': []
            }
            
            for image in album['images']:
                album_data['images'].append({
                    'id': image.get('id', ''),
                    'file_name': image['file_name'],
                    'url': image['url'],
                    'display_url': image['display_url'],
                    'delete_url': image['delete_url'],
                    'size': image['size'],
                    'uploaded_at': image['uploaded_at']
                })
            
            albums_data.append(album_data)
        
        return json.dumps(albums_data, ensure_ascii=False, indent=2)

    
    def _get_enhanced_css(self) -> str:
        """获取增强版 CSS 样式（包含侧边栏）"""
        return """
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: #f5f7fa;
            display: flex;
            height: 100vh;
            overflow: hidden;
            margin: 0;
            padding: 0;
        }
        
        /* 侧边栏样式 */
        .sidebar {
            width: 300px;
            background: white;
            border-right: 1px solid #e0e0e0;
            display: flex;
            flex-direction: column;
            transition: transform 0.3s ease;
        }
        
        .sidebar.collapsed {
            transform: translateX(-280px);
        }
        
        .sidebar-header {
            padding: 20px;
            border-bottom: 1px solid #e0e0e0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
        }
        
        .sidebar-header h3 {
            font-size: 16px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .toggle-btn {
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            width: 30px;
            height: 30px;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        .toggle-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .sidebar-content {
            flex: 1;
            overflow-y: auto;
            padding: 15px;
        }
        
        .stats-summary {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 15px;
        }
        
        .stat-item {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
        }
        
        .stat-label {
            color: #666;
            font-size: 14px;
        }
        
        .stat-value {
            color: #667eea;
            font-weight: 600;
            font-size: 16px;
        }
        
        /* 相册树 */
        .album-tree {
            list-style: none;
        }
        
        .album-item {
            margin-bottom: 5px;
            border-radius: 8px;
            transition: all 0.3s;
            cursor: pointer;
        }
        
        .album-item:hover {
            background: #f8f9fa;
        }
        
        .album-item.selected {
            background: #e3f2fd;
        }
        
        .album-header {
            padding: 12px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .album-icon {
            font-size: 18px;
        }
        
        .album-name {
            flex: 1;
            font-size: 14px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        
        .album-count {
            background: #667eea;
            color: white;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
        }
        
        .album-delete-btn {
            background: transparent;
            border: none;
            color: #999;
            cursor: pointer;
            font-size: 14px;
            padding: 4px 8px;
            border-radius: 4px;
            opacity: 0;
            transition: all 0.3s;
            margin-left: auto;
        }
        
        .album-item:hover .album-delete-btn {
            opacity: 1;
        }
        
        .album-delete-btn:hover {
            background: #fee;
            color: #e74c3c;
        }
        
        /* 主内容区 */
        .main-content {
            flex: 1;
            display: flex;
            flex-direction: column;
            overflow-y: auto;
            overflow-x: hidden;
        }
        
        .header {
            background: white;
            padding: 20px 30px;
            border-bottom: 1px solid #e0e0e0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .header h1 {
            font-size: 24px;
            color: #333;
        }
        
        .header-actions {
            display: flex;
            gap: 10px;
        }
        
        .btn {
            padding: 10px 20px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }
        
        .btn-primary {
            background: #667eea;
            color: white;
        }
        
        .btn-primary:hover {
            background: #5568d3;
        }
        
        .btn-secondary {
            background: #f8f9fa;
            color: #333;
            border: 1px solid #e0e0e0;
        }
        
        .btn-secondary:hover {
            background: #e9ecef;
        }
        
        .btn-danger {
            background: #e74c3c;
            color: white;
        }
        
        .btn-danger:hover {
            background: #c0392b;
        }
        
        .btn-sm {
            padding: 6px 12px;
            font-size: 13px;
        }
        
        .controls {
            padding: 20px 30px;
            background: white;
            border-bottom: 1px solid #e0e0e0;
        }
        
        .search-box {
            margin-bottom: 15px;
        }
        
        .search-box input {
            width: 100%;
            padding: 12px 20px;
            font-size: 16px;
            border: 2px solid #e0e0e0;
            border-radius: 25px;
            outline: none;
            transition: all 0.3s;
        }
        
        .search-box input:focus {
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }
        
        .batch-actions {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .selected-count {
            margin-left: auto;
            color: #667eea;
            font-weight: 600;
        }
        
        /* 图片网格 */
        .image-grid {
            padding: 30px;
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 20px;
        }
        
        .image-card {
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            transition: all 0.3s;
            position: relative;
            display: flex;
            flex-direction: column;
            height: auto;
        }
        
        .image-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
        }
        
        .image-card.selected {
            outline: 3px solid #667eea;
        }
        
        .image-checkbox {
            position: absolute;
            top: 10px;
            left: 10px;
            width: 24px;
            height: 24px;
            z-index: 10;
            cursor: pointer;
            display: none;
        }
        
        .batch-mode .image-checkbox {
            display: block;
        }
        
        .image-wrapper {
            position: relative;
            width: 100%;
            padding-top: 75%;
            background: #f0f0f0;
            overflow: hidden;
            cursor: pointer;
            flex-shrink: 0;
        }
        
        .image-wrapper img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: opacity 0.3s;
        }
        
        .lazy-image {
            opacity: 0;
        }
        
        .lazy-image.loaded {
            opacity: 1;
        }
        
        .image-info {
            padding: 15px;
        }
        
        .image-name {
            font-weight: 600;
            color: #333;
            margin-bottom: 8px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        
        .image-meta {
            display: flex;
            gap: 8px;
            margin-bottom: 8px;
            flex-wrap: wrap;
        }
        
        .size-tag {
            font-size: 12px;
            padding: 4px 10px;
            background: #f0f0f0;
            border-radius: 12px;
            color: #666;
        }
        
        .image-date {
            font-size: 12px;
            color: #999;
        }
        
        /* 模态框 */
        .lightbox {
            display: none;
            position: fixed;
            z-index: 9999;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.95);
            cursor: pointer;
        }
        
        .lightbox-toolbar {
            position: absolute;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 10001;
        }
        
        .toolbar-btn {
            background: rgba(255, 255, 255, 0.2);
            border: none;
            color: white;
            padding: 10px 15px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.3s;
        }
        
        .toolbar-btn:hover {
            background: rgba(255, 255, 255, 0.3);
        }
        
        .lightbox-content {
            margin: auto;
            display: block;
            max-width: 90%;
            max-height: 90%;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            cursor: default;
        }
        
        .lightbox-close {
            position: absolute;
            top: 20px;
            right: 40px;
            color: #fff;
            font-size: 50px;
            font-weight: bold;
            cursor: pointer;
            z-index: 10000;
        }
        
        .lightbox-close:hover {
            color: #ccc;
        }
        
        .lightbox-caption {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            color: #fff;
            text-align: center;
            padding: 10px 20px;
            background: rgba(0, 0, 0, 0.7);
            border-radius: 10px;
            max-width: 80%;
        }
        
        .exif-panel {
            position: absolute;
            right: 20px;
            top: 80px;
            width: 300px;
            max-height: 80%;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            overflow-y: auto;
            z-index: 10001;
        }
        
        .exif-panel h4 {
            margin-bottom: 15px;
            font-size: 18px;
        }
        
        #exifContent {
            font-size: 14px;
            line-height: 1.6;
        }
        
        #exifContent div {
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        /* 对话框 */
        .dialog {
            position: fixed;
            z-index: 10000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .dialog-content {
            background: white;
            padding: 30px;
            border-radius: 12px;
            min-width: 400px;
        }
        
        .dialog-content h3 {
            margin-bottom: 20px;
        }
        
        .dialog-content input {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 16px;
            margin-bottom: 20px;
        }
        
        .dialog-actions {
            display: flex;
            gap: 10px;
            justify-content: flex-end;
        }
        
        .no-results {
            text-align: center;
            padding: 60px 20px;
            color: #999;
            font-size: 1.2em;
        }
        
        /* 响应式 */
        @media (max-width: 768px) {
            .sidebar {
                position: absolute;
                z-index: 1000;
                height: 100%;
            }
            
            .image-grid {
                grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                gap: 15px;
                padding: 15px;
            }
        }
        """

    
    def _get_enhanced_javascript_with_features(self) -> str:
        """获取增强版 JavaScript（包含所有功能）"""
        # 读取外部 JavaScript 文件
        js_file = Path(__file__).parent / 'enhanced_gallery_features.js'
        
        if js_file.exists():
            features_js = js_file.read_text(encoding='utf-8')
        else:
            features_js = "// 增强功能 JavaScript 文件未找到"
            self.logger.warning("enhanced_gallery_features.js 文件未找到")
        
        # 只返回增强版 JavaScript（不包含基础版，避免冲突）
        return features_js

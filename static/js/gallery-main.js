// 全局变量
        let albums = [];
        let currentAlbumId = null;
        let scrollZoneSpeed = 2.0;
        let scrollZoneInterval = null;
        let scrollZoneActive = false;
        let observer = null;
        let allImages = []; // 当前相册的所有图片
        let currentImageIndex = -1; // 当前查看的图片索引
        let sidebarPinned = false;
        let thumbnailQuality = 400; // 缩略图质量（分辨率）
        let sortField = 'name'; // 排序字段
        let sortDirection = 'asc'; // 排序方向
        let lazyLoadEnabled = true; // 懒加载开关
        let darkModeEnabled = false; // 暗夜模式开关

        // 初始化
        window.addEventListener('DOMContentLoaded', async () => {
            // 初始化 IndexedDB
            try {
                await initDB();
                console.log('[App] IndexedDB 初始化成功');
            } catch (e) {
                console.error('[App] IndexedDB 初始化失败:', e);
            }
            
            // 加载用户偏好设置
            loadUserPreferences();
            
            setupControls();
            setupScrollZone();
            setupLazyLoad();
            setupModal();
            setupSearch();
            setupSidebar();
            setupSettings();
            setupContextMenu();
            // setupModalFavoriteButton();  // 已移除，由 favorite-integration.js 处理
            
            // 加载相册列表
            await loadAlbums();
            
            // 默认加载全部图片
            setTimeout(() => {
                loadAllImages();
            }, 500);
        });

        // 设置模态框收藏按钮
        function setupModalFavoriteButton() {
            const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');
            if (modalFavoriteBtn) {
                modalFavoriteBtn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    console.log('🖱️ 点击模态框收藏按钮');
                    if (currentImageIndex >= 0 && currentImageIndex < allImages.length && window.favoriteIntegration) {
                        const imgData = allImages[currentImageIndex];
                        console.log('📷 当前图片 ID:', imgData.id, '文件名:', imgData.file_name);
                        await window.favoriteIntegration.toggleModalFavorite();
                        console.log('✓ 收藏状态已切换');
                    }
                });
            }
        }

        // 加载用户偏好设置
        function loadUserPreferences() {
            // 从 localStorage 加载设置
            const savedLazyLoad = localStorage.getItem('lazyLoadEnabled');
            const savedDarkMode = localStorage.getItem('darkModeEnabled');
            
            lazyLoadEnabled = savedLazyLoad !== 'false'; // 默认启用
            darkModeEnabled = savedDarkMode === 'true'; // 默认禁用
            
            // 应用暗夜模式
            if (darkModeEnabled) {
                document.body.classList.add('dark-mode');
            }
            
            // 更新图标状态
            updateDarkModeIcon(darkModeEnabled);
            updateLazyLoadIcon(lazyLoadEnabled);
            
            console.log('[Preferences] 懒加载:', lazyLoadEnabled, '暗夜模式:', darkModeEnabled);
        }

        // 切换暗夜模式
        function toggleDarkMode() {
            darkModeEnabled = !darkModeEnabled;
            document.body.classList.toggle('dark-mode', darkModeEnabled);
            localStorage.setItem('darkModeEnabled', darkModeEnabled);
            updateDarkModeIcon(darkModeEnabled);
            showToast(darkModeEnabled ? '已启用暗夜模式' : '已关闭暗夜模式', 'success');
        }

        // 更新暗夜模式图标
        function updateDarkModeIcon(enabled) {
            const icon = document.getElementById('darkModeIcon');
            if (icon) {
                icon.className = enabled ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
            }
        }

        // 切换懒加载
        function toggleLazyLoad() {
            lazyLoadEnabled = !lazyLoadEnabled;
            localStorage.setItem('lazyLoadEnabled', lazyLoadEnabled);
            updateLazyLoadIcon(lazyLoadEnabled);
            
            if (!lazyLoadEnabled) {
                // 关闭懒加载,立即加载所有图片
                loadAllThumbnails();
                showToast('已关闭懒加载,正在加载所有图片...', 'info');
            } else {
                // 启用懒加载,重新设置观察器
                setupLazyLoad();
                showToast('已启用懒加载', 'success');
            }
        }

        // 更新懒加载图标
        function updateLazyLoadIcon(enabled) {
            const icon = document.getElementById('lazyLoadIcon');
            if (icon) {
                icon.className = enabled ? 'fas fa-toggle-on' : 'fas fa-toggle-off';
            }
        }

        // 加载所有缩略图（关闭懒加载时使用）
        function loadAllThumbnails() {
            const allCanvases = document.querySelectorAll('.thumbnail-canvas[data-loading="true"]');
            allCanvases.forEach(canvas => {
                const imageUrl = canvas.dataset.imageUrl;
                const imageId = canvas.dataset.imageId;
                const maxSize = parseInt(canvas.dataset.maxSize) || thumbnailQuality;
                
                if (imageUrl && imageId) {
                    generateThumbnail(canvas, imageUrl, maxSize, imageId);
                }
            });
        }

        // 设置控件
        function setupControls() {
            // 排序方式选择
            document.getElementById('sortSelect').addEventListener('change', (e) => {
                sortField = e.target.value;
                if (currentAlbumId) {
                    loadImages(currentAlbumId);
                }
            });

            // 排序方向切换
            document.getElementById('sortToggleBtn').addEventListener('click', () => {
                toggleSortDirection();
                if (currentAlbumId) {
                    loadImages(currentAlbumId);
                }
            });

            document.getElementById('colCountSlider').addEventListener('input', (e) => {
                document.getElementById('colCountValue').textContent = e.target.value + ' 列';
                // 重新渲染当前视图
                if (currentAlbumId !== undefined) {
                    if (currentAlbumId === null) {
                        loadAllImages(); // 全部图片视图
                    } else {
                        loadImages(currentAlbumId); // 特定相册视图
                    }
                }
            });

            document.getElementById('thumbSizeSlider').addEventListener('input', (e) => {
                thumbnailQuality = parseInt(e.target.value);
                document.getElementById('thumbSizeValue').textContent = thumbnailQuality + ' px';
                // 重新加载当前视图以应用新质量
                if (currentAlbumId !== undefined) {
                    if (currentAlbumId === null) {
                        loadAllImages(); // 全部图片视图
                    } else {
                        loadImages(currentAlbumId); // 特定相册视图
                    }
                }
            });

            document.getElementById('scrollSpeedSlider').addEventListener('input', (e) => {
                scrollZoneSpeed = parseFloat(e.target.value);
                document.getElementById('scrollSpeedValue').textContent = scrollZoneSpeed.toFixed(1) + 'x';
            });
        }

        // 切换排序方向
        function toggleSortDirection() {
            sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
            const btn = document.getElementById('sortToggleBtn');
            const icon = btn.querySelector('i');
            
            // 更新图标
            if (sortDirection === 'asc') {
                icon.className = 'fas fa-arrow-down-short-wide';
            } else {
                icon.className = 'fas fa-arrow-up-wide-short';
            }
        }

        // 设置懒加载
        function setupLazyLoad() {
            observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const canvas = entry.target;
                        if (canvas.dataset.src && canvas.dataset.loaded !== 'true') {
                            canvas.dataset.loading = 'true';
                            const loader = canvas.parentElement.querySelector('.loading-indicator');
                            if (loader) loader.classList.remove('hidden');

                            // 获取 imageId
                            const imageId = canvas.dataset.imageId || canvas.dataset.src;
                            const maxSize = parseInt(canvas.dataset.maxSize) || thumbnailQuality;

                            // 加载并生成缩略图
                            generateThumbnail(canvas, canvas.dataset.src, maxSize, imageId)
                                .then(() => {
                                    canvas.dataset.loaded = 'true';
                                    canvas.dataset.loading = 'false';
                                    if (loader) loader.classList.add('hidden');
                                    observer.unobserve(canvas);
                                })
                                .catch(() => {
                                    canvas.dataset.loading = 'false';
                                    if (loader) loader.classList.add('hidden');
                                });
                        }
                    }
                });
            }, { rootMargin: '200px', threshold: 0 });
        }

        // 生成缩略图（保持原图比例）
        async function generateThumbnail(canvas, imageUrl, maxSize, imageId) {
            // 先检查 IndexedDB 缓存
            try {
                const cached = await getThumbnailFromDB(imageId, maxSize);
                if (cached && cached.blob) {
                    // 从缓存恢复
                    const img = new Image();
                    img.src = URL.createObjectURL(cached.blob);
                    await new Promise((resolve, reject) => {
                        img.onload = resolve;
                        img.onerror = reject;
                    });
                    
                    const ctx = canvas.getContext('2d');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    URL.revokeObjectURL(img.src);
                    
                    // 移除加载状态
                    canvas.dataset.loading = 'false';
                    const loader = canvas.parentElement.querySelector('.loading-indicator');
                    if (loader) loader.classList.add('hidden');
                    
                    console.log('[Thumbnail] 从缓存加载:', imageId);
                    return;
                }
            } catch (e) {
                console.warn('[Thumbnail] 缓存读取失败:', e);
            }
            
            // 生成新缩略图
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                
                img.onload = () => {
                    const ctx = canvas.getContext('2d');
                    
                    // 计算缩放比例（保持原图比例）
                    const scale = Math.min(maxSize / img.width, maxSize / img.height);
                    const width = Math.floor(img.width * scale);
                    const height = Math.floor(img.height * scale);
                    
                    // 设置 canvas 尺寸
                    canvas.width = width;
                    canvas.height = height;
                    
                    // 绘制图片
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // 保存到 IndexedDB
                    canvas.toBlob(blob => {
                        if (blob) {
                            saveThumbnailToDB({
                                id: `${imageId}_${maxSize}`,
                                blob: blob,
                                width: maxSize,
                                timestamp: Date.now(),
                                imageId: imageId
                            });
                            console.log('[Thumbnail] 已保存到缓存:', imageId);
                        }
                    }, 'image/jpeg', 0.8);
                    
                    // 移除加载状态
                    canvas.dataset.loading = 'false';
                    const loader = canvas.parentElement.querySelector('.loading-indicator');
                    if (loader) loader.classList.add('hidden');
                    
                    resolve();
                };
                
                img.onerror = () => {
                    canvas.dataset.loading = 'false';
                    const loader = canvas.parentElement.querySelector('.loading-indicator');
                    if (loader) loader.classList.add('hidden');
                    reject(new Error('图片加载失败'));
                };
                
                img.src = imageUrl;
            });
        }

        // 设置鼠标感应滚动
        function setupScrollZone() {
            document.addEventListener('mousemove', handleScrollZoneMouseMove);
            document.addEventListener('mouseleave', () => {
                hideScrollZones();
                stopScrollZone();
            });
        }

        function handleScrollZoneMouseMove(e) {
            const topZone = document.getElementById('topScrollZone');
            const bottomZone = document.getElementById('bottomScrollZone');
            const topRect = topZone.getBoundingClientRect();
            const bottomRect = bottomZone.getBoundingClientRect();

            if (e.clientY >= topRect.top && e.clientY <= topRect.bottom) {
                const intensity = 1 - ((e.clientY - topRect.top) / topRect.height);
                showScrollZones();
                startScrollZone(-1, intensity);
            } else if (e.clientY >= bottomRect.top && e.clientY <= bottomRect.bottom) {
                const intensity = (e.clientY - bottomRect.top) / bottomRect.height;
                showScrollZones();
                startScrollZone(1, intensity);
            } else {
                if (scrollZoneActive) {
                    hideScrollZones();
                    stopScrollZone();
                }
            }
        }

        function startScrollZone(direction, intensity) {
            if (scrollZoneActive) return;
            scrollZoneActive = true;
            scrollZoneInterval = setInterval(() => {
                const scrollAmount = 5 * intensity * scrollZoneSpeed * direction;
                window.scrollBy({ top: scrollAmount, behavior: 'instant' });
            }, 16);
        }

        function stopScrollZone() {
            scrollZoneActive = false;
            if (scrollZoneInterval) {
                clearInterval(scrollZoneInterval);
                scrollZoneInterval = null;
            }
        }

        function showScrollZones() {
            document.getElementById('topScrollZone').classList.add('visible');
            document.getElementById('bottomScrollZone').classList.add('visible');
        }

        function hideScrollZones() {
            document.getElementById('topScrollZone').classList.remove('visible');
            document.getElementById('bottomScrollZone').classList.remove('visible');
        }

        // 加载相册列表
        async function loadAlbums() {
            try {
                const response = await fetch('/api/albums');
                const data = await response.json();
                albums = data.data || [];
                renderAlbums();
                loadStats();
            } catch (error) {
                console.error('加载相册失败:', error);
            }
        }

        // 渲染相册列表
        function renderAlbums() {
            const container = document.getElementById('album-list');
            if (albums.length === 0) {
                container.innerHTML = '<div class="empty-state" style="color: #7f8c8d; padding: 2rem 0;">暂无相册</div>';
                
                // 重新添加收藏相册
                if (window.favoriteIntegration) {
                    window.favoriteIntegration.addFavoriteAlbum();
                }
                
                // 添加全部图片选项
                addAllImagesAlbum();
                return;
            }
            
            container.innerHTML = albums.map(album => `
                <div class="album-item ${album.id === currentAlbumId ? 'active' : ''}" 
                     data-album-id="${album.id}"
                     data-album-name="${escapeHtml(album.name)}"
                     data-image-count="${album.image_count}"
                     onclick="selectAlbum(${album.id})">
                    <div class="album-name">${escapeHtml(album.name)}</div>
                    <div class="album-count"><i class="fas fa-image"></i> ${album.image_count} 张图片</div>
                </div>
            `).join('');
            
            // 重新添加收藏相册
            if (window.favoriteIntegration) {
                window.favoriteIntegration.addFavoriteAlbum();
            }
            
            // 添加全部图片选项
            addAllImagesAlbum();
        }
        
        // 添加"全部图片"选项
        function addAllImagesAlbum() {
            const container = document.getElementById('album-list');
            if (!container) return;
            
            // 检查是否已存在
            let existingAllAlbum = container.querySelector('.all-images-album');
            if (existingAllAlbum) {
                existingAllAlbum.remove();
            }
            
            // 创建全部图片选项
            const allImagesAlbum = document.createElement('div');
            allImagesAlbum.className = 'album-item all-images-album' + (currentAlbumId === null ? ' active' : '');
            allImagesAlbum.dataset.albumId = 'all';
            allImagesAlbum.innerHTML = `
                <div class="album-name">
                    <i class="fas fa-images" style="color: #667eea; margin-right: 0.5rem;"></i>
                    全部图片
                </div>
                <div class="album-count" id="all-images-count">加载中...</div>
            `;
            
            // 点击加载全部图片
            allImagesAlbum.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                loadAllImages();
            });
            
            // 插入到收藏相册后面
            const favoriteAlbum = container.querySelector('.favorite-album');
            if (favoriteAlbum && favoriteAlbum.nextSibling) {
                container.insertBefore(allImagesAlbum, favoriteAlbum.nextSibling);
            } else {
                container.insertBefore(allImagesAlbum, container.firstChild);
            }
            
            // 更新全部图片数量
            updateAllImagesCount();
        }
        
        // 加载全部图片
        async function loadAllImages() {
            try {
                // 显示加载提示
                const galleryContainer = document.getElementById('gallery-container');
                if (galleryContainer) {
                    galleryContainer.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-spinner fa-spin"></i>
                            <p>正在加载全部图片...</p>
                        </div>
                    `;
                }
                
                // 设置当前相册为 null（表示全部图片）
                currentAlbumId = null;
                
                // 更新相册列表激活状态
                document.querySelectorAll('.album-item').forEach(item => {
                    item.classList.remove('active');
                });
                document.querySelector('.all-images-album')?.classList.add('active');
                
                // 获取所有图片（不传 album_id 参数）
                const response = await fetch('/api/images?page=1&page_size=1000');
                const data = await response.json();
                const images = data.data || [];
                const total = data.total || 0;
                
                console.log(`✓ 加载了 ${images.length}/${total} 张图片`);
                
                // 如果图片总数超过 1000，显示提示
                if (total > 1000) {
                    console.warn(`⚠️ 图片总数 ${total} 超过单次加载限制 1000，仅显示前 1000 张`);
                }
                
                // 渲染图片
                if (images.length === 0) {
                    if (galleryContainer) {
                        galleryContainer.innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-image"></i>
                                <p>还没有任何图片</p>
                            </div>
                        `;
                    }
                } else {
                    allImages = images;
                    renderGallery(images);
                    
                    // 如果有更多图片，显示提示
                    if (total > 1000) {
                        setTimeout(() => {
                            showToast(`显示前 1000 张图片，共 ${total} 张`, 'info');
                        }, 500);
                    }
                }
            } catch (error) {
                console.error('加载全部图片失败:', error);
                const galleryContainer = document.getElementById('gallery-container');
                if (galleryContainer) {
                    galleryContainer.innerHTML = `
                        <div class="empty-state">
                            <i class="fas fa-exclamation-triangle" style="color: #dc3545;"></i>
                            <p>加载失败</p>
                            <p style="font-size: 0.9rem; opacity: 0.7;">${error.message}</p>
                        </div>
                    `;
                }
            }
        }
        
        // 更新全部图片数量
        async function updateAllImagesCount() {
            try {
                const response = await fetch('/api/images?page=1&page_size=1');
                const data = await response.json();
                const count = data.total || 0;
                
                const countElement = document.getElementById('all-images-count');
                if (countElement) {
                    countElement.innerHTML = `<i class="fas fa-image"></i> ${count} 张图片`;
                }
            } catch (error) {
                console.error('更新全部图片数量失败:', error);
            }
        }

        // HTML 转义函数
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // 选择相册
        async function selectAlbum(albumId) {
            currentAlbumId = albumId;
            renderAlbums();
            await loadImages(albumId);
        }

        // 加载图片（一次性加载所有）
        async function loadImages(albumId) {
            try {
                // 不传递分页参数，获取所有图片
                const response = await fetch(`/api/images?album_id=${albumId}&page=1&page_size=1000`);
                const data = await response.json();
                const images = data.data || [];
                renderGallery(images);
            } catch (error) {
                console.error('加载图片失败:', error);
            }
        }

        // 渲染图片画廊（瀑布流）
        function renderGallery(images) {
            const container = document.getElementById('gallery-container');

            if (images.length === 0) {
                container.innerHTML = '<div class="empty-state"><i class="fas fa-image"></i><p>该相册暂无图片</p></div>';
                return;
            }

            // 排序图片
            const sortedImages = sortImages([...images]);
            
            // 保存排序后的图片数据（用于模态框导航）
            allImages = sortedImages;

            // 创建瀑布流布局
            const colCount = parseInt(document.getElementById('colCountSlider').value) || 4;
            const wrapper = document.createElement('div');
            wrapper.className = 'gallery-grid';

            const columns = [];
            for (let i = 0; i < colCount; i++) {
                const col = document.createElement('div');
                col.className = 'masonry-col';
                columns.push(col);
            }

            sortedImages.forEach((img, index) => {
                const card = createPhotoCard(img, index);
                const colIndex = index % colCount;
                columns[colIndex].appendChild(card);
            });

            columns.forEach(col => wrapper.appendChild(col));
            container.innerHTML = '';
            container.appendChild(wrapper);
        }

        // 排序图片
        function sortImages(images) {
            return images.sort((a, b) => {
                let comparison = 0;

                switch (sortField) {
                    case 'name':
                        // 使用中文本地化排序
                        comparison = a.file_name.localeCompare(b.file_name, 'zh-CN');
                        break;
                    case 'size':
                        // 按文件大小排序
                        comparison = a.size - b.size;
                        break;
                    case 'date':
                        // 按上传日期排序
                        comparison = new Date(a.uploaded_at) - new Date(b.uploaded_at);
                        break;
                }

                // 根据排序方向返回结果
                return sortDirection === 'asc' ? comparison : -comparison;
            });
        }

        // 创建图片卡片
        function createPhotoCard(imgData, index) {
            const card = document.createElement('div');
            card.className = 'photo-card';
            card.dataset.imageId = imgData.id;  // 添加图片 ID
            card.dataset.imageIndex = index;  // 添加索引
            
            // 修改点击事件，支持多选
            card.onclick = (e) => {
                // 如果点击的是复选框或收藏图标，不打开模态框
                if (e.target.closest('.image-checkbox') || e.target.closest('.card-favorite-icon')) {
                    return;
                }
                
                // Ctrl+点击：切换选中
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    if (window.selectionManager) {
                        window.selectionManager.toggleSelection(imgData.id, index);
                    }
                    return;
                }
                
                // Shift+点击：范围选择
                if (e.shiftKey && window.selectionManager && window.selectionManager.lastSelectedIndex !== -1) {
                    e.preventDefault();
                    window.selectionManager.selectRange(window.selectionManager.lastSelectedIndex, index);
                    return;
                }
                
                // 普通点击：打开模态框
                openModal(imgData, index);
            };

            const thumbContainer = document.createElement('div');
            thumbContainer.className = 'thumbnail-container';

            // 添加复选框
            const checkbox = document.createElement('div');
            checkbox.className = 'image-checkbox';
            checkbox.dataset.imageId = imgData.id;
            checkbox.onclick = (e) => {
                e.stopPropagation();
                if (window.selectionManager) {
                    window.selectionManager.toggleSelection(imgData.id, index);
                }
            };
            thumbContainer.appendChild(checkbox);

            // 添加收藏图标
            const favoriteIcon = document.createElement('div');
            favoriteIcon.className = 'card-favorite-icon';
            favoriteIcon.dataset.imageId = imgData.id;
            
            // 检查收藏状态并设置图标
            const isFavorited = (window.favoriteIntegration && window.favoriteIntegration.isFavorite(imgData.id)) || 
                               (imgData.is_favorite !== undefined && imgData.is_favorite);
            
            if (isFavorited) {
                favoriteIcon.innerHTML = '<i class="fas fa-heart"></i>';  // 实心爱心
                favoriteIcon.classList.add('favorited');
            } else {
                favoriteIcon.innerHTML = '<i class="far fa-heart"></i>';  // 空心爱心
            }
            
            // 如果图片数据中包含收藏状态，更新缓存
            if (imgData.is_favorite !== undefined && window.favoriteIntegration) {
                window.favoriteIntegration.favoriteCache.set(imgData.id, imgData.is_favorite);
            }
            
            favoriteIcon.onclick = async (e) => {
                e.stopPropagation();
                console.log('🖱️ 点击收藏图标，图片 ID:', imgData.id);
                
                if (!window.favoriteIntegration) {
                    console.error('❌ favoriteIntegration 未初始化');
                    alert('收藏功能未初始化，请刷新页面');
                    return;
                }
                
                try {
                    await window.favoriteIntegration.toggleCardFavorite(imgData.id);
                    
                    // 手动更新当前图标状态和图标样式
                    const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
                    const heartIcon = favoriteIcon.querySelector('i');
                    
                    if (isFavorite) {
                        favoriteIcon.classList.add('favorited');
                        heartIcon.className = 'fas fa-heart';  // 切换到实心
                        console.log('✓ 已添加收藏');
                    } else {
                        favoriteIcon.classList.remove('favorited');
                        heartIcon.className = 'far fa-heart';  // 切换到空心
                        console.log('✓ 已取消收藏');
                    }
                } catch (error) {
                    console.error('❌ 收藏操作失败:', error);
                    alert('收藏操作失败: ' + error.message);
                }
            };
            thumbContainer.appendChild(favoriteIcon);

            // 使用 Canvas 代替 img
            const canvas = document.createElement('canvas');
            canvas.className = 'thumbnail-canvas';
            canvas.dataset.src = imgData.url;
            canvas.dataset.loading = 'false';
            canvas.dataset.loaded = 'false';

            const loader = document.createElement('div');
            loader.className = 'loading-indicator hidden';
            loader.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

            // 缩略图尺寸显示
            const sizeBadge = document.createElement('div');
            sizeBadge.className = 'thumb-size-badge';
            sizeBadge.textContent = `${thumbnailQuality}px`;

            thumbContainer.appendChild(canvas);
            thumbContainer.appendChild(loader);
            thumbContainer.appendChild(sizeBadge);

            const infoName = document.createElement('div');
            infoName.className = 'card-info-filename';
            infoName.innerHTML = `<div class="file-name">${imgData.file_name}</div>`;

            const infoMeta = document.createElement('div');
            infoMeta.className = 'card-info-meta';
            infoMeta.innerHTML = `
                <span><i class="fas fa-hdd"></i> ${formatFileSize(imgData.size)}</span>
                <span><i class="far fa-calendar"></i> ${formatDate(imgData.uploaded_at)}</span>
            `;

            card.appendChild(thumbContainer);
            card.appendChild(infoName);
            card.appendChild(infoMeta);

            // 观察懒加载
            if (observer) {
                observer.observe(canvas);
            }

            return card;
        }

        // 上一页
        function prevPage() {
            if (currentPage > 1) {
                currentPage--;
                loadImages(currentAlbumId);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        }

        // 下一页
        function nextPage() {
            currentPage++;
            loadImages(currentAlbumId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // 加载统计信息
        async function loadStats() {
            try {
                const response = await fetch('/api/stats');
                const data = await response.json();
                document.getElementById('stats-albums').innerHTML = 
                    `<i class="fas fa-folder"></i> ${data.data.total_albums} 个相册`;
                document.getElementById('stats-images').innerHTML = 
                    `<i class="fas fa-image"></i> ${data.data.total_images} 张图片`;
            } catch (error) {
                console.error('加载统计失败:', error);
            }
        }

        // 格式化文件大小
        function formatFileSize(bytes) {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        }

        // 格式化日期
        function formatDate(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
        }

        // ==================== 高性能图片查看器 ====================
        class HighPerformanceModalViewer {
            constructor() {
                this.modal = document.getElementById('modal');
                this.modalContent = document.getElementById('modalContent');
                this.modalImage = document.getElementById('modalImage');
                
                // 状态管理
                this.scale = 1;
                this.translateX = 0;
                this.translateY = 0;
                this.isDragging = false;
                this.startX = 0;
                this.startY = 0;
                
                // 性能优化：RAF 标志
                this.rafId = null;
                this.needsUpdate = false;
                
                this.init();
            }
            
            init() {
                this.bindEvents();
                this.startRenderLoop();
            }
            
            bindEvents() {
                // 鼠标拖动
                this.modalContent.addEventListener('mousedown', this.onMouseDown.bind(this));
                document.addEventListener('mousemove', this.onMouseMove.bind(this));
                document.addEventListener('mouseup', this.onMouseUp.bind(this));
                
                // 触摸支持（移动端）
                this.modalContent.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
                this.modalContent.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
                this.modalContent.addEventListener('touchend', this.onTouchEnd.bind(this));
                
                // 滚轮事件
                this.modal.addEventListener('wheel', this.onWheel.bind(this), { passive: false });
                
                // 双击重置
                this.modalContent.addEventListener('dblclick', this.reset.bind(this));
            }
            
            // ========== 核心渲染方法（使用 RAF） ==========
            startRenderLoop() {
                const render = () => {
                    if (this.needsUpdate) {
                        this.updateTransform();
                        this.needsUpdate = false;
                    }
                    this.rafId = requestAnimationFrame(render);
                };
                render();
            }
            
            updateTransform() {
                // 核心优化：只修改 transform，不触发 reflow
                const transform = `translate(${this.translateX}px, ${this.translateY}px) scale(${this.scale})`;
                this.modalContent.style.transform = transform;
            }
            
            requestUpdate() {
                this.needsUpdate = true;
            }
            
            // ========== 鼠标事件处理 ==========
            onMouseDown(e) {
                if (e.button !== 0) return; // 只响应左键
                this.isDragging = true;
                this.startX = e.clientX - this.translateX;
                this.startY = e.clientY - this.translateY;
                this.modal.style.cursor = 'grabbing';
                e.preventDefault();
            }
            
            onMouseMove(e) {
                if (!this.isDragging) return;
                this.translateX = e.clientX - this.startX;
                this.translateY = e.clientY - this.startY;
                this.requestUpdate();
            }
            
            onMouseUp(e) {
                if (!this.isDragging) return;
                this.isDragging = false;
                this.modal.style.cursor = '';
            }
            
            // ========== 触摸事件（移动端） ==========
            onTouchStart(e) {
                if (e.touches.length === 1) {
                    const touch = e.touches[0];
                    this.isDragging = true;
                    this.startX = touch.clientX - this.translateX;
                    this.startY = touch.clientY - this.translateY;
                    e.preventDefault();
                }
            }
            
            onTouchMove(e) {
                if (this.isDragging && e.touches.length === 1) {
                    const touch = e.touches[0];
                    this.translateX = touch.clientX - this.startX;
                    this.translateY = touch.clientY - this.startY;
                    this.requestUpdate();
                    e.preventDefault();
                }
            }
            
            onTouchEnd(e) {
                this.isDragging = false;
            }
            
            // ========== 滚轮事件 ==========
            onWheel(e) {
                if (!this.modal.classList.contains('active')) return;
                e.preventDefault();
                
                // Ctrl+滚轮：缩放
                if (e.ctrlKey) {
                    const delta = e.deltaY > 0 ? -1 : 1;
                    const ratio = 1 + delta * 0.15;
                    const newScale = this.scale * ratio;
                    
                    if (newScale < 0.1 || newScale > 10) return;
                    
                    this.scale = newScale;
                    this.requestUpdate();
                } else {
                    // 普通滚轮：导航（防抖）
                    if (this.wheelTimeout) {
                        clearTimeout(this.wheelTimeout);
                    }
                    
                    this.wheelTimeout = setTimeout(() => {
                        if (e.deltaY < 0) {
                            prevImage();
                        } else if (e.deltaY > 0) {
                            nextImage();
                        }
                    }, 100);
                }
            }
            
            // ========== 工具方法 ==========
            reset() {
                this.scale = 1;
                this.translateX = 0;
                this.translateY = 0;
                this.requestUpdate();
            }
            
            destroy() {
                if (this.rafId) {
                    cancelAnimationFrame(this.rafId);
                }
            }
        }
        
        // 创建全局查看器实例
        let modalViewer = null;
        
        // 设置模态框
        function setupModal() {
            const modal = document.getElementById('modal');
            
            // 初始化高性能查看器
            modalViewer = new HighPerformanceModalViewer();
            
            // 点击背景关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeModal();
                }
            });

            // 键盘导航
            document.addEventListener('keydown', (e) => {
                if (!modal.classList.contains('active')) return;
                
                if (e.key === 'Escape') {
                    closeModal();
                } else if (e.key === 'ArrowLeft') {
                    prevImage();
                } else if (e.key === 'ArrowRight') {
                    nextImage();
                } else if (e.key === ' ' || e.key === 'Spacebar') {
                    // 空格键切换收藏
                    e.preventDefault(); // 防止页面滚动
                    if (window.favoriteIntegration && currentImageIndex >= 0 && currentImageIndex < allImages.length) {
                        const imgData = allImages[currentImageIndex];
                        console.log('🔑 空格键收藏，当前图片 ID:', imgData.id, '文件名:', imgData.file_name, '索引:', currentImageIndex);
                        window.favoriteIntegration.toggleCardFavorite(imgData.id).then(() => {
                            const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
                            
                            // 更新模态框收藏按钮状态和图标
                            const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');
                            if (modalFavoriteBtn) {
                                const modalIcon = modalFavoriteBtn.querySelector('i');
                                if (isFavorite) {
                                    modalFavoriteBtn.classList.add('favorited');
                                    modalFavoriteBtn.title = '取消收藏';
                                    if (modalIcon) modalIcon.className = 'fas fa-heart';  // 实心
                                } else {
                                    modalFavoriteBtn.classList.remove('favorited');
                                    modalFavoriteBtn.title = '收藏';
                                    if (modalIcon) modalIcon.className = 'far fa-heart';  // 空心
                                }
                            }
                            
                            // 更新图片库中对应卡片的收藏图标
                            const cardIcon = document.querySelector(`.card-favorite-icon[data-image-id="${imgData.id}"]`);
                            if (cardIcon) {
                                const heartIcon = cardIcon.querySelector('i');
                                if (isFavorite) {
                                    cardIcon.classList.add('favorited');
                                    if (heartIcon) heartIcon.className = 'fas fa-heart';  // 实心
                                } else {
                                    cardIcon.classList.remove('favorited');
                                    if (heartIcon) heartIcon.className = 'far fa-heart';  // 空心
                                }
                                console.log('✓ 已同步更新图片卡片收藏状态');
                            }
                            
                            console.log('✓ 空格键收藏状态已更新:', isFavorite ? '已收藏' : '未收藏');
                        });
                    }
                }
            });
        }

        function resetModalTransform() {
            if (modalViewer) {
                modalViewer.reset();
            }
        }

        // 打开模态框
        function openModal(imgData, index) {
            const modal = document.getElementById('modal');
            const modalImage = document.getElementById('modalImage');
            const modalInfo = document.getElementById('modalInfo');
            const modalLoader = document.getElementById('modalLoader');
            const modalFavoriteBtn = document.getElementById('modalFavoriteBtn');

            currentImageIndex = index;
            window.currentModalImage = imgData; // 保存当前图片数据
            console.log('📷 打开模态框，图片 ID:', imgData.id, '文件名:', imgData.file_name);
            
            modal.classList.add('active');
            modalLoader.classList.remove('hidden');
            resetModalTransform();

            // 显示图片信息
            modalInfo.innerHTML = `
                <div>${imgData.file_name}</div>
                <div style="font-size: 12px; opacity: 0.8; margin-top: 4px;">
                    ${formatFileSize(imgData.size)} · ${formatDate(imgData.uploaded_at)} · ${index + 1}/${allImages.length}
                </div>
            `;

            // 更新收藏按钮状态
            if (modalFavoriteBtn && window.favoriteIntegration) {
                const isFavorite = window.favoriteIntegration.isFavorite(imgData.id);
                const modalIcon = modalFavoriteBtn.querySelector('i');
                
                if (isFavorite) {
                    modalFavoriteBtn.classList.add('favorited');
                    modalFavoriteBtn.title = '取消收藏';
                    if (modalIcon) modalIcon.className = 'fas fa-heart';  // 实心
                } else {
                    modalFavoriteBtn.classList.remove('favorited');
                    modalFavoriteBtn.title = '收藏';
                    if (modalIcon) modalIcon.className = 'far fa-heart';  // 空心
                }
            }

            // 加载图片
            modalImage.src = imgData.url;
            modalImage.onload = () => {
                modalLoader.classList.add('hidden');
            };
        }

        // 关闭模态框
        function closeModal() {
            const modal = document.getElementById('modal');
            modal.classList.remove('active');
            currentImageIndex = -1;
            window.currentModalImage = null; // 清除当前图片数据
            console.log('❌ 关闭模态框');
        }

        // 上一张图片
        function prevImage() {
            if (currentImageIndex > 0) {
                openModal(allImages[currentImageIndex - 1], currentImageIndex - 1);
            }
        }

        // 下一张图片
        function nextImage() {
            if (currentImageIndex < allImages.length - 1) {
                openModal(allImages[currentImageIndex + 1], currentImageIndex + 1);
            }
        }

        // 设置搜索功能
        function setupSearch() {
            const searchInput = document.getElementById('searchInput');
            searchInput.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                filterAlbums(searchTerm);
            });
        }

        function filterAlbums(searchTerm) {
            const albumItems = document.querySelectorAll('.album-item');
            albumItems.forEach(item => {
                const albumName = item.querySelector('.album-name').textContent.toLowerCase();
                if (albumName.includes(searchTerm)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        }

        // 设置侧边栏
        function setupSidebar() {
            const sidebar = document.getElementById('sidebar');
            const pinBtn = document.getElementById('pinSidebarBtn');
            const resizeHelper = document.getElementById('resize-helper');
            const mainContent = document.querySelector('.main-content');
            
            let isPinned = false;
            let isResizing = false;
            let startX = 0;
            let startWidth = 0;

            // 加载保存的状态
            const savedPinned = localStorage.getItem('sidebarPinned') === 'true';
            const savedWidth = localStorage.getItem('sidebarWidth');
            
            if (savedWidth) {
                sidebar.style.width = savedWidth + 'px';
            }
            
            if (savedPinned) {
                isPinned = true;
                sidebar.classList.add('pinned');
                pinBtn.classList.add('pinned');
                document.body.classList.add('sidebar-pinned');
            }

            // 鼠标进入左侧边缘，显示侧边栏
            let edgeTimer = null;
            document.addEventListener('mousemove', (e) => {
                if (isPinned) return;
                
                if (e.clientX < 20) {
                    clearTimeout(edgeTimer);
                    sidebar.classList.add('show');
                } else if (e.clientX > sidebar.offsetWidth + 20) {
                    edgeTimer = setTimeout(() => {
                        if (!isPinned) {
                            sidebar.classList.remove('show');
                        }
                    }, 300);
                }
            });

            // 固定/取消固定
            pinBtn.addEventListener('click', () => {
                isPinned = !isPinned;
                pinBtn.classList.toggle('pinned', isPinned);
                sidebar.classList.toggle('pinned', isPinned);
                document.body.classList.toggle('sidebar-pinned', isPinned);
                
                if (isPinned) {
                    sidebar.classList.add('show');
                }
                
                localStorage.setItem('sidebarPinned', isPinned);
            });

            // 调整宽度
            resizeHelper.addEventListener('mousedown', (e) => {
                isResizing = true;
                startX = e.clientX;
                startWidth = sidebar.offsetWidth;
                resizeHelper.classList.add('resizing');
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
                e.preventDefault();
            });

            document.addEventListener('mousemove', (e) => {
                if (!isResizing) return;

                const deltaX = e.clientX - startX;
                const newWidth = startWidth + deltaX;
                
                // 限制宽度范围
                const minWidth = 200;
                const maxWidth = 600;
                const clampedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
                
                sidebar.style.width = clampedWidth + 'px';
                
                // 如果侧边栏固定，调整主内容区域
                if (isPinned) {
                    mainContent.style.marginLeft = clampedWidth + 'px';
                }
            });

            document.addEventListener('mouseup', () => {
                if (isResizing) {
                    isResizing = false;
                    resizeHelper.classList.remove('resizing');
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                    
                    // 保存宽度
                    localStorage.setItem('sidebarWidth', sidebar.offsetWidth);
                }
            });
        }

        // 设置面板功能
        function setupSettings() {
            const settingBtn = document.getElementById('settingBtn');
            const settingBar = document.getElementById('settingBar');
            let dragData = null;

            // 打开/关闭设置面板
            settingBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleSettingsModal();
            });

            // 点击外部关闭
            document.addEventListener('click', (e) => {
                if (settingBar.classList.contains('show') &&
                    !settingBar.contains(e.target) &&
                    e.target.id !== 'settingBtn') {
                    hideSettingsModal();
                }
            });

            // 拖动功能
            settingBar.querySelector('.settings-header').addEventListener('mousedown', (e) => {
                e.preventDefault();
                const rect = settingBar.getBoundingClientRect();
                dragData = { x: e.clientX - rect.left, y: e.clientY - rect.top };
                settingBar.style.cursor = 'grabbing';
            });

            document.addEventListener('mousemove', (e) => {
                if (!dragData) return;
                e.preventDefault();
                const newX = e.clientX - dragData.x;
                const newY = e.clientY - dragData.y;
                const maxX = window.innerWidth - settingBar.offsetWidth;
                const maxY = window.innerHeight - settingBar.offsetHeight;
                settingBar.style.left = `${Math.max(0, Math.min(newX, maxX))}px`;
                settingBar.style.top = `${Math.max(0, Math.min(newY, maxY))}px`;
            });

            document.addEventListener('mouseup', () => {
                dragData = null;
                if (settingBar) settingBar.style.cursor = '';
            });

            // 暗夜模式切换
            document.getElementById('darkModeLabel').addEventListener('click', toggleDarkMode);

            // 懒加载切换
            document.getElementById('lazyLoadLabel').addEventListener('click', toggleLazyLoad);

            // 缓存管理按钮
            document.getElementById('clearCurrentBtn').addEventListener('click', clearCurrentCache);
            document.getElementById('cleanOldBtn').addEventListener('click', () => {
                cleanOldCache(20); // 清理20天未访问的缓存
            });
            document.getElementById('clearAllBtn').addEventListener('click', () => {
                if (confirm('确定要清空所有缩略图缓存吗？')) {
                    clearAllCache();
                }
            });

            // 更新缓存信息
            updateStorageUsage();
        }

        function toggleSettingsModal() {
            const settingBar = document.getElementById('settingBar');
            if (settingBar.classList.contains('show')) {
                hideSettingsModal();
            } else {
                showSettingsModal();
            }
        }

        function showSettingsModal() {
            const settingBar = document.getElementById('settingBar');
            const settingBtn = document.getElementById('settingBtn');
            
            // 更新缓存信息（使用 IndexedDB）
            updateStorageUsage();
            
            settingBar.classList.remove('hidden');
            settingBar.classList.add('show');

            // 定位到按钮附近
            const btnRect = settingBtn.getBoundingClientRect();
            const modalRect = settingBar.getBoundingClientRect();
            let top = btnRect.bottom + 10;
            let left = btnRect.right - modalRect.width;
            
            if (top + modalRect.height > window.innerHeight) {
                top = btnRect.top - modalRect.height - 10;
            }
            if (left < 20) {
                left = 20;
            }
            
            settingBar.style.top = `${top}px`;
            settingBar.style.left = `${left}px`;
        }

        function hideSettingsModal() {
            const settingBar = document.getElementById('settingBar');
            settingBar.classList.remove('show');
            settingBar.classList.add('hidden');
        }

        // 更新存储使用情况（使用 IndexedDB 的函数）
        // 此函数已在 db.js 中定义，这里不需要重复实现

        function clearCurrentCache() {
            if (!currentAlbumId) {
                showToast('请先选择一个相册', 'warning');
                return;
            }
            
            // 清除当前相册的所有缩略图
            allImages.forEach(img => {
                [100, 200, 300, 400, 500, 600, 700, 800].forEach(size => {
                    deleteThumbnail(`${img.id}_${size}`);
                });
            });
            
            // 重新加载图片
            loadImages(currentAlbumId);
            updateStorageUsage();
            showToast('当前相册缓存已清除', 'success');
        }

        function clearAllCache() {
            // 清除所有缓存
            const keysToRemove = [];
            for (let key in localStorage) {
                if (key.startsWith('album_') && key.endsWith('_cache')) {
                    keysToRemove.push(key);
                }
            }
            
            keysToRemove.forEach(key => localStorage.removeItem(key));
            
            // 重新加载当前相册
            if (currentAlbumId) {
                loadImages(currentAlbumId);
            }
            
            updateStorageUsage();
            showToast('所有缓存已清除', 'success');
        }

        // 右键菜单功能
        function setupContextMenu() {
            const contextMenu = document.getElementById('contextMenu');
            const albumContextMenu = document.getElementById('albumContextMenu');
            let currentImageData = null;
            let currentAlbumData = null;

            // 为图片卡片添加右键事件
            document.addEventListener('contextmenu', (e) => {
                // 检查是否点击相册
                const albumItem = e.target.closest('.album-item');
                if (albumItem) {
                    e.preventDefault();
                    
                    // 隐藏图片菜单
                    contextMenu.classList.remove('show');
                    contextMenu.classList.add('hidden');
                    
                    // 获取相册数据
                    const albumId = parseInt(albumItem.dataset.albumId);
                    const albumName = albumItem.dataset.albumName;
                    const imageCount = parseInt(albumItem.dataset.imageCount);
                    
                    currentAlbumData = { id: albumId, name: albumName, image_count: imageCount };
                    
                    // 更新菜单信息
                    document.getElementById('ctxAlbumName').textContent = albumName;
                    document.getElementById('ctxAlbumCount').textContent = imageCount;
                    
                    // 显示相册菜单
                    albumContextMenu.classList.remove('hidden');
                    albumContextMenu.classList.add('show');
                    
                    // 定位菜单
                    positionContextMenu(albumContextMenu, e.clientX, e.clientY);
                    
                    // 添加激活样式
                    albumItem.classList.add('context-menu-active');
                    albumContextMenu.currentItem = albumItem;
                    
                    return;
                }

                // 检查是否点击图片卡片
                const card = e.target.closest('.photo-card');
                if (!card) {
                    contextMenu.classList.remove('show');
                    contextMenu.classList.add('hidden');
                    albumContextMenu.classList.remove('show');
                    albumContextMenu.classList.add('hidden');
                    return;
                }

                e.preventDefault();
                
                // 隐藏相册菜单
                albumContextMenu.classList.remove('show');
                albumContextMenu.classList.add('hidden');
                
                // 获取图片数据
                const index = parseInt(card.dataset.imageIndex);
                currentImageData = allImages[index];
                
                if (!currentImageData) return;

                // 显示图片菜单
                contextMenu.classList.remove('hidden');
                contextMenu.classList.add('show');
                
                // 定位菜单
                positionContextMenu(contextMenu, e.clientX, e.clientY);
                
                // 添加激活样式
                card.classList.add('context-menu-active');
                
                // 保存当前卡片引用
                contextMenu.currentCard = card;
            });

            // 点击外部关闭菜单
            document.addEventListener('click', () => {
                if (contextMenu.currentCard) {
                    contextMenu.currentCard.classList.remove('context-menu-active');
                }
                if (albumContextMenu.currentItem) {
                    albumContextMenu.currentItem.classList.remove('context-menu-active');
                }
                contextMenu.classList.remove('show');
                contextMenu.classList.add('hidden');
                albumContextMenu.classList.remove('show');
                albumContextMenu.classList.add('hidden');
            });

            // 图片菜单项点击事件
            document.getElementById('ctxCopyUrl').addEventListener('click', () => {
                if (currentImageData) {
                    copyToClipboard(currentImageData.url);
                    showToast('链接已复制', 'success');
                }
                contextMenu.classList.add('hidden');
            });

            document.getElementById('ctxOpenNew').addEventListener('click', () => {
                if (currentImageData) {
                    window.open(currentImageData.url, '_blank');
                }
                contextMenu.classList.add('hidden');
            });

            document.getElementById('ctxDelete').addEventListener('click', async () => {
                if (currentImageData && confirm('确定要删除这张图片吗？')) {
                    await deleteImage(currentImageData);
                }
                contextMenu.classList.add('hidden');
            });

            // 相册菜单项点击事件
            document.getElementById('ctxAlbumOpen').addEventListener('click', () => {
                if (currentAlbumData) {
                    selectAlbum(currentAlbumData.id);
                }
                albumContextMenu.classList.add('hidden');
            });

            document.getElementById('ctxAlbumDelete').addEventListener('click', async () => {
                if (currentAlbumData) {
                    const confirmMsg = `确定要删除相册"${currentAlbumData.name}"吗？\n\n` +
                        `• 相册包含 ${currentAlbumData.image_count} 张图片\n` +
                        `• 将删除所有图片记录（数据库中）\n` +
                        `• ImgBB 上的图片不会被删除\n` +
                        `• 此操作不可撤销\n\n` +
                        `是否继续？`;
                    
                    if (confirm(confirmMsg)) {
                        await deleteAlbum(currentAlbumData.id, currentAlbumData.name);
                    }
                }
                albumContextMenu.classList.add('hidden');
            });
        }

        function positionContextMenu(menu, x, y) {
            const menuRect = menu.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            let left = x;
            let top = y;

            // 防止超出右边
            if (x + menuRect.width > viewportWidth) {
                left = viewportWidth - menuRect.width - 10;
            }

            // 防止超出底部
            if (y + menuRect.height > viewportHeight) {
                top = viewportHeight - menuRect.height - 10;
            }

            menu.style.left = left + 'px';
            menu.style.top = top + 'px';
        }

        async function deleteImage(imageData) {
            try {
                const response = await fetch(`/api/images/${imageData.id}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    showToast('图片已删除', 'success');
                    
                    // 从数组中移除
                    const index = allImages.findIndex(img => img.id === imageData.id);
                    if (index > -1) {
                        allImages.splice(index, 1);
                    }
                    
                    // 重新渲染
                    renderGallery(allImages);
                    
                    // 更新统计
                    loadStats();
                } else {
                    showToast('删除失败', 'error');
                }
            } catch (error) {
                console.error('删除图片失败:', error);
                showToast('删除失败', 'error');
            }
        }

        // 删除相册
        async function deleteAlbum(albumId, albumName) {
            try {
                showToast('正在删除相册...', 'info');
                
                const response = await fetch(`/api/albums/${albumId}`, {
                    method: 'DELETE'
                });

                const result = await response.json();

                if (response.ok) {
                    showToast(`相册"${albumName}"删除成功！已删除 ${result.deleted_images || 0} 条图片记录。`, 'success');
                    
                    // 如果删除的是当前选中的相册，清空显示
                    if (currentAlbumId === albumId) {
                        currentAlbumId = null;
                        document.getElementById('gallery-container').innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-folder-open"></i>
                                <p>请选择相册查看图片</p>
                            </div>
                        `;
                    }
                    
                    // 重新加载相册列表
                    await loadAlbums();
                    
                    // 更新统计
                    loadStats();
                } else {
                    showToast(result.error?.message || result.detail || '删除失败', 'error');
                }
            } catch (error) {
                console.error('删除相册失败:', error);
                showToast('删除相册失败: ' + error.message, 'error');
            }
        }

        function copyToClipboard(text) {
            if (navigator.clipboard) {
                navigator.clipboard.writeText(text);
            } else {
                // 降级方案
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            }
        }

        function showToast(message, type = 'info') {
            // 创建 toast 元素
            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.textContent = message;
            toast.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : type === 'warning' ? '#ffc107' : '#17a2b8'};
                color: ${type === 'warning' ? '#000' : '#fff'};
                padding: 1rem 1.5rem;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                z-index: 10000;
                animation: slideIn 0.3s ease-out;
            `;
            
            document.body.appendChild(toast);
            
            // 3秒后移除
            setTimeout(() => {
                toast.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
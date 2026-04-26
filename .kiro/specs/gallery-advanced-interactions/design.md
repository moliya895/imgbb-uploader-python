好的！让我基于需求文档生成设计文档内容，您可以复制粘贴到 design.md 文件中。

# 设计文档 - 图片库高级交互功能

## 概述

本文档描述了图片库高级交互功能的技术设计，包括多选图片、批量操作、爱心收藏、收藏相册、滚轮导航和 Ctrl+滚轮缩放等功能的实现方案。

## 系统架构

### 前端架构

┌─────────────────────────────────────────────────────────┐ │ Gallery System │ │ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │ │ │ Image │ │ Selection │ │ Favorite │ │ │ │ Manager │ │ Manager │ │ Manager │ │ │ └──────────────┘ └──────────────┘ └──────────────┘ │ │ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │ │ │ Modal │ │ Keyboard │ │ Batch │ │ │ │ Viewer │ │ Handler │ │ Operations │ │ │ └──────────────┘ └──────────────┘ └──────────────┘ │ └─────────────────────────────────────────────────────────┘ │ ▼ ┌─────────────────────────────────────────────────────────┐ │ API Client │ └─────────────────────────────────────────────────────────┘ │ ▼ ┌─────────────────────────────────────────────────────────┐ │ Backend API (FastAPI) │ │ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ │ │ │ Image │ │ Favorite │ │ Batch │ │ │ │ Service │ │ Service │ │ Service │ │ │ └──────────────┘ └──────────────┘ └──────────────┘ │ └─────────────────────────────────────────────────────────┘ │ ▼ ┌─────────────────────────────────────────────────────────┐ │ Database (SQLite/MySQL) │ │ ┌──────────────┐ ┌──────────────┐ │ │ │ images │ │ albums │ │ │ │ + is_favorite│ │ │ │ │ │ + favorited_at│ │ │ │ │ └──────────────┘ └──────────────┘ │ └─────────────────────────────────────────────────────────┘


## 核心组件设计

### 1. SelectionManager (选择管理器)

**职责**: 管理图片的多选状态和选择逻辑

**类结构**:
```javascript
class SelectionManager {
    constructor() {
        this.selectedImages = new Set();  // 选中的图片 ID 集合
        this.lastSelectedIndex = -1;      // 上次选中的图片索引
        this.imageList = [];              // 当前图片列表
        this.listeners = [];              // 事件监听器
    }
    
    // 核心方法
    toggleSelection(imageId)              // 切换单个图片的选中状态
    selectRange(startIndex, endIndex)     // 选中范围内的所有图片
    selectAll()                           // 全选
    clearSelection()                      // 清空选中
    isSelected(imageId)                   // 检查图片是否被选中
    getSelectedImages()                   // 获取所有选中的图片
    getSelectedCount()                    // 获取选中数量
    
    // 事件处理
    handleClick(imageId, event)           // 处理点击事件（支持 Ctrl/Shift）
    handleCheckboxChange(imageId)         // 处理复选框变化
    
    // 事件通知
    on(event, callback)                   // 注册事件监听器
    emit(event, data)                     // 触发事件
}
选择逻辑:

单击复选框: 切换该图片的选中状态
Ctrl+点击图片: 切换该图片的选中状态（多选模式）
Shift+点击图片: 选中从上次选中位置到当前位置的所有图片
Ctrl+A: 全选当前页面的所有图片
Escape: 取消所有选中
状态管理:

// 选中状态数据结构
{
    selectedImages: Set<number>,      // 选中的图片 ID 集合
    lastSelectedIndex: number,        // 上次选中的索引
    imageList: Array<Object>          // 当前图片列表引用
}
2. FavoriteManager (收藏管理器)
职责: 管理图片的收藏状态和收藏相册

类结构:

class FavoriteManager {
    constructor(apiClient) {
        this.apiClient = apiClient;
        this.favoriteCache = new Map();   // 收藏状态缓存
        this.listeners = [];
    }
    
    // 核心方法
    async toggleFavorite(imageId)         // 切换收藏状态
    async addFavorite(imageId)            // 添加收藏
    async removeFavorite(imageId)         // 移除收藏
    isFavorite(imageId)                   // 检查是否已收藏
    async getFavorites()                  // 获取所有收藏的图片
    
    // 缓存管理
    updateCache(imageId, isFavorite)      // 更新缓存
    clearCache()                          // 清空缓存
    
    // 事件通知
    on(event, callback)
    emit(event, data)
}
收藏状态持久化:

前端使用 Map 缓存收藏状态，减少 API 调用
后端在数据库中持久化收藏状态
收藏操作失败时回滚前端状态
收藏相册实现:

// 虚拟相册对象
const FAVORITES_ALBUM = {
    id: -1,                    // 特殊 ID，表示收藏相册
    name: '❤️ 收藏',
    isVirtual: true,           // 标记为虚拟相册
    icon: '❤️'
};

// 在相册列表中插入收藏相册
function renderAlbumList(albums) {
    const albumsWithFavorites = [FAVORITES_ALBUM, ...albums];
    // 渲染逻辑...
}

// 加载收藏相册的图片
async function loadFavoritesAlbum() {
    const favorites = await favoriteManager.getFavorites();
    imageManager.renderImages(favorites);
}
3. BatchOperations (批量操作)
职责: 处理批量删除、复制、移动操作

类结构:

class BatchOperations {
    constructor(apiClient, selectionManager) {
        this.apiClient = apiClient;
        this.selectionManager = selectionManager;
    }
    
    // 批量操作方法
    async batchDelete(imageIds)           // 批量删除
    async batchCopy(imageIds, targetAlbumId)  // 批量复制
    async batchMove(imageIds, targetAlbumId)  // 批量移动
    
    // UI 交互
    showAlbumSelector(excludeAlbumId)     // 显示相册选择对话框
    showConfirmDialog(operation, count)   // 显示确认对话框
    showProgressDialog(operation, total)  // 显示进度对话框
    
    // 进度跟踪
    updateProgress(current, total)        // 更新进度
    handlePartialFailure(results)         // 处理部分失败的情况
}
批量操作流程:

1. 用户选择多张图片
2. 用户点击批量操作按钮（删除/复制/移动）
3. 显示确认对话框或相册选择对话框
4. 用户确认操作
5. 显示进度对话框
6. 调用后端批量 API
7. 更新前端 UI（移除/保持图片）
8. 显示操作结果（成功/部分失败）
9. 清空选中状态（删除/移动）或保持选中（复制）
错误处理:

// 批量操作结果结构
{
    success: [1, 2, 3],        // 成功的图片 ID
    failed: [                  // 失败的图片 ID 和原因
        { id: 4, reason: 'Not found' },
        { id: 5, reason: 'Permission denied' }
    ],
    total: 5
}
4. ModalViewer 增强
新增功能:

滚轮导航（上一张/下一张）
Ctrl+滚轮缩放（已有，需确保正常工作）
爱心收藏按钮
滚轮导航实现:

class ModalViewer {
    // ... 现有代码 ...
    
    handleWheel(event) {
        // 检查是否按住 Ctrl 键
        if (event.ctrlKey) {
            // 执行缩放操作（现有功能）
            this.handleZoom(event);
            return;
        }
        
        // 防抖动处理
        if (this.wheelTimeout) {
            clearTimeout(this.wheelTimeout);
        }
        
        this.wheelTimeout = setTimeout(() => {
            // 向上滚动 = 上一张
            if (event.deltaY < 0) {
                this.previousImage();
            }
            // 向下滚动 = 下一张
            else if (event.deltaY > 0) {
                this.nextImage();
            }
        }, 100);  // 100ms 防抖
        
        event.preventDefault();
    }
    
    handleZoom(event) {
        // 现有的 Ctrl+滚轮缩放逻辑
        event.preventDefault();
        
        const delta = -event.deltaY * 0.001;
        const newScale = this.transform.scale * (1 + delta);
        
        // 获取鼠标相对于图片的位置
        const rect = this.imageElement.getBoundingClientRect();
        const centerX = event.clientX - rect.left - rect.width / 2;
        const centerY = event.clientY - rect.top - rect.height / 2;
        
        // 缩放
        this.zoomTo(newScale, centerX, centerY);
    }
}
爱心收藏按钮:

// 在 Modal Viewer 中添加爱心按钮
createModalContainer() {
    // ... 现有代码 ...
    
    modal.innerHTML = `
        <div class="modal-backdrop"></div>
        <div class="modal-content">
            <button class="modal-close" aria-label="关闭">&times;</button>
            <button class="modal-favorite" aria-label="收藏">
                <span class="heart-icon">♡</span>
            </button>
            <button class="modal-prev" aria-label="上一张"><</button>
            <button class="modal-next" aria-label="下一张">&gt;</button>
            <!-- ... 其他内容 ... -->
        </div>
    `;
}

// 绑定收藏按钮事件
bindFavoriteButton() {
    const favoriteBtn = this.container.querySelector('.modal-favorite');
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', () => {
            this.toggleFavorite();
        });
    }
}

async toggleFavorite() {
    if (!this.currentImage) return;
    
    const imageId = this.currentImage.id;
    const isFavorite = await favoriteManager.toggleFavorite(imageId);
    
    // 更新按钮状态
    this.updateFavoriteButton(isFavorite);
}

updateFavoriteButton(isFavorite) {
    const heartIcon = this.container.querySelector('.heart-icon');
    if (heartIcon) {
        heartIcon.textContent = isFavorite ? '♥' : '♡';
        heartIcon.classList.toggle('favorited', isFavorite);
    }
}
5. KeyboardHandler 增强
新增快捷键:

// 在初始化时注册新快捷键
initShortcuts() {
    // 现有快捷键...
    
    // 多选相关
    this.register('Ctrl+A', () => {
        selectionManager.selectAll();
    }, '全选', 'image');
    
    this.register('Escape', () => {
        selectionManager.clearSelection();
    }, '取消选中', 'image');
    
    this.register('Delete', () => {
        if (selectionManager.getSelectedCount() > 0) {
            batchOperations.batchDelete(
                selectionManager.getSelectedImages()
            );
        }
    }, '删除选中的图片', 'image');
    
    // 收藏相关
    this.register('F', () => {
        if (modalViewer.currentImage) {
            favoriteManager.toggleFavorite(
                modalViewer.currentImage.id
            );
        }
    }, '收藏/取消收藏', 'image');
    
    // 帮助面板
    this.register('?', () => {
        this.showHelp();
    }, '显示快捷键帮助', 'help');
}
数据库设计
数据库迁移
修改 images 表:

-- 添加收藏相关字段
ALTER TABLE images 
ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE NOT NULL;

ALTER TABLE images 
ADD COLUMN favorited_at DATETIME NULL;

-- 创建索引以优化收藏查询
CREATE INDEX idx_images_favorite ON images(is_favorite, favorited_at DESC);
Python 迁移脚本 (
migrate_add_favorites.py
):

"""
添加收藏功能的数据库迁移脚本
"""
from sqlalchemy import Boolean, DateTime, Index
from app.database import engine, Base
from app.models import Image

def upgrade():
    """添加收藏字段"""
    with engine.connect() as conn:
        # 添加 is_favorite 字段
        conn.execute("""
            ALTER TABLE images 
            ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE NOT NULL
        """)
        
        # 添加 favorited_at 字段
        conn.execute("""
            ALTER TABLE images 
            ADD COLUMN favorited_at DATETIME NULL
        """)
        
        # 创建索引
        conn.execute("""
            CREATE INDEX idx_images_favorite 
            ON images(is_favorite, favorited_at DESC)
        """)
        
        conn.commit()
        print("✅ 收藏功能迁移完成")

def downgrade():
    """回滚收藏字段"""
    with engine.connect() as conn:
        conn.execute("DROP INDEX IF EXISTS idx_images_favorite")
        conn.execute("ALTER TABLE images DROP COLUMN favorited_at")
        conn.execute("ALTER TABLE images DROP COLUMN is_favorite")
        conn.commit()
        print("✅ 收藏功能回滚完成")

if __name__ == '__main__':
    upgrade()
更新 Image 模型
修改 
models.py
:

class Image(Base):
    """图片模型"""
    
    __tablename__ = 'images'
    
    # 现有字段...
    id = Column(Integer, primary_key=True, autoincrement=True)
    album_id = Column(Integer, ForeignKey('albums.id', ondelete='CASCADE'), nullable=False, index=True)
    file_name = Column(String(255), nullable=False, index=True)
    file_path = Column(String(1000), nullable=False)
    url = Column(String(500), nullable=False)
    display_url = Column(String(500), nullable=False)
    delete_url = Column(String(500), nullable=False)
    size = Column(BigInteger, nullable=False)
    uploaded_at = Column(DateTime, server_default=func.now(), nullable=False)
    
    # 新增收藏字段
    is_favorite = Column(Boolean, default=False, nullable=False)
    favorited_at = Column(DateTime, nullable=True)
    
    # 关系定义
    album = relationship('Album', back_populates='images')
    
    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'album_id': self.album_id,
            'album_name': self.album.name if self.album else None,
            'file_name': self.file_name,
            'file_path': self.file_path,
            'url': self.url,
            'display_url': self.display_url,
            'delete_url': self.delete_url,
            'size': self.size,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'is_favorite': self.is_favorite,  # 新增
            'favorited_at': self.favorited_at.isoformat() if self.favorited_at else None  # 新增
        }

# 添加收藏索引
Index('idx_images_favorite', Image.is_favorite, Image.favorited_at.desc())
后端 API 设计
1. 收藏相关 API
FavoriteService (
favorite_service.py
):

"""
收藏服务

提供图片收藏的业务逻辑处理
"""
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

from app.models import Image, Album

class FavoriteService:
    """收藏服务类"""
    
    @staticmethod
    def add_favorite(db: Session, image_id: int) -> bool:
        """
        添加收藏
        
        参数：
            db: 数据库会话
            image_id: 图片 ID
            
        返回：
            是否成功
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        if not image:
            return False
        
        image.is_favorite = True
        image.favorited_at = func.now()
        db.commit()
        
        return True
    
    @staticmethod
    def remove_favorite(db: Session, image_id: int) -> bool:
        """
        移除收藏
        
        参数：
            db: 数据库会话
            image_id: 图片 ID
            
        返回：
            是否成功
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        if not image:
            return False
        
        image.is_favorite = False
        image.favorited_at = None
        db.commit()
        
        return True
    
    @staticmethod
    def get_favorites(
        db: Session,
        page: int = 1,
        page_size: int = 50
    ) -> tuple[List[Image], int]:
        """
        获取所有收藏的图片
        
        参数：
            db: 数据库会话
            page: 页码
            page_size: 每页数量
            
        返回：
            (图片列表, 总数)
        """
        query = db.query(Image).filter(Image.is_favorite == True)
        
        # 获取总数
        total = query.count()
        
        # 应用分页，按收藏时间倒序
        offset = (page - 1) * page_size
        images = query.order_by(Image.favorited_at.desc()).limit(page_size).offset(offset).all()
        
        return images, total
    
    @staticmethod
    def is_favorite(db: Session, image_id: int) -> bool:
        """
        检查图片是否已收藏
        
        参数：
            db: 数据库会话
            image_id: 图片 ID
            
        返回：
            是否已收藏
        """
        image = db.query(Image).filter(Image.id == image_id).first()
        return image.is_favorite if image else False
API 路由 (
favorites.py
):

"""
收藏相关 API 路由
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.services.favorite_service import FavoriteService
from app.schemas import ImageResponse, PaginatedResponse

router = APIRouter(prefix="/api/images", tags=["favorites"])

@router.post("/{image_id}/favorite", response_model=dict)
def add_favorite(image_id: int, db: Session = Depends(get_db)):
    """添加收藏"""
    success = FavoriteService.add_favorite(db, image_id)
    if not success:
        raise HTTPException(status_code=404, detail="图片不存在")
    
    return {"success": True, "message": "收藏成功"}

@router.delete("/{image_id}/favorite", response_model=dict)
def remove_favorite(image_id: int, db: Session = Depends(get_db)):
    """移除收藏"""
    success = FavoriteService.remove_favorite(db, image_id)
    if not success:
        raise HTTPException(status_code=404, detail="图片不存在")
    
    return {"success": True, "message": "取消收藏成功"}

@router.get("/favorites", response_model=PaginatedResponse)
def get_favorites(
    page: int = 1,
    page_size: int = 50,
    db: Session = Depends(get_db)
):
    """获取所有收藏的图片"""
    images, total = FavoriteService.get_favorites(db, page, page_size)
    
    return {
        "data": [img.to_dict() for img in images],
        "total": total,
        "page": page,
        "page_size": page_size
    }
2. 批量操作 API
BatchService (
batch_service.py
):

"""
批量操作服务

提供批量删除、复制、移动的业务逻辑处理
"""
from typing import List, Dict
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models import Image, Album
from app.services.image_service import ImageService

class BatchService:
    """批量操作服务类"""
    
    MAX_BATCH_SIZE = 100  # 单次批量操作最大数量
    
    @staticmethod
    def batch_delete(db: Session, image_ids: List[int]) -> Dict:
        """
        批量删除图片
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            
        返回：
            操作结果字典
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        success = []
        failed = []
        
        for image_id in image_ids:
            try:
                result, delete_url = ImageService.delete_image(db, image_id)
                if result:
                    success.append(image_id)
                else:
                    failed.append({"id": image_id, "reason": "图片不存在"})
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }
    
    @staticmethod
    def batch_copy(db: Session, image_ids: List[int], target_album_id: int) -> Dict:
        """
        批量复制图片到目标相册
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            target_album_id: 目标相册 ID
            
        返回：
            操作结果字典
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        # 验证目标相册是否存在
        target_album = db.query(Album).filter(Album.id == target_album_id).first()
        if not target_album:
            raise ValueError("目标相册不存在")
        
        success = []
        failed = []
        
        for image_id in image_ids:
            try:
                # 获取原图片
                original = db.query(Image).filter(Image.id == image_id).first()
                if not original:
                    failed.append({"id": image_id, "reason": "图片不存在"})
                    continue
                
                # 创建副本
                new_image = Image(
                    album_id=target_album_id,
                    file_name=original.file_name,
                    file_path=original.file_path,
                    url=original.url,
                    display_url=original.display_url,
                    delete_url=original.delete_url,
                    size=original.size,
                    is_favorite=False  # 复制的图片不继承收藏状态
                )
                db.add(new_image)
                success.append(image_id)
                
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 更新目标相册的 updated_at
        target_album.updated_at = func.now()
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }
    
    @staticmethod
    def batch_move(db: Session, image_ids: List[int], target_album_id: int) -> Dict:
        """
        批量移动图片到目标相册
        
        参数：
            db: 数据库会话
            image_ids: 图片 ID 列表
            target_album_id: 目标相册 ID
            
        返回：
            操作结果字典
        """
        if len(image_ids) > BatchService.MAX_BATCH_SIZE:
            raise ValueError(f"单次批量操作不能超过 {BatchService.MAX_BATCH_SIZE} 张图片")
        
        # 验证目标相册是否存在
        target_album = db.query(Album).filter(Album.id == target_album_id).first()
        if not target_album:
            raise ValueError("目标相册不存在")
        
        success = []
        failed = []
        source_album_ids = set()
        
        for image_id in image_ids:
            try:
                image = db.query(Image).filter(Image.id == image_id).first()
                if not image:
                    failed.append({"id": image_id, "reason": "图片不存在"})
                    continue
                
                # 记录源相册 ID
                source_album_ids.add(image.album_id)
                
                # 移动图片
                image.album_id = target_album_id
                success.append(image_id)
                
            except Exception as e:
                failed.append({"id": image_id, "reason": str(e)})
        
        # 更新所有涉及的相册的 updated_at
        for album_id in source_album_ids:
            album = db.query(Album).filter(Album.id == album_id).first()
            if album:
                album.updated_at = func.now()
        
        target_album.updated_at = func.now()
        
        # 提交事务
        db.commit()
        
        return {
            "success": success,
            "failed": failed,
            "total": len(image_ids)
        }
API 路由 (
batch.py
):

"""
批量操作 API 路由
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from app.database import get_db
from app.services.batch_service import BatchService

router = APIRouter(prefix="/api/images/batch", tags=["batch"])

class BatchDeleteRequest(BaseModel):
    image_ids: List[int]

class BatchCopyRequest(BaseModel):
    image_ids: List[int]
    target_album_id: int

class BatchMoveRequest(BaseModel):
    image_ids: List[int]
    target_album_id: int

@router.post("/delete", response_model=dict)
def batch_delete(request: BatchDeleteRequest, db: Session = Depends(get_db)):
    """批量删除图片"""
    try:
        result = BatchService.batch_delete(db, request.image_ids)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"批量删除失败: {str(e)}")

@router.post("/copy", response_model=dict)
def batch_copy(request: BatchCopyRequest, db: Session = Depends(get_db)):
Est. Credits Used: 1.84
Elapsed time: 2m 37s






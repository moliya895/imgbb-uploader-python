# SQLAlchemy 数据库使用指南

本项目已升级为使用 SQLAlchemy ORM 框架，支持多种数据库后端。

## 🎯 优势

使用 SQLAlchemy 的优势：

1. **多数据库支持**：轻松切换 SQLite、MySQL、PostgreSQL 等
2. **ORM 模型**：面向对象的数据库操作
3. **类型安全**：更好的代码提示和类型检查
4. **迁移工具**：支持 Alembic 进行数据库版本管理
5. **连接池**：自动管理数据库连接
6. **事务管理**：自动处理事务提交和回滚

## 📦 安装依赖

### 基础安装（SQLite）

```bash
pip install sqlalchemy>=2.0.0
```

### MySQL 支持

```bash
pip install sqlalchemy>=2.0.0 pymysql>=1.1.0
```

### PostgreSQL 支持

```bash
pip install sqlalchemy>=2.0.0 psycopg2-binary>=2.9.0
```

## 🔧 配置数据库

### 方式 1：使用 DATABASE_URL（推荐）

在 `.env` 文件中设置：

```env
# SQLite
DATABASE_URL=sqlite:///imgbb_albums.db

# MySQL
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/imgbb_albums?charset=utf8mb4

# PostgreSQL
DATABASE_URL=postgresql://user:password@localhost:5432/imgbb_albums
```

### 方式 2：使用分离的配置参数

```env
# SQLite
DB_TYPE=sqlite
DB_PATH=imgbb_albums.db

# MySQL
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=imgbb_albums
DB_USER=root
DB_PASSWORD=your_password

# PostgreSQL
DB_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=imgbb_albums
DB_USER=postgres
DB_PASSWORD=your_password
```

## 🚀 快速开始

### 1. 初始化数据库

```python
from album_manager_sqlalchemy import AlbumManager

# 从环境变量创建管理器
manager = AlbumManager.from_env()

# 初始化数据库表
manager.initialize_database()
```

或使用命令行：

```bash
python init_db.py
```

### 2. 基本使用

```python
from album_manager_sqlalchemy import AlbumManager

# 使用上下文管理器
with AlbumManager.from_env() as manager:
    # 创建相册
    album_id = manager.create_album("我的相册")
    
    # 添加图片
    manager.add_image(
        album_name="我的相册",
        file_name="photo.jpg",
        file_path="/path/to/photo.jpg",
        url="https://i.ibb.co/xxx/photo.jpg",
        display_url="https://ibb.co/xxx",
        delete_url="https://ibb.co/xxx/delete",
        size=1024000
    )
    
    # 查询相册
    albums = manager.list_albums()
    
    # 获取相册详情
    details = manager.get_album_details("我的相册")
    
    # 获取统计信息
    stats = manager.get_statistics()
```

## 📊 数据库模型

### Album 模型（相册）

```python
class Album(Base):
    __tablename__ = 'albums'
    
    id = Column(Integer, primary_key=True)
    name = Column(String(255), unique=True, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())
    
    # 关系
    images = relationship('Image', back_populates='album', cascade='all, delete-orphan')
```

### Image 模型（图片）

```python
class Image(Base):
    __tablename__ = 'images'
    
    id = Column(Integer, primary_key=True)
    album_id = Column(Integer, ForeignKey('albums.id', ondelete='CASCADE'))
    file_name = Column(String(500), nullable=False)
    file_path = Column(String(1000), unique=True, nullable=False)
    url = Column(String(500), nullable=False)
    display_url = Column(String(500), nullable=False)
    delete_url = Column(String(500), nullable=False)
    size = Column(BigInteger, nullable=False)
    uploaded_at = Column(DateTime, server_default=func.now())
    
    # 关系
    album = relationship('Album', back_populates='images')
```

## 🔄 数据迁移

### 从旧版本迁移

如果您之前使用的是非 SQLAlchemy 版本：

```bash
python migrate_to_sqlalchemy.py
```

这将创建一个新的数据库文件 `imgbb_albums_new.db`，包含所有迁移的数据。

### 使用 Alembic 进行版本管理（高级）

1. 安装 Alembic：
   ```bash
   pip install alembic
   ```

2. 初始化 Alembic：
   ```bash
   alembic init alembic
   ```

3. 配置 `alembic.ini` 和 `alembic/env.py`

4. 创建迁移：
   ```bash
   alembic revision --autogenerate -m "Initial migration"
   ```

5. 应用迁移：
   ```bash
   alembic upgrade head
   ```

## 🎨 高级用法

### 自定义查询

```python
from models import Album, Image
from sqlalchemy import func

with AlbumManager.from_env() as manager:
    # 直接使用 SQLAlchemy 查询
    session = manager.session
    
    # 查询图片数量最多的相册
    result = session.query(
        Album.name,
        func.count(Image.id).label('count')
    ).join(Image).group_by(Album.id).order_by(func.count(Image.id).desc()).first()
    
    print(f"最大相册: {result.name}, 图片数: {result.count}")
```

### 批量操作

```python
with AlbumManager.from_env() as manager:
    # 批量添加图片
    images = [
        Image(album_id=1, file_name=f"photo{i}.jpg", ...)
        for i in range(100)
    ]
    manager.session.bulk_save_objects(images)
```

### 事务控制

```python
with AlbumManager.from_env() as manager:
    try:
        # 执行多个操作
        manager.create_album("相册1")
        manager.create_album("相册2")
        # 自动提交
    except Exception as e:
        # 自动回滚
        print(f"操作失败: {e}")
```

## 🔍 性能优化

### 1. 使用连接池

```python
from sqlalchemy.pool import QueuePool

manager = AlbumManager(
    database_url="mysql+pymysql://...",
    pool_size=10,
    max_overflow=20
)
```

### 2. 预加载关系

```python
from sqlalchemy.orm import joinedload

with AlbumManager.from_env() as manager:
    # 预加载图片
    albums = manager.session.query(Album).options(
        joinedload(Album.images)
    ).all()
```

### 3. 批量查询

```python
# 使用 in_ 操作符
album_ids = [1, 2, 3, 4, 5]
albums = session.query(Album).filter(Album.id.in_(album_ids)).all()
```

## 🐛 故障排除

### 连接池耗尽

```python
# 增加连接池大小
DATABASE_URL=mysql+pymysql://...?pool_size=20&max_overflow=40
```

### 字符编码问题

```python
# MySQL 使用 utf8mb4
DATABASE_URL=mysql+pymysql://...?charset=utf8mb4
```

### 时区问题

```python
# PostgreSQL 设置时区
DATABASE_URL=postgresql://...?timezone=Asia/Shanghai
```

## 📚 参考资源

- [SQLAlchemy 官方文档](https://docs.sqlalchemy.org/)
- [SQLAlchemy ORM 教程](https://docs.sqlalchemy.org/en/20/orm/tutorial.html)
- [Alembic 迁移工具](https://alembic.sqlalchemy.org/)

## 💡 最佳实践

1. **始终使用上下文管理器**：确保会话正确关闭
2. **避免 N+1 查询**：使用 `joinedload` 预加载关系
3. **使用连接池**：提高并发性能
4. **定期备份数据库**：特别是生产环境
5. **使用迁移工具**：管理数据库版本变更

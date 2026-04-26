"""
数据库迁移脚本（SQLite 版本）：添加 Telegram 上传后端支持字段

SQLite 不支持 ALTER TABLE ADD COLUMN 添加带默认值的 NOT NULL 列，
因此需要使用不同的迁移策略。

使用方法：
    python migrations/add_telegram_fields_sqlite.py
"""

import sys
import os

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine, inspect, text
from app.database import DATABASE_URL
from app.models import Base, Image


def migrate():
    """执行数据库迁移"""
    engine = create_engine(DATABASE_URL, echo=True)
    inspector = inspect(engine)
    
    print("开始数据库迁移（SQLite 版本）...")
    
    # 检查表是否存在
    if 'images' not in inspector.get_table_names():
        print("✓ images 表不存在，将创建新表")
        Base.metadata.create_all(bind=engine)
        print("✅ 数据库迁移完成！")
        return
    
    # 检查字段是否已存在
    columns = [col['name'] for col in inspector.get_columns('images')]
    
    if 'upload_backend' in columns:
        print("✓ 字段已存在，跳过迁移")
        return
    
    print("需要添加新字段，使用 SQLite 迁移策略...")
    
    with engine.connect() as conn:
        # SQLite 策略：添加可空字段，然后更新默认值
        
        # 添加 upload_backend 字段（先设为可空）
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN upload_backend VARCHAR(50)
        """))
        print("✓ 添加 upload_backend 字段")
        
        # 为现有记录设置默认值
        conn.execute(text("""
            UPDATE images 
            SET upload_backend = 'imgbb' 
            WHERE upload_backend IS NULL
        """))
        print("✓ 设置 upload_backend 默认值")
        
        # 添加 telegram_file_id 字段
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN telegram_file_id VARCHAR(255)
        """))
        print("✓ 添加 telegram_file_id 字段")
        
        # 添加 telegram_chat_id 字段
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN telegram_chat_id VARCHAR(255)
        """))
        print("✓ 添加 telegram_chat_id 字段")
        
        # SQLite 不支持直接创建索引在已有表上，需要使用 CREATE INDEX
        try:
            conn.execute(text("""
                CREATE INDEX idx_images_upload_backend ON images(upload_backend)
            """))
            print("✓ 创建 upload_backend 索引")
        except Exception as e:
            print(f"⚠ 索引可能已存在: {e}")
        
        conn.commit()
        
    print("✅ 数据库迁移完成！")


if __name__ == '__main__':
    try:
        migrate()
    except Exception as e:
        print(f"❌ 迁移失败: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

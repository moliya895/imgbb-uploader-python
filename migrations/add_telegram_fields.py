"""
数据库迁移脚本：添加 Telegram 上传后端支持字段

此脚本为 Image 表添加以下字段：
- upload_backend: 上传后端标识（默认 'imgbb'）
- telegram_file_id: Telegram 文件 ID（可选）
- telegram_chat_id: Telegram 聊天 ID（可选）

使用方法：
    python migrations/add_telegram_fields.py
"""

import sys
import os

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine, text
from app.database import DATABASE_URL
from app.models import Base


def migrate():
    """执行数据库迁移"""
    engine = create_engine(DATABASE_URL, echo=True)
    
    print("开始数据库迁移...")
    
    with engine.connect() as conn:
        # 检查是否已经存在 upload_backend 字段
        result = conn.execute(text("""
            SELECT COUNT(*) as count 
            FROM information_schema.columns 
            WHERE table_name = 'images' 
            AND column_name = 'upload_backend'
        """))
        
        exists = result.fetchone()[0] > 0
        
        if exists:
            print("✓ 字段已存在，跳过迁移")
            return
        
        print("添加新字段...")
        
        # 添加 upload_backend 字段（带默认值和索引）
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN upload_backend VARCHAR(50) NOT NULL DEFAULT 'imgbb'
        """))
        print("✓ 添加 upload_backend 字段")
        
        # 添加 telegram_file_id 字段
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN telegram_file_id VARCHAR(255) NULL
        """))
        print("✓ 添加 telegram_file_id 字段")
        
        # 添加 telegram_chat_id 字段
        conn.execute(text("""
            ALTER TABLE images 
            ADD COLUMN telegram_chat_id VARCHAR(255) NULL
        """))
        print("✓ 添加 telegram_chat_id 字段")
        
        # 为 upload_backend 创建索引
        conn.execute(text("""
            CREATE INDEX idx_images_upload_backend ON images(upload_backend)
        """))
        print("✓ 创建 upload_backend 索引")
        
        conn.commit()
        
    print("✅ 数据库迁移完成！")


if __name__ == '__main__':
    try:
        migrate()
    except Exception as e:
        print(f"❌ 迁移失败: {e}")
        sys.exit(1)

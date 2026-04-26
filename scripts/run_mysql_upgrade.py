#!/usr/bin/env python3
"""
运行 MySQL 数据库的 upgrade 迁移
"""

import sys
import os

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# 设置环境变量使用 MySQL
os.environ['DATABASE_URL'] = 'mysql+pymysql://root:ruoyi123@localhost:3306/imgbb_albums?charset=utf8mb4'

from sqlalchemy import text, create_engine
from sqlalchemy.orm import sessionmaker

# 使用 MySQL 连接
engine = create_engine(os.environ['DATABASE_URL'], pool_pre_ping=True, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def run_upgrade():
    """执行 upgrade 操作"""
    print("=" * 60)
    print("MySQL 数据库迁移：添加收藏功能")
    print("=" * 60)
    
    try:
        with engine.connect() as conn:
            print("\n检测到数据库类型: MySQL")
            
            # 1. 添加 is_favorite 字段
            print("\n1. 添加 is_favorite 字段...")
            try:
                conn.execute(text("""
                    ALTER TABLE images 
                    ADD COLUMN is_favorite BOOLEAN DEFAULT FALSE NOT NULL
                """))
                conn.commit()
                print("   ✓ is_favorite 字段添加成功")
            except Exception as e:
                if "duplicate column" in str(e).lower() or "already exists" in str(e).lower():
                    print("   ⚠ is_favorite 字段已存在，跳过")
                else:
                    raise
            
            # 2. 添加 favorited_at 字段
            print("\n2. 添加 favorited_at 字段...")
            try:
                conn.execute(text("""
                    ALTER TABLE images 
                    ADD COLUMN favorited_at DATETIME NULL
                """))
                conn.commit()
                print("   ✓ favorited_at 字段添加成功")
            except Exception as e:
                if "duplicate column" in str(e).lower() or "already exists" in str(e).lower():
                    print("   ⚠ favorited_at 字段已存在，跳过")
                else:
                    raise
            
            # 3. 创建索引
            print("\n3. 创建索引 idx_images_favorite...")
            try:
                conn.execute(text("""
                    CREATE INDEX idx_images_favorite 
                    ON images(is_favorite, favorited_at DESC)
                """))
                conn.commit()
                print("   ✓ 索引创建成功")
            except Exception as e:
                if "already exists" in str(e).lower() or "duplicate" in str(e).lower():
                    print("   ⚠ 索引已存在，跳过")
                else:
                    raise
            
            print("\n" + "=" * 60)
            print("✅ 收藏功能迁移完成！")
            print("=" * 60)
            return True
            
    except Exception as e:
        print(f"\n✗ 迁移失败: {e}")
        print("\n" + "=" * 60)
        print("❌ 收藏功能迁移失败")
        print("=" * 60)
        return False


def main():
    """主函数"""
    # 测试数据库连接
    print("\n正在连接 MySQL 数据库...")
    try:
        with SessionLocal() as session:
            session.execute(text("SELECT 1"))
        print("✓ MySQL 数据库连接成功\n")
    except Exception as e:
        print(f"✗ MySQL 数据库连接失败: {e}")
        sys.exit(1)
    
    # 执行 upgrade
    success = run_upgrade()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()

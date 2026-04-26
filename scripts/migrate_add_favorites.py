#!/usr/bin/env python3
"""
添加收藏功能的数据库迁移脚本

为 images 表添加收藏相关字段：
- is_favorite: 布尔字段，标记图片是否被收藏
- favorited_at: 时间戳字段，记录收藏时间
- 创建索引以优化收藏查询
"""

import sys
import os
from sqlalchemy import text

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine, SessionLocal


def upgrade():
    """添加收藏字段和索引"""
    print("=" * 60)
    print("数据库迁移：添加收藏功能")
    print("=" * 60)
    
    print("\n开始执行 upgrade 操作...")
    
    try:
        with engine.connect() as conn:
            # 检测数据库类型
            db_url = str(engine.url)
            is_sqlite = db_url.startswith('sqlite')
            is_mysql = 'mysql' in db_url
            
            print(f"\n检测到数据库类型: {'SQLite' if is_sqlite else 'MySQL' if is_mysql else '未知'}")
            
            # 1. 添加 is_favorite 字段
            print("\n1. 添加 is_favorite 字段...")
            try:
                if is_sqlite:
                    # SQLite 语法
                    conn.execute(text("""
                        ALTER TABLE images 
                        ADD COLUMN is_favorite INTEGER DEFAULT 0 NOT NULL
                    """))
                else:
                    # MySQL 语法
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
                if is_sqlite:
                    # SQLite 语法
                    conn.execute(text("""
                        ALTER TABLE images 
                        ADD COLUMN favorited_at TEXT NULL
                    """))
                else:
                    # MySQL 语法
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
                if is_sqlite:
                    # SQLite 语法
                    conn.execute(text("""
                        CREATE INDEX idx_images_favorite 
                        ON images(is_favorite, favorited_at DESC)
                    """))
                else:
                    # MySQL 语法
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


def downgrade():
    """回滚收藏字段和索引"""
    print("=" * 60)
    print("数据库回滚：移除收藏功能")
    print("=" * 60)
    
    print("\n开始执行 downgrade 操作...")
    
    try:
        with engine.connect() as conn:
            # 检测数据库类型
            db_url = str(engine.url)
            is_sqlite = db_url.startswith('sqlite')
            
            print(f"\n检测到数据库类型: {'SQLite' if is_sqlite else 'MySQL'}")
            
            # 1. 删除索引
            print("\n1. 删除索引 idx_images_favorite...")
            try:
                conn.execute(text("DROP INDEX IF EXISTS idx_images_favorite"))
                conn.commit()
                print("   ✓ 索引删除成功")
            except Exception as e:
                print(f"   ⚠ 索引删除失败（可能不存在）: {e}")
            
            # 2. 删除字段
            if is_sqlite:
                print("\n⚠ SQLite 不支持删除列，需要手动重建表")
                print("   建议：备份数据后重新创建数据库")
            else:
                # MySQL 支持删除列
                print("\n2. 删除 favorited_at 字段...")
                try:
                    conn.execute(text("ALTER TABLE images DROP COLUMN favorited_at"))
                    conn.commit()
                    print("   ✓ favorited_at 字段删除成功")
                except Exception as e:
                    print(f"   ⚠ favorited_at 字段删除失败: {e}")
                
                print("\n3. 删除 is_favorite 字段...")
                try:
                    conn.execute(text("ALTER TABLE images DROP COLUMN is_favorite"))
                    conn.commit()
                    print("   ✓ is_favorite 字段删除成功")
                except Exception as e:
                    print(f"   ⚠ is_favorite 字段删除失败: {e}")
            
            print("\n" + "=" * 60)
            print("✅ 收藏功能回滚完成！")
            print("=" * 60)
            return True
            
    except Exception as e:
        print(f"\n✗ 回滚失败: {e}")
        print("\n" + "=" * 60)
        print("❌ 收藏功能回滚失败")
        print("=" * 60)
        return False


def main():
    """主函数"""
    print("\n数据库迁移脚本 - 添加收藏功能")
    print("\n可用操作：")
    print("  upgrade   - 添加收藏字段和索引")
    print("  downgrade - 回滚收藏字段和索引")
    
    # 从命令行参数获取操作
    operation = "upgrade"  # 默认操作
    if len(sys.argv) > 1:
        operation = sys.argv[1].lower()
    
    if operation not in ['upgrade', 'downgrade']:
        print(f"\n✗ 无效的操作: {operation}")
        print("   请使用 'upgrade' 或 'downgrade'")
        sys.exit(1)
    
    # 测试数据库连接
    print(f"\n正在连接数据库...")
    try:
        with SessionLocal() as session:
            session.execute(text("SELECT 1"))
        print("✓ 数据库连接成功")
    except Exception as e:
        print(f"✗ 数据库连接失败: {e}")
        sys.exit(1)
    
    # 确认操作
    print(f"\n⚠ 警告：即将执行 {operation} 操作")
    confirm = input("\n是否继续？(yes/no): ").strip().lower()
    if confirm not in ['yes', 'y']:
        print("已取消操作")
        sys.exit(0)
    
    # 执行操作
    if operation == 'upgrade':
        success = upgrade()
    else:
        success = downgrade()
    
    if success:
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()

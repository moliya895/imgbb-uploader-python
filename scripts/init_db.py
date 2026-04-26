"""
数据库初始化脚本

创建数据库表结构并测试连接
"""

import sys
import os
from sqlalchemy import text

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, SessionLocal, init_db
from app.models import Base


def main():
    """主函数"""
    print("=" * 50)
    print("数据库初始化脚本")
    print("=" * 50)

    # 测试数据库连接
    print("\n1. 测试数据库连接...")
    try:
        with SessionLocal() as session:
            session.execute(text("SELECT 1"))
        print("✓ 数据库连接成功")
    except Exception as e:
        print(f"✗ 数据库连接失败: {e}")
        return

    # 创建表结构
    print("\n2. 创建数据库表...")
    try:
        init_db()
        print("✓ 数据库表创建成功")
    except Exception as e:
        print(f"✗ 数据库表创建失败: {e}")
        return

    # 显示表信息
    print("\n3. 数据库表信息:")
    for table_name in Base.metadata.tables.keys():
        print(f"  - {table_name}")

    print("\n" + "=" * 50)
    print("数据库初始化完成！")
    print("=" * 50)


if __name__ == "__main__":
    main()

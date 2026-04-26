#!/usr/bin/env python3
"""
数据迁移脚本

从 SQLite 数据库迁移数据到 MySQL 数据库
"""

import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# 添加项目根目录到 Python 路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.models import Base, Album, Image


def migrate_data(source_url: str, target_url: str):
    """
    迁移数据
    
    参数：
        source_url: 源数据库 URL（SQLite）
        target_url: 目标数据库 URL（MySQL）
    """
    print("=" * 60)
    print("数据迁移脚本")
    print("=" * 60)
    
    # 创建源数据库引擎和会话
    print(f"\n1. 连接源数据库: {source_url}")
    try:
        source_engine = create_engine(source_url)
        SourceSession = sessionmaker(bind=source_engine)
        source_session = SourceSession()
        print("✓ 源数据库连接成功")
    except Exception as e:
        print(f"✗ 源数据库连接失败: {e}")
        return False
    
    # 创建目标数据库引擎和会话
    print(f"\n2. 连接目标数据库: {target_url}")
    try:
        target_engine = create_engine(target_url)
        TargetSession = sessionmaker(bind=target_engine)
        target_session = TargetSession()
        print("✓ 目标数据库连接成功")
    except Exception as e:
        print(f"✗ 目标数据库连接失败: {e}")
        source_session.close()
        return False
    
    # 创建目标数据库表结构
    print("\n3. 创建目标数据库表结构...")
    try:
        Base.metadata.create_all(bind=target_engine)
        print("✓ 表结构创建成功")
    except Exception as e:
        print(f"✗ 表结构创建失败: {e}")
        source_session.close()
        target_session.close()
        return False
    
    # 统计源数据库数据
    print("\n4. 统计源数据库数据...")
    try:
        album_count = source_session.query(Album).count()
        image_count = source_session.query(Image).count()
        print(f"  - 相册数量: {album_count}")
        print(f"  - 图片数量: {image_count}")
    except Exception as e:
        print(f"✗ 统计失败: {e}")
        source_session.close()
        target_session.close()
        return False
    
    if album_count == 0 and image_count == 0:
        print("\n⚠ 源数据库为空，无需迁移")
        source_session.close()
        target_session.close()
        return True
    
    # 迁移数据
    print("\n5. 开始迁移数据...")
    try:
        # 迁移相册
        print("  - 迁移相册...")
        albums = source_session.query(Album).all()
        album_id_map = {}  # 旧 ID -> 新 ID 映射
        
        for album in albums:
            # 创建新相册对象（不包含 ID，让数据库自动生成）
            new_album = Album(
                name=album.name,
                created_at=album.created_at,
                updated_at=album.updated_at
            )
            target_session.add(new_album)
            target_session.flush()  # 获取新 ID
            
            # 记录 ID 映射
            album_id_map[album.id] = new_album.id
        
        print(f"    ✓ 已迁移 {len(albums)} 个相册")
        
        # 迁移图片
        print("  - 迁移图片...")
        images = source_session.query(Image).all()
        
        for image in images:
            # 使用新的相册 ID
            new_album_id = album_id_map.get(image.album_id)
            if new_album_id is None:
                print(f"    ⚠ 跳过图片 {image.file_name}（相册 ID {image.album_id} 不存在）")
                continue
            
            # 创建新图片对象
            new_image = Image(
                album_id=new_album_id,
                file_name=image.file_name,
                file_path=image.file_path,
                url=image.url,
                display_url=image.display_url,
                delete_url=image.delete_url,
                size=image.size,
                uploaded_at=image.uploaded_at
            )
            target_session.add(new_image)
        
        print(f"    ✓ 已迁移 {len(images)} 张图片")
        
        # 提交事务
        target_session.commit()
        print("\n✓ 数据迁移成功！")
        
    except Exception as e:
        print(f"\n✗ 数据迁移失败: {e}")
        target_session.rollback()
        source_session.close()
        target_session.close()
        return False
    
    # 验证迁移结果
    print("\n6. 验证迁移结果...")
    try:
        target_album_count = target_session.query(Album).count()
        target_image_count = target_session.query(Image).count()
        
        print(f"  - 目标数据库相册数量: {target_album_count}")
        print(f"  - 目标数据库图片数量: {target_image_count}")
        
        if target_album_count == album_count and target_image_count == image_count:
            print("\n✓ 数据验证通过！")
        else:
            print("\n⚠ 数据数量不匹配，请检查迁移结果")
    except Exception as e:
        print(f"✗ 验证失败: {e}")
    
    # 关闭会话
    source_session.close()
    target_session.close()
    
    print("\n" + "=" * 60)
    print("数据迁移完成！")
    print("=" * 60)
    
    return True


def main():
    """主函数"""
    # 默认配置
    source_url = "sqlite:///imgbb_albums.db"
    target_url = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://imgbb_user:imgbb_password@localhost:3306/imgbb_gallery?charset=utf8mb4"
    )
    
    # 从命令行参数获取配置
    if len(sys.argv) > 1:
        source_url = sys.argv[1]
    if len(sys.argv) > 2:
        target_url = sys.argv[2]
    
    # 确认迁移
    print(f"\n源数据库: {source_url}")
    print(f"目标数据库: {target_url}")
    print("\n⚠ 警告：此操作将在目标数据库中创建表并导入数据")
    
    confirm = input("\n是否继续？(yes/no): ").strip().lower()
    if confirm not in ['yes', 'y']:
        print("已取消迁移")
        return
    
    # 执行迁移
    success = migrate_data(source_url, target_url)
    
    if success:
        sys.exit(0)
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()

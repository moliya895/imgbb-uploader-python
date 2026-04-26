#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
通过相册 ID 删除相册

使用方法：
    python delete_album_by_id.py 2
"""

import sys
from album_manager_sqlalchemy import AlbumManager
from dotenv import load_dotenv

def main():
    if len(sys.argv) < 2:
        print("❌ 错误：请提供相册 ID")
        print("\n使用方法：")
        print("  python delete_album_by_id.py <相册ID>")
        print("\n示例：")
        print("  python delete_album_by_id.py 2")
        print("\n查看所有相册：")
        print("  python cli.py list-albums")
        return 1
    
    album_id = sys.argv[1]
    
    try:
        album_id = int(album_id)
    except ValueError:
        print(f"❌ 错误：相册 ID 必须是数字，您输入的是: {album_id}")
        return 1
    
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 先查询相册信息
            from models import Album
            album = manager.session.query(Album).filter(Album.id == album_id).first()
            
            if not album:
                print(f"❌ 相册不存在: ID {album_id}")
                return 1
            
            album_name = album.name
            image_count = len(album.images)
            
            print(f"\n📁 相册信息：")
            print(f"  ID: {album_id}")
            print(f"  名称: {album_name}")
            print(f"  图片数量: {image_count}")
            print()
            
            # 确认删除
            confirm = input(f"⚠️  确定要删除这个相册吗？(y/N): ")
            if confirm.lower() not in ['y', 'yes']:
                print("ℹ️  操作已取消")
                return 0
            
            # 删除相册
            success = manager.delete_album(album_name)
            
            if success:
                print(f"✅ 相册已成功删除: {album_name}")
                return 0
            else:
                print(f"❌ 删除失败")
                return 1
                
    except Exception as e:
        print(f"❌ 错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return 1

if __name__ == '__main__':
    sys.exit(main())

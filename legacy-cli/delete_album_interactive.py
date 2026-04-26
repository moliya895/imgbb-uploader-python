#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
交互式删除相册

使用方法：
    python delete_album_interactive.py
"""

from album_manager_sqlalchemy import AlbumManager
from dotenv import load_dotenv
from colorama import Fore, Style, init

# 初始化 colorama
init(autoreset=True)

def main():
    print(f"{Fore.CYAN}{Style.BRIGHT}{'='*60}")
    print(f"{Fore.CYAN}{Style.BRIGHT}交互式删除相册")
    print(f"{Fore.CYAN}{Style.BRIGHT}{'='*60}\n")
    
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 获取所有相册
            albums = manager.list_albums()
            
            if not albums:
                print(f"{Fore.YELLOW}⚠️  数据库中没有相册")
                return 0
            
            # 显示相册列表
            print(f"{Fore.GREEN}📁 相册列表：\n")
            for i, album in enumerate(albums, 1):
                image_count = album['image_count']
                print(f"{Fore.CYAN}[{i}] {Fore.WHITE}ID: {album['id']:3d} | "
                      f"{Fore.GREEN}📁 {album['name'][:60]:<60} | "
                      f"{Fore.YELLOW}🖼️  {image_count:4d} 张")
            
            print(f"\n{Fore.CYAN}{'='*60}\n")
            
            # 选择要删除的相册
            choice = input(f"{Fore.YELLOW}请输入要删除的相册编号 (1-{len(albums)})，或输入 'q' 退出: ")
            
            if choice.lower() == 'q':
                print(f"{Fore.CYAN}ℹ️  操作已取消")
                return 0
            
            try:
                index = int(choice) - 1
                if index < 0 or index >= len(albums):
                    print(f"{Fore.RED}❌ 无效的编号")
                    return 1
            except ValueError:
                print(f"{Fore.RED}❌ 请输入有效的数字")
                return 1
            
            selected_album = albums[index]
            album_name = selected_album['name']
            image_count = selected_album['image_count']
            
            # 显示选中的相册信息
            print(f"\n{Fore.YELLOW}{'='*60}")
            print(f"{Fore.YELLOW}您选择了：")
            print(f"{Fore.WHITE}  ID: {selected_album['id']}")
            print(f"{Fore.WHITE}  名称: {album_name}")
            print(f"{Fore.WHITE}  图片数量: {image_count}")
            print(f"{Fore.YELLOW}{'='*60}\n")
            
            # 确认删除
            confirm = input(f"{Fore.RED}⚠️  确定要删除这个相册及其所有图片记录吗？(输入 'yes' 确认): ")
            
            if confirm.lower() != 'yes':
                print(f"{Fore.CYAN}ℹ️  操作已取消")
                return 0
            
            # 删除相册
            print(f"\n{Fore.YELLOW}正在删除...")
            success = manager.delete_album(album_name)
            
            if success:
                print(f"{Fore.GREEN}✅ 相册已成功删除: {album_name}")
                print(f"{Fore.GREEN}✅ 已删除 {image_count} 条图片记录")
                return 0
            else:
                print(f"{Fore.RED}❌ 删除失败")
                return 1
                
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        import traceback
        traceback.print_exc()
        return 1

if __name__ == '__main__':
    import sys
    sys.exit(main())

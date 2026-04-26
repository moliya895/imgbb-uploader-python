"""
命令行工具

提供上传、批量上传和相册管理功能
"""

import argparse
import sys
import os
from dotenv import load_dotenv
from imgbb_uploader import ImgBBUploader
from batch_uploader import BatchUploader
from album_manager_sqlalchemy import AlbumManager
from export_module import ExportModule
from html_generator import HTMLGenerator

# 尝试导入可选的美化库
try:
    from tabulate import tabulate
    HAS_TABULATE = True
except ImportError:
    HAS_TABULATE = False

try:
    from colorama import init, Fore, Style
    init(autoreset=True)
    HAS_COLORAMA = True
except ImportError:
    HAS_COLORAMA = False
    # 如果没有 colorama，定义空的颜色常量
    class Fore:
        GREEN = RED = YELLOW = CYAN = BLUE = MAGENTA = ''
    class Style:
        RESET_ALL = BRIGHT = ''


def cmd_upload(args):
    """单张图片上传命令"""
    # 加载环境变量
    load_dotenv()
    
    # 获取 API Key
    api_key = args.api_key or os.getenv('IMGBB_API_KEY')
    if not api_key:
        print("❌ 错误: 未提供 API Key")
        print("请使用 --api-key 参数或设置 IMGBB_API_KEY 环境变量")
        return 1
    
    # 创建上传器
    try:
        uploader = ImgBBUploader(api_key=api_key)
    except ValueError as e:
        print(f"❌ 错误: {str(e)}")
        return 1
    
    # 上传图片
    print(f"📤 正在上传: {args.file}")
    
    result = uploader.upload_file(
        file_path=args.file,
        name=args.name,
        expiration=args.expiration
    )
    
    # 显示结果
    if result['success']:
        print("\n✅ 上传成功!")
        print(f"  URL: {result['data']['url']}")
        print(f"  显示 URL: {result['data']['display_url']}")
        print(f"  删除 URL: {result['data']['delete_url']}")
        print(f"  大小: {result['data']['size']} 字节")
        
        if 'expiration' in result['data']:
            print(f"  过期时间: {result['data']['expiration']} 秒")
        
        return 0
    else:
        print(f"\n❌ 上传失败!")
        print(f"  错误类型: {result['error']['type']}")
        print(f"  错误信息: {result['error']['message']}")
        
        if 'code' in result['error']:
            print(f"  状态码: {result['error']['code']}")
        
        return 1


def cmd_batch(args):
    """批量上传命令"""
    # 加载环境变量
    load_dotenv()
    
    # 获取 API Key
    api_key = args.api_key or os.getenv('IMGBB_API_KEY')
    if not api_key:
        print("❌ 错误: 未提供 API Key")
        print("请使用 --api-key 参数或设置 IMGBB_API_KEY 环境变量")
        return 1
    
    # 创建批量上传器
    try:
        batch = BatchUploader(
            api_key=api_key,
            max_concurrent=args.concurrent,
            enable_db=args.enable_db,
            db_path=args.db_path
        )
    except ValueError as e:
        print(f"❌ 错误: {str(e)}")
        return 1
    
    # 如果启用了数据库功能，显示提示
    if args.enable_db:
        print(f"💾 数据库功能已启用，数据库路径: {args.db_path}")
    
    # 批量上传
    summary = batch.upload_folder(
        folder_path=args.folder,
        recursive=args.recursive,
        skip_existing=not args.no_skip,
        output_report=args.output_report,
        output_html=args.output_html
    )
    
    # 返回状态码
    return 0 if summary['failed'] == 0 else 1


def cmd_list_albums(args):
    """列出所有相册命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 获取相册列表
            albums = manager.list_albums(search=args.search)
            
            if not albums:
                print(f"{Fore.YELLOW}📁 没有找到相册")
                return 0
            
            print(f"{Fore.GREEN}✅ 找到 {len(albums)} 个相册:\n")
            
            # 使用表格格式展示
            if HAS_TABULATE:
                table_data = []
                for album in albums:
                    table_data.append([
                        album['name'],
                        album['image_count'],
                        album['created_at'],
                        album['updated_at']
                    ])
                
                headers = ['相册名称', '图片数量', '创建时间', '更新时间']
                print(tabulate(table_data, headers=headers, tablefmt='grid'))
            else:
                # 简单格式输出
                for album in albums:
                    print(f"📁 {album['name']}")
                    print(f"   图片数量: {album['image_count']}")
                    print(f"   创建时间: {album['created_at']}")
                    print(f"   更新时间: {album['updated_at']}")
                    print()
            
            return 0
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_list_images(args):
    """列出图片命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 获取图片列表
            images = manager.list_images(
                album_name=args.album,
                search=args.search,
                start_date=args.start_date,
                end_date=args.end_date,
                page=args.page,
                page_size=args.page_size
            )
            
            if not images:
                print(f"{Fore.YELLOW}🖼️  没有找到图片")
                return 0
            
            print(f"{Fore.GREEN}✅ 找到 {len(images)} 张图片 (第 {args.page} 页):\n")
            
            # 使用表格格式展示
            if HAS_TABULATE:
                table_data = []
                for img in images:
                    # 格式化文件大小
                    size_mb = img['size'] / (1024 * 1024)
                    size_str = f"{size_mb:.2f} MB"
                    
                    table_data.append([
                        img['file_name'][:30] + '...' if len(img['file_name']) > 30 else img['file_name'],
                        img['album_name'],
                        size_str,
                        img['uploaded_at']
                    ])
                
                headers = ['文件名', '相册', '大小', '上传时间']
                print(tabulate(table_data, headers=headers, tablefmt='grid'))
            else:
                # 简单格式输出
                for img in images:
                    size_mb = img['size'] / (1024 * 1024)
                    print(f"🖼️  {img['file_name']}")
                    print(f"   相册: {img['album_name']}")
                    print(f"   大小: {size_mb:.2f} MB")
                    print(f"   上传时间: {img['uploaded_at']}")
                    print(f"   URL: {img['url']}")
                    print()
            
            return 0
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_search(args):
    """搜索图片命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 搜索图片
            images = manager.list_images(
                search=args.query,
                page=args.page,
                page_size=args.page_size
            )
            
            if not images:
                print(f"{Fore.YELLOW}🔍 没有找到匹配 '{args.query}' 的图片")
                return 0
            
            print(f"{Fore.GREEN}✅ 找到 {len(images)} 张匹配 '{args.query}' 的图片:\n")
            
            # 使用表格格式展示
            if HAS_TABULATE:
                table_data = []
                for img in images:
                    size_mb = img['size'] / (1024 * 1024)
                    size_str = f"{size_mb:.2f} MB"
                    
                    table_data.append([
                        img['file_name'][:40] + '...' if len(img['file_name']) > 40 else img['file_name'],
                        img['album_name'],
                        size_str,
                        img['uploaded_at']
                    ])
                
                headers = ['文件名', '相册', '大小', '上传时间']
                print(tabulate(table_data, headers=headers, tablefmt='grid'))
            else:
                # 简单格式输出
                for img in images:
                    size_mb = img['size'] / (1024 * 1024)
                    print(f"🖼️  {img['file_name']}")
                    print(f"   相册: {img['album_name']}")
                    print(f"   大小: {size_mb:.2f} MB")
                    print(f"   URL: {img['url']}")
                    print()
            
            return 0
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_delete_album(args):
    """删除相册命令"""
    try:
        # 确认删除
        if not args.yes:
            confirm = input(f"{Fore.YELLOW}⚠️  确定要删除相册 '{args.album}' 及其所有图片记录吗？(y/N): ")
            if confirm.lower() not in ['y', 'yes']:
                print(f"{Fore.CYAN}ℹ️  操作已取消")
                return 0
        
        with AlbumManager.from_env() as manager:
            # 删除相册
            success = manager.delete_album(args.album)
            
            if success:
                print(f"{Fore.GREEN}✅ 相册 '{args.album}' 已成功删除")
                return 0
            else:
                print(f"{Fore.RED}❌ 相册 '{args.album}' 不存在或删除失败")
                return 1
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_stats(args):
    """显示数据库统计信息命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            # 获取统计信息
            stats = manager.get_statistics()
            
            print(f"{Fore.CYAN}{Style.BRIGHT}📊 数据库统计信息\n")
            print(f"{Fore.GREEN}📁 相册总数: {stats['total_albums']}")
            print(f"{Fore.GREEN}🖼️  图片总数: {stats['total_images']}")
            print(f"{Fore.YELLOW}📂 空相册数: {stats['empty_albums']}")
            
            # 格式化总大小
            total_size_mb = stats['total_size'] / (1024 * 1024)
            total_size_gb = total_size_mb / 1024
            if total_size_gb >= 1:
                print(f"{Fore.GREEN}💾 图片总大小: {total_size_gb:.2f} GB")
            else:
                print(f"{Fore.GREEN}💾 图片总大小: {total_size_mb:.2f} MB")
            
            # 格式化数据库文件大小
            db_size_mb = stats['db_file_size'] / (1024 * 1024)
            print(f"{Fore.GREEN}🗄️  数据库大小: {db_size_mb:.2f} MB")
            
            # 显示最大相册
            if stats['largest_album']:
                print(f"\n{Fore.MAGENTA}📁 最大相册: {stats['largest_album']['name']} ({stats['largest_album']['image_count']} 张图片)")
            
            # 显示最近上传
            if stats['latest_upload']:
                print(f"{Fore.MAGENTA}🕒 最近上传: {stats['latest_upload']['file_name']}")
                print(f"   相册: {stats['latest_upload']['album_name']}")
                print(f"   时间: {stats['latest_upload']['uploaded_at']}")
            
            return 0
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_export(args):
    """导出相册信息命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            exporter = ExportModule(manager)
            
            # 根据格式选择导出方法
            if args.format == 'json':
                success = exporter.export_to_json(
                    output_path=args.output,
                    album_name=args.album
                )
            elif args.format == 'markdown':
                success = exporter.export_to_markdown(
                    output_path=args.output,
                    album_name=args.album
                )
            else:
                print(f"{Fore.RED}❌ 不支持的格式: {args.format}")
                return 1
            
            if success:
                album_info = f"相册 '{args.album}'" if args.album else "所有相册"
                print(f"{Fore.GREEN}✅ {album_info} 已成功导出为 {args.format.upper()} 格式")
                print(f"{Fore.CYAN}📄 输出文件: {args.output}")
                return 0
            else:
                print(f"{Fore.RED}❌ 导出失败")
                return 1
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def cmd_generate_html(args):
    """从数据库生成 HTML 相册命令"""
    # 加载环境变量
    load_dotenv()
    
    try:
        with AlbumManager.from_env() as manager:
            generator = HTMLGenerator(manager)
            
            success = generator.generate_album_page(
                output_path=args.output,
                album_name=args.album,
                enable_gallery_viewer=args.enhanced  # 使用 --enhanced 参数
            )
            
            if success:
                album_info = f"相册 '{args.album}'" if args.album else "所有相册"
                mode_info = "增强版" if args.enhanced else "标准版"
                print(f"{Fore.GREEN}✅ {album_info} 的 {mode_info} HTML 页面已成功生成")
                print(f"{Fore.CYAN}📄 输出文件: {args.output}")
                if args.enhanced:
                    print(f"{Fore.YELLOW}✨ 增强功能已启用:")
                    print(f"   - 相册树形导航")
                    print(f"   - 多选和批量操作")
                    print(f"   - 批量下载")
                    print(f"   - IndexedDB 缓存")
                    print(f"   - 虚拟滚动")
                return 0
            else:
                print(f"{Fore.RED}❌ HTML 生成失败")
                return 1
            
    except Exception as e:
        print(f"{Fore.RED}❌ 错误: {str(e)}")
        return 1


def main():
    """主入口函数"""
    parser = argparse.ArgumentParser(
        description="ImgBB 图片上传和相册管理工具",
        formatter_class=argparse.RawDescriptionHelpFormatter
    )
    
    # 全局参数
    parser.add_argument(
        '--api-key',
        help='ImgBB API 密钥（也可通过 IMGBB_API_KEY 环境变量设置）'
    )
    
    # 子命令
    subparsers = parser.add_subparsers(dest='command', help='可用命令')
    
    # upload 命令
    upload_parser = subparsers.add_parser('upload', help='上传单张图片')
    upload_parser.add_argument('file', help='图片文件路径')
    upload_parser.add_argument('--name', help='自定义文件名')
    upload_parser.add_argument(
        '--expiration',
        type=int,
        help='过期时间（秒，60-15552000）'
    )
    
    # batch 命令
    batch_parser = subparsers.add_parser('batch', help='批量上传文件夹')
    batch_parser.add_argument('folder', help='文件夹路径')
    batch_parser.add_argument(
        '--recursive',
        action='store_true',
        default=True,
        help='递归扫描子文件夹（默认启用）'
    )
    batch_parser.add_argument(
        '--no-recursive',
        dest='recursive',
        action='store_false',
        help='不递归扫描子文件夹'
    )
    batch_parser.add_argument(
        '--concurrent',
        type=int,
        default=1,
        help='并发上传数（默认 1，避免速率限制）'
    )
    batch_parser.add_argument(
        '--no-skip',
        action='store_true',
        help='不跳过已上传的文件'
    )
    batch_parser.add_argument(
        '--output-report',
        help='JSON 报告输出路径'
    )
    batch_parser.add_argument(
        '--output-html',
        help='HTML 相册输出路径'
    )
    batch_parser.add_argument(
        '--enable-db',
        action='store_true',
        help='启用数据库功能，将上传记录保存到本地数据库'
    )
    batch_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # list-albums 命令
    list_albums_parser = subparsers.add_parser('list-albums', help='列出所有相册')
    list_albums_parser.add_argument(
        '--search',
        help='搜索相册名称（模糊匹配）'
    )
    list_albums_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # list-images 命令
    list_images_parser = subparsers.add_parser('list-images', help='列出图片')
    list_images_parser.add_argument(
        '--album',
        help='指定相册名称'
    )
    list_images_parser.add_argument(
        '--search',
        help='搜索文件名（模糊匹配）'
    )
    list_images_parser.add_argument(
        '--start-date',
        help='开始日期（格式：YYYY-MM-DD）'
    )
    list_images_parser.add_argument(
        '--end-date',
        help='结束日期（格式：YYYY-MM-DD）'
    )
    list_images_parser.add_argument(
        '--page',
        type=int,
        default=1,
        help='页码（默认：1）'
    )
    list_images_parser.add_argument(
        '--page-size',
        type=int,
        default=50,
        help='每页数量（默认：50）'
    )
    list_images_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # search 命令
    search_parser = subparsers.add_parser('search', help='搜索图片')
    search_parser.add_argument(
        'query',
        help='搜索关键词'
    )
    search_parser.add_argument(
        '--page',
        type=int,
        default=1,
        help='页码（默认：1）'
    )
    search_parser.add_argument(
        '--page-size',
        type=int,
        default=50,
        help='每页数量（默认：50）'
    )
    search_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # delete-album 命令
    delete_album_parser = subparsers.add_parser('delete-album', help='删除相册')
    delete_album_parser.add_argument(
        'album',
        help='相册名称'
    )
    delete_album_parser.add_argument(
        '-y', '--yes',
        action='store_true',
        help='跳过确认提示'
    )
    delete_album_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # stats 命令
    stats_parser = subparsers.add_parser('stats', help='显示数据库统计信息')
    stats_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # export 命令
    export_parser = subparsers.add_parser('export', help='导出相册信息')
    export_parser.add_argument(
        'output',
        help='输出文件路径'
    )
    export_parser.add_argument(
        '--format',
        choices=['json', 'markdown'],
        default='json',
        help='导出格式（默认：json）'
    )
    export_parser.add_argument(
        '--album',
        help='指定相册名称（不指定则导出所有相册）'
    )
    export_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # generate-html 命令
    generate_html_parser = subparsers.add_parser('generate-html', help='生成 HTML 相册页面')
    generate_html_parser.add_argument(
        '--output',
        default='albums.html',
        help='输出文件路径（默认：albums.html）'
    )
    generate_html_parser.add_argument(
        '--album',
        help='指定相册名称（不指定则生成所有相册）'
    )
    generate_html_parser.add_argument(
        '--enhanced',
        action='store_true',
        help='启用增强功能（相册树、多选、批量下载、虚拟滚动）'
    )
    generate_html_parser.add_argument(
        '--db-path',
        default='imgbb_albums.db',
        help='数据库文件路径（默认：imgbb_albums.db）'
    )
    
    # 解析参数
    args = parser.parse_args()
    
    # 如果没有指定命令，显示帮助
    if not args.command:
        parser.print_help()
        return 1
    
    # 执行命令
    if args.command == 'upload':
        return cmd_upload(args)
    elif args.command == 'batch':
        return cmd_batch(args)
    elif args.command == 'list-albums':
        return cmd_list_albums(args)
    elif args.command == 'list-images':
        return cmd_list_images(args)
    elif args.command == 'search':
        return cmd_search(args)
    elif args.command == 'delete-album':
        return cmd_delete_album(args)
    elif args.command == 'stats':
        return cmd_stats(args)
    elif args.command == 'export':
        return cmd_export(args)
    elif args.command == 'generate-html':
        return cmd_generate_html(args)
    else:
        parser.print_help()
        return 1


if __name__ == '__main__':
    sys.exit(main())

"""
批量上传器

支持递归扫描文件夹、并发上传、进度跟踪、报告生成
"""

import os
import json
import time
import logging
from typing import List, Dict, Any, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed
from imgbb_uploader import ImgBBUploader
from validation import SUPPORTED_FORMATS
from album_manager_sqlalchemy import AlbumManager


class BatchUploader:
    """批量上传管理器"""
    
    def __init__(
        self,
        api_key: str,
        max_concurrent: int = 3,
        enable_db: bool = False,
        db_path: str = "imgbb_albums.db"
    ):
        """
        初始化批量上传器
        
        参数：
            api_key: ImgBB API 密钥
            max_concurrent: 最大并发上传数
            enable_db: 是否启用数据库功能
            db_path: 数据库文件路径
        """
        self.uploader = ImgBBUploader(api_key=api_key)
        self.max_concurrent = max_concurrent
        self.state_file = ".upload_state.json"
        self.enable_db = enable_db
        self.db_path = db_path
        self.logger = logging.getLogger(__name__)
        
        # 配置日志
        if not self.logger.handlers:
            handler = logging.StreamHandler()
            formatter = logging.Formatter(
                '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
            )
            handler.setFormatter(formatter)
            self.logger.addHandler(handler)
            self.logger.setLevel(logging.INFO)
    
    def scan_folder(
        self,
        folder_path: str,
        recursive: bool = True
    ) -> Dict[str, List[str]]:
        """
        扫描文件夹中的所有图片
        
        参数：
            folder_path: 文件夹路径
            recursive: 是否递归扫描子文件夹
        
        返回：
            按相册分组的图片字典 {相册名: [文件路径列表]}
        """
        albums = {}
        
        if not os.path.exists(folder_path):
            print(f"❌ 文件夹不存在: {folder_path}")
            return albums
        
        if not os.path.isdir(folder_path):
            print(f"❌ 不是文件夹: {folder_path}")
            return albums
        
        # 扫描文件
        for root, dirs, files in os.walk(folder_path):
            # 计算相册名称（相对路径）
            rel_path = os.path.relpath(root, folder_path)
            
            # 如果是根目录，使用文件夹名称而不是 'root'
            if rel_path == '.':
                album_name = os.path.basename(os.path.abspath(folder_path))
            else:
                album_name = rel_path
            
            # 过滤图片文件
            image_files = []
            for file in files:
                ext = os.path.splitext(file)[1].lower()
                if ext in SUPPORTED_FORMATS:
                    full_path = os.path.join(root, file)
                    image_files.append(full_path)
            
            # 添加到相册
            if image_files:
                albums[album_name] = image_files
            
            # 如果不递归，只扫描第一层
            if not recursive:
                break
        
        return albums
    
    def upload_folder(
        self,
        folder_path: str,
        recursive: bool = True,
        skip_existing: bool = True,
        output_report: Optional[str] = None,
        output_html: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        批量上传文件夹
        
        参数：
            folder_path: 文件夹路径
            recursive: 是否递归扫描
            skip_existing: 是否跳过已上传的文件
            output_report: JSON 报告输出路径
            output_html: HTML 相册输出路径
        
        返回：
            上传摘要
        """
        print(f"\n📂 扫描文件夹: {folder_path}")
        
        # 扫描图片
        albums = self.scan_folder(folder_path, recursive)
        
        if not albums:
            print("❌ 未找到任何图片文件")
            return self._empty_summary()
        
        # 统计图片数量
        total_files = sum(len(files) for files in albums.values())
        print(f"✅ 找到 {total_files} 张图片，分布在 {len(albums)} 个相册中")
        
        # 显示相册统计
        print("\n📊 相册统计:")
        for album_name, files in albums.items():
            print(f"  {album_name}: {len(files)} 张")
        
        # 加载上传状态
        uploaded_files = self._load_state() if skip_existing else set()
        
        # 准备上传任务
        tasks = []
        for album_name, files in albums.items():
            for file_path in files:
                if skip_existing and file_path in uploaded_files:
                    continue
                tasks.append({
                    'file_path': file_path,
                    'album_name': album_name,
                    'file_name': os.path.basename(file_path)
                })
        
        if not tasks:
            print("\n✅ 所有文件已上传，无需重复上传")
            return self._empty_summary()
        
        print(f"\n开始上传 {len(tasks)} 张图片...")
        print("━" * 60)
        
        # 并发上传
        start_time = time.time()
        results = self._upload_concurrent(tasks)
        end_time = time.time()
        
        # 保存状态
        if skip_existing:
            self._save_state(results)
        
        # 生成摘要
        summary = self._generate_summary(results, albums, end_time - start_time)
        
        # 显示结果
        self._print_summary(summary)
        
        # 生成报告
        if output_report:
            self._generate_report(results, albums, summary, output_report)
        
        # 生成 HTML 相册
        if output_html:
            self._generate_html(results, albums, output_html)
        
        # 如果启用了数据库，自动生成增强版 HTML 相册
        if self.enable_db and not output_html:
            try:
                from html_generator import HTMLGenerator
                with AlbumManager.from_env() as manager:
                    generator = HTMLGenerator(manager)
                    auto_html_path = "albums.html"
                    # 默认生成增强版 HTML（带侧边栏、多选、批量操作等功能）
                    if generator.generate_album_page(auto_html_path, enable_gallery_viewer=True):
                        print(f"\n📄 增强版 HTML 相册已自动生成: {auto_html_path}")
                        print(f"✨ 包含功能: 相册树、多选、批量下载、虚拟滚动")
            except Exception as e:
                self.logger.warning(f"自动生成 HTML 失败: {e}")
        
        return summary
    
    def _upload_concurrent(self, tasks: List[Dict[str, str]]) -> List[Dict[str, Any]]:
        """
        并发上传
        
        参数：
            tasks: 上传任务列表
        
        返回：
            上传结果列表
        """
        results = []
        total = len(tasks)
        
        with ThreadPoolExecutor(max_workers=self.max_concurrent) as executor:
            # 提交任务
            future_to_task = {
                executor.submit(self._upload_single, task, idx, total): task
                for idx, task in enumerate(tasks)
            }
            
            # 收集结果
            for future in as_completed(future_to_task):
                result = future.result()
                results.append(result)
                
                # 延迟 1 秒，避免 API 限流
                time.sleep(1.0)
        
        return results
    
    def _upload_single(
        self,
        task: Dict[str, str],
        index: int,
        total: int
    ) -> Dict[str, Any]:
        """
        上传单张图片
        
        参数：
            task: 上传任务
            index: 索引
            total: 总数
        
        返回：
            上传结果
        """
        file_path = task['file_path']
        album_name = task['album_name']
        file_name = task['file_name']
        
        print(f"\n[{index + 1}/{total}] 📤 上传: {file_name}")
        print(f"  相册: {album_name}")
        
        try:
            # 使用原始文件名（不包含相册路径，保持与本地文件名一致）
            # 这样可以确保上传后的文件名与本地文件名相同，便于排序
            
            # 上传
            result = self.uploader.upload_file(file_path, name=file_name)
            
            if result['success']:
                print(f"  ✅ 成功! URL: {result['data']['url']}")
                
                # 如果启用了数据库功能，保存图片记录
                # 使用原始本地文件名，而不是 ImgBB 返回的处理后的文件名
                if self.enable_db:
                    self._save_to_database(
                        album_name=album_name,
                        file_name=file_name,  # 保存原始本地文件名
                        file_path=file_path,
                        url=result['data']['url'],
                        display_url=result['data']['display_url'],
                        delete_url=result['data']['delete_url'],
                        size=result['data']['size']
                    )
                
                return {
                    'success': True,
                    'file_path': file_path,
                    'file_name': file_name,
                    'album_name': album_name,
                    'url': result['data']['url'],
                    'display_url': result['data']['display_url'],
                    'delete_url': result['data']['delete_url'],
                    'size': result['data']['size'],
                    'upload_time': time.time()
                }
            else:
                print(f"  ❌ 失败: {result['error']['message']}")
                return {
                    'success': False,
                    'file_path': file_path,
                    'file_name': file_name,
                    'album_name': album_name,
                    'error': result['error']['message']
                }
        
        except Exception as e:
            print(f"  ❌ 异常: {str(e)}")
            return {
                'success': False,
                'file_path': file_path,
                'file_name': file_name,
                'album_name': album_name,
                'error': str(e)
            }
    
    def _save_to_database(
        self,
        album_name: str,
        file_name: str,
        file_path: str,
        url: str,
        display_url: str,
        delete_url: str,
        size: int
    ) -> None:
        """
        保存图片记录到数据库
        
        此方法确保数据库操作失败不会影响上传流程。
        所有异常都会被捕获并记录到日志中。
        
        参数：
            album_name: 相册名称
            file_name: 文件名
            file_path: 本地文件路径
            url: ImgBB 图片 URL
            display_url: ImgBB 展示页面 URL
            delete_url: ImgBB 删除 URL
            size: 文件大小（字节）
        """
        try:
            # 使用 from_env() 方法初始化 AlbumManager
            with AlbumManager.from_env() as manager:
                # 添加图片记录
                success = manager.add_image(
                    album_name=album_name,
                    file_name=file_name,
                    file_path=file_path,
                    url=url,
                    display_url=display_url,
                    delete_url=delete_url,
                    size=size
                )
                
                if success:
                    self.logger.info(f"数据库记录保存成功: {file_name} -> {album_name}")
                else:
                    self.logger.warning(f"数据库记录保存失败（可能已存在）: {file_name}")
                    
        except Exception as e:
            # 捕获所有异常，确保不影响上传流程
            self.logger.error(f"保存到数据库时发生异常: {str(e)}")
            self.logger.error(f"文件: {file_name}, 相册: {album_name}")
            # 不抛出异常，让上传流程继续
    
    
    def _load_state(self) -> set:
        """加载上传状态"""
        if not os.path.exists(self.state_file):
            return set()
        
        try:
            with open(self.state_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
                return set(data.get('uploaded_files', []))
        except Exception:
            return set()
    
    def _save_state(self, results: List[Dict[str, Any]]):
        """保存上传状态"""
        uploaded_files = [
            r['file_path'] for r in results if r['success']
        ]
        
        # 合并已有状态
        existing = self._load_state()
        uploaded_files.extend(existing)
        
        try:
            with open(self.state_file, 'w', encoding='utf-8') as f:
                json.dump({
                    'uploaded_files': list(set(uploaded_files)),
                    'last_update': time.time()
                }, f, indent=2, ensure_ascii=False)
        except Exception as e:
            print(f"⚠️ 保存状态失败: {str(e)}")
    
    def _generate_summary(
        self,
        results: List[Dict[str, Any]],
        albums: Dict[str, List[str]],
        duration: float
    ) -> Dict[str, Any]:
        """生成上传摘要"""
        successful = sum(1 for r in results if r['success'])
        failed = sum(1 for r in results if not r['success'])
        total_files = sum(len(files) for files in albums.values())
        skipped = total_files - len(results)
        
        return {
            'total_files': total_files,
            'successful': successful,
            'failed': failed,
            'skipped': skipped,
            'albums_created': len(albums),
            'duration': duration
        }
    
    def _empty_summary(self) -> Dict[str, Any]:
        """空摘要"""
        return {
            'total_files': 0,
            'successful': 0,
            'failed': 0,
            'skipped': 0,
            'albums_created': 0,
            'duration': 0.0
        }
    
    def _print_summary(self, summary: Dict[str, Any]):
        """打印摘要"""
        print("\n" + "━" * 60)
        print("📊 上传完成!\n")
        print(f"  总文件数: {summary['total_files']}")
        print(f"  成功: {summary['successful']} ✅")
        print(f"  失败: {summary['failed']} ❌")
        print(f"  跳过: {summary['skipped']}")
        print(f"  相册数: {summary['albums_created']}")
        print(f"  耗时: {summary['duration']:.2f} 秒")
    
    def _generate_report(
        self,
        results: List[Dict[str, Any]],
        albums: Dict[str, List[str]],
        summary: Dict[str, Any],
        output_path: str
    ):
        """生成 JSON 报告"""
        # 按相册分组结果
        album_results = {}
        for result in results:
            album_name = result['album_name']
            if album_name not in album_results:
                album_results[album_name] = []
            album_results[album_name].append(result)
        
        # 构建报告
        report = {
            'summary': summary,
            'albums': album_results,
            'timestamp': time.time()
        }
        
        try:
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump(report, f, indent=2, ensure_ascii=False)
            print(f"\n💾 报告已保存: {output_path}")
        except Exception as e:
            print(f"\n⚠️ 保存报告失败: {str(e)}")
    
    def _generate_html(
        self,
        results: List[Dict[str, Any]],
        albums: Dict[str, List[str]],
        output_path: str
    ):
        """生成 HTML 相册"""
        # 按相册分组成功的结果
        album_images = {}
        for result in results:
            if not result['success']:
                continue
            
            album_name = result['album_name']
            if album_name not in album_images:
                album_images[album_name] = []
            
            album_images[album_name].append({
                'file_name': result['file_name'],
                'url': result['url'],
                'display_url': result['display_url'],
                'delete_url': result['delete_url']
            })
        
        # 生成 HTML
        albums_html = ''
        for album_name, images in album_images.items():
            images_html = ''.join([
                f'''
                <div class="image-card">
                    <img src="{img['url']}" alt="{img['file_name']}" loading="lazy">
                    <div class="image-info">
                        <p class="filename">{img['file_name']}</p>
                        <div class="links">
                            <a href="{img['display_url']}" target="_blank">查看</a>
                            <a href="{img['url']}" target="_blank">原图</a>
                            <a href="{img['delete_url']}" target="_blank">删除</a>
                        </div>
                    </div>
                </div>
                '''
                for img in images
            ])
            
            albums_html += f'''
            <div class="album">
                <h2>📁 {album_name}</h2>
                <p class="stats">共 {len(images)} 张图片</p>
                <div class="gallery">
                    {images_html}
                </div>
            </div>
            '''
        
        html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>图片相册</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; }}
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #f5f5f5;
            padding: 20px;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }}
        h1 {{
            color: #333;
            margin-bottom: 30px;
            text-align: center;
        }}
        .album {{
            margin-bottom: 50px;
        }}
        .album h2 {{
            color: #555;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 2px solid #e0e0e0;
        }}
        .stats {{
            color: #888;
            margin-bottom: 20px;
            font-size: 14px;
        }}
        .gallery {{
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 20px;
        }}
        .image-card {{
            background: #fafafa;
            border-radius: 8px;
            overflow: hidden;
            transition: transform 0.2s;
        }}
        .image-card:hover {{
            transform: translateY(-5px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        }}
        .image-card img {{
            width: 100%;
            height: 200px;
            object-fit: cover;
            display: block;
        }}
        .image-info {{
            padding: 15px;
        }}
        .filename {{
            font-size: 14px;
            color: #333;
            margin-bottom: 10px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }}
        .links {{
            display: flex;
            gap: 10px;
        }}
        .links a {{
            flex: 1;
            text-align: center;
            padding: 8px;
            background: #007bff;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            font-size: 12px;
            transition: background 0.2s;
        }}
        .links a:hover {{
            background: #0056b3;
        }}
        .links a:nth-child(3) {{
            background: #dc3545;
        }}
        .links a:nth-child(3):hover {{
            background: #c82333;
        }}
    </style>
</head>
<body>
    <div class="container">
        <h1>🖼️ 图片相册</h1>
        {albums_html}
    </div>
</body>
</html>'''
        
        try:
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write(html)
            print(f"📄 HTML 相册已生成: {output_path}")
        except Exception as e:
            print(f"⚠️ 生成 HTML 失败: {str(e)}")

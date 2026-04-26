"""
ImgBB 相册导出模块

提供将相册信息导出为 JSON 和 Markdown 格式的功能。
"""

import json
import logging
from typing import Optional
from datetime import datetime
from pathlib import Path


class ExportModule:
    """导出模块，负责导出相册信息为 JSON 或 Markdown 格式"""
    
    def __init__(self, album_manager):
        """
        初始化导出模块
        
        参数：
            album_manager: AlbumManager 实例
        """
        self.album_manager = album_manager
        self.logger = logging.getLogger(__name__)
    
    def export_to_json(
        self,
        output_path: str,
        album_name: Optional[str] = None
    ) -> bool:
        """
        导出相册信息为 JSON 格式
        
        参数：
            output_path: 输出文件路径
            album_name: 可选的相册名称，如果指定则只导出该相册，否则导出所有相册
        
        返回：
            True 表示导出成功，False 表示导出失败
        """
        try:
            # 获取当前时间作为导出时间
            export_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            
            # 构建导出数据结构
            export_data = {
                "export_time": export_time,
                "total_albums": 0,
                "total_images": 0,
                "albums": []
            }
            
            # 如果指定了相册名称，只导出该相册
            if album_name:
                album_details = self.album_manager.get_album_details(album_name)
                
                if not album_details:
                    self.logger.error(f"相册不存在: {album_name}")
                    return False
                
                # 构建相册数据
                album_data = {
                    "name": album_details['name'],
                    "image_count": len(album_details['images']),
                    "created_at": album_details['created_at'],
                    "updated_at": album_details['updated_at'],
                    "images": []
                }
                
                # 添加图片信息
                for img in album_details['images']:
                    album_data['images'].append({
                        "file_name": img['file_name'],
                        "url": img['url'],
                        "display_url": img['display_url'],
                        "delete_url": img['delete_url'],
                        "size": img['size'],
                        "uploaded_at": img['uploaded_at']
                    })
                
                export_data['albums'].append(album_data)
                export_data['total_albums'] = 1
                export_data['total_images'] = len(album_details['images'])
                
            else:
                # 导出所有相册
                albums = self.album_manager.list_albums()
                
                for album in albums:
                    album_details = self.album_manager.get_album_details(album['name'])
                    
                    if not album_details:
                        continue
                    
                    # 构建相册数据
                    album_data = {
                        "name": album_details['name'],
                        "image_count": len(album_details['images']),
                        "created_at": album_details['created_at'],
                        "updated_at": album_details['updated_at'],
                        "images": []
                    }
                    
                    # 添加图片信息
                    for img in album_details['images']:
                        album_data['images'].append({
                            "file_name": img['file_name'],
                            "url": img['url'],
                            "display_url": img['display_url'],
                            "delete_url": img['delete_url'],
                            "size": img['size'],
                            "uploaded_at": img['uploaded_at']
                        })
                    
                    export_data['albums'].append(album_data)
                    export_data['total_images'] += len(album_details['images'])
                
                export_data['total_albums'] = len(albums)
            
            # 在文件名中添加时间戳
            output_path = self._add_timestamp_to_filename(output_path)
            
            # 确保输出目录存在
            output_dir = Path(output_path).parent
            if output_dir != Path('.'):
                output_dir.mkdir(parents=True, exist_ok=True)
            
            # 写入 JSON 文件
            with open(output_path, 'w', encoding='utf-8') as f:
                json.dump(export_data, f, ensure_ascii=False, indent=2)
            
            self.logger.info(f"JSON 导出成功: {output_path}")
            self.logger.info(f"导出了 {export_data['total_albums']} 个相册，共 {export_data['total_images']} 张图片")
            return True
            
        except Exception as e:
            self.logger.error(f"JSON 导出失败: {e}")
            return False
    
    def export_to_markdown(
        self,
        output_path: str,
        album_name: Optional[str] = None
    ) -> bool:
        """
        导出相册信息为 Markdown 格式
        
        生成格式化的 Markdown 表格，包含图片缩略图和链接。
        
        参数：
            output_path: 输出文件路径
            album_name: 可选的相册名称，如果指定则只导出该相册，否则导出所有相册
        
        返回：
            True 表示导出成功，False 表示导出失败
        """
        try:
            # 获取当前时间作为导出时间
            export_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            
            # 构建 Markdown 内容
            markdown_lines = []
            markdown_lines.append("# ImgBB 相册导出")
            markdown_lines.append("")
            markdown_lines.append(f"**导出时间**: {export_time}")
            markdown_lines.append("")
            
            total_albums = 0
            total_images = 0
            
            # 如果指定了相册名称，只导出该相册
            if album_name:
                album_details = self.album_manager.get_album_details(album_name)
                
                if not album_details:
                    self.logger.error(f"相册不存在: {album_name}")
                    return False
                
                total_albums = 1
                total_images = len(album_details['images'])
                
                # 添加相册信息
                self._add_album_to_markdown(markdown_lines, album_details)
                
            else:
                # 导出所有相册
                albums = self.album_manager.list_albums()
                total_albums = len(albums)
                
                for album in albums:
                    album_details = self.album_manager.get_album_details(album['name'])
                    
                    if not album_details:
                        continue
                    
                    total_images += len(album_details['images'])
                    
                    # 添加相册信息
                    self._add_album_to_markdown(markdown_lines, album_details)
            
            # 添加统计信息
            markdown_lines.insert(3, f"**相册总数**: {total_albums}")
            markdown_lines.insert(4, f"**图片总数**: {total_images}")
            markdown_lines.insert(5, "")
            markdown_lines.insert(6, "---")
            markdown_lines.insert(7, "")
            
            # 在文件名中添加时间戳
            output_path = self._add_timestamp_to_filename(output_path)
            
            # 确保输出目录存在
            output_dir = Path(output_path).parent
            if output_dir != Path('.'):
                output_dir.mkdir(parents=True, exist_ok=True)
            
            # 写入 Markdown 文件
            with open(output_path, 'w', encoding='utf-8') as f:
                f.write('\n'.join(markdown_lines))
            
            self.logger.info(f"Markdown 导出成功: {output_path}")
            self.logger.info(f"导出了 {total_albums} 个相册，共 {total_images} 张图片")
            return True
            
        except Exception as e:
            self.logger.error(f"Markdown 导出失败: {e}")
            return False
    
    def _add_album_to_markdown(self, markdown_lines: list, album_details: dict) -> None:
        """
        将相册信息添加到 Markdown 内容中
        
        参数：
            markdown_lines: Markdown 行列表
            album_details: 相册详细信息字典
        """
        # 添加相册标题
        markdown_lines.append(f"## 相册: {album_details['name']}")
        markdown_lines.append("")
        markdown_lines.append(f"- **图片数量**: {len(album_details['images'])}")
        markdown_lines.append(f"- **创建时间**: {album_details['created_at']}")
        markdown_lines.append(f"- **更新时间**: {album_details['updated_at']}")
        markdown_lines.append("")
        
        # 如果相册为空，跳过表格
        if not album_details['images']:
            markdown_lines.append("*该相册暂无图片*")
            markdown_lines.append("")
            return
        
        # 添加表格头
        markdown_lines.append("| 缩略图 | 文件名 | 大小 | 上传时间 | 链接 |")
        markdown_lines.append("|--------|--------|------|----------|------|")
        
        # 添加每张图片的信息
        for img in album_details['images']:
            # 格式化文件大小
            size_str = self._format_file_size(img['size'])
            
            # 构建缩略图（使用 Markdown 图片语法，限制高度）
            thumbnail = f"<img src=\"{img['url']}\" height=\"100\" />"
            
            # 构建链接
            links = f"[查看]({img['display_url']}) / [原图]({img['url']}) / [删除]({img['delete_url']})"
            
            # 添加表格行
            markdown_lines.append(
                f"| {thumbnail} | {img['file_name']} | {size_str} | {img['uploaded_at']} | {links} |"
            )
        
        markdown_lines.append("")
    
    def _format_file_size(self, size_bytes: int) -> str:
        """
        格式化文件大小为人类可读的格式
        
        参数：
            size_bytes: 文件大小（字节）
        
        返回：
            格式化后的文件大小字符串
        """
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size_bytes < 1024.0:
                return f"{size_bytes:.2f} {unit}"
            size_bytes /= 1024.0
        return f"{size_bytes:.2f} TB"
    
    def _add_timestamp_to_filename(self, filepath: str) -> str:
        """
        在文件名中添加时间戳，避免覆盖已有文件
        
        参数：
            filepath: 原始文件路径
        
        返回：
            添加时间戳后的文件路径
        """
        path = Path(filepath)
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        
        # 构建新文件名：原文件名_时间戳.扩展名
        new_filename = f"{path.stem}_{timestamp}{path.suffix}"
        new_path = path.parent / new_filename
        
        return str(new_path)

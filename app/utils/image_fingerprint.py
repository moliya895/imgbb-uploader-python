"""
图片指纹清除工具

通过微调图片来改变文件哈希值，避免被 ImgBB 识别为重复上传
"""

import io
import hashlib
from PIL import Image, ImageEnhance
from typing import Optional, Tuple
import random


class ImageFingerprint:
    """图片指纹清除器"""
    
    @staticmethod
    def calculate_hash(image_data: bytes) -> str:
        """计算图片的 MD5 哈希值"""
        return hashlib.md5(image_data).hexdigest()
    
    @staticmethod
    def remove_fingerprint(
        image_data: bytes,
        method: str = "auto"
    ) -> Tuple[bytes, str, str]:
        """
        清除图片指纹
        
        参数：
            image_data: 原始图片数据
            method: 处理方法 (auto, crop, brightness, contrast, exif, all)
        
        返回：
            (处理后的图片数据, 原始哈希, 新哈希)
        """
        # 计算原始哈希
        original_hash = ImageFingerprint.calculate_hash(image_data)
        
        # 打开图片
        img = Image.open(io.BytesIO(image_data))
        
        # 根据方法处理图片
        if method == "auto":
            # 随机选择一种方法
            method = random.choice(["crop", "brightness", "contrast"])
        
        if method == "crop":
            img = ImageFingerprint._crop_one_pixel(img)
        elif method == "brightness":
            img = ImageFingerprint._adjust_brightness(img)
        elif method == "contrast":
            img = ImageFingerprint._adjust_contrast(img)
        elif method == "exif":
            img = ImageFingerprint._clear_exif(img)
        elif method == "all":
            # 应用所有方法
            img = ImageFingerprint._crop_one_pixel(img)
            img = ImageFingerprint._adjust_brightness(img)
            img = ImageFingerprint._clear_exif(img)
        
        # 保存处理后的图片
        output = io.BytesIO()
        
        # 保持原始格式
        img_format = img.format or "PNG"
        if img_format == "JPEG":
            # JPEG 使用高质量保存
            img.save(output, format=img_format, quality=95)
        else:
            img.save(output, format=img_format)
        
        new_data = output.getvalue()
        new_hash = ImageFingerprint.calculate_hash(new_data)
        
        return new_data, original_hash, new_hash
    
    @staticmethod
    def _crop_one_pixel(img: Image.Image) -> Image.Image:
        """裁剪掉 1 像素（从右下角）"""
        width, height = img.size
        if width > 1 and height > 1:
            # 裁剪掉右边和底部各 1 像素
            img = img.crop((0, 0, width - 1, height - 1))
        return img
    
    @staticmethod
    def _adjust_brightness(img: Image.Image, factor: Optional[float] = None) -> Image.Image:
        """微调亮度（默认 1-2% 的随机变化）"""
        if factor is None:
            # 随机调整 1-2%
            factor = 1.0 + random.uniform(0.01, 0.02)
        
        enhancer = ImageEnhance.Brightness(img)
        return enhancer.enhance(factor)
    
    @staticmethod
    def _adjust_contrast(img: Image.Image, factor: Optional[float] = None) -> Image.Image:
        """微调对比度（默认 1-2% 的随机变化）"""
        if factor is None:
            # 随机调整 1-2%
            factor = 1.0 + random.uniform(0.01, 0.02)
        
        enhancer = ImageEnhance.Contrast(img)
        return enhancer.enhance(factor)
    
    @staticmethod
    def _clear_exif(img: Image.Image) -> Image.Image:
        """清除 EXIF 信息"""
        # 创建一个没有 EXIF 的新图片
        data = list(img.getdata())
        image_without_exif = Image.new(img.mode, img.size)
        image_without_exif.putdata(data)
        return image_without_exif
    
    @staticmethod
    def batch_remove_fingerprint(
        image_files: list,
        method: str = "auto"
    ) -> list:
        """
        批量清除图片指纹
        
        参数：
            image_files: 图片文件路径列表
            method: 处理方法
        
        返回：
            处理结果列表 [(文件路径, 原始哈希, 新哈希, 处理后的数据)]
        """
        results = []
        
        for file_path in image_files:
            try:
                with open(file_path, 'rb') as f:
                    image_data = f.read()
                
                new_data, original_hash, new_hash = ImageFingerprint.remove_fingerprint(
                    image_data, method
                )
                
                results.append({
                    'file_path': file_path,
                    'original_hash': original_hash,
                    'new_hash': new_hash,
                    'new_data': new_data,
                    'success': True
                })
            except Exception as e:
                results.append({
                    'file_path': file_path,
                    'error': str(e),
                    'success': False
                })
        
        return results


# 使用示例
if __name__ == "__main__":
    import sys
    
    if len(sys.argv) < 2:
        print("用法: python image_fingerprint.py <图片路径>")
        sys.exit(1)
    
    file_path = sys.argv[1]
    
    print(f"处理图片: {file_path}")
    
    with open(file_path, 'rb') as f:
        image_data = f.read()
    
    new_data, original_hash, new_hash = ImageFingerprint.remove_fingerprint(image_data)
    
    print(f"原始哈希: {original_hash}")
    print(f"新哈希:   {new_hash}")
    print(f"哈希已改变: {'✅' if original_hash != new_hash else '❌'}")
    
    # 保存处理后的图片
    output_path = file_path.replace(".", "_processed.")
    with open(output_path, 'wb') as f:
        f.write(new_data)
    
    print(f"已保存到: {output_path}")

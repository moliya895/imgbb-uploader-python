"""
单张图片上传示例
"""

import os
import sys

# 添加父目录到路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from imgbb_uploader import ImgBBUploader
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 获取 API Key
API_KEY = os.getenv('IMGBB_API_KEY')

if not API_KEY:
    print("❌ 错误: 请在 .env 文件中设置 IMGBB_API_KEY")
    sys.exit(1)

# 创建上传器
uploader = ImgBBUploader(api_key=API_KEY)

print("=" * 60)
print("ImgBB 单张图片上传示例")
print("=" * 60)

# 示例 1: 基本上传
print("\n示例 1: 基本上传")
print("-" * 60)

# 注意：请替换为实际存在的图片路径
test_image = "test.jpg"

if os.path.exists(test_image):
    result = uploader.upload_file(test_image)
    
    if result['success']:
        print("✅ 上传成功!")
        print(f"  URL: {result['data']['url']}")
        print(f"  删除 URL: {result['data']['delete_url']}")
    else:
        print(f"❌ 上传失败: {result['error']['message']}")
else:
    print(f"⚠️ 测试图片不存在: {test_image}")
    print("请创建一个测试图片或修改 test_image 变量")

# 示例 2: 自定义文件名
print("\n示例 2: 自定义文件名")
print("-" * 60)

if os.path.exists(test_image):
    result = uploader.upload_file(
        test_image,
        name="my-custom-name"
    )
    
    if result['success']:
        print("✅ 上传成功!")
        print(f"  URL: {result['data']['url']}")
    else:
        print(f"❌ 上传失败: {result['error']['message']}")

# 示例 3: 设置过期时间
print("\n示例 3: 设置过期时间（10分钟）")
print("-" * 60)

if os.path.exists(test_image):
    result = uploader.upload_file(
        test_image,
        name="temporary-image",
        expiration=600  # 10分钟
    )
    
    if result['success']:
        print("✅ 上传成功!")
        print(f"  URL: {result['data']['url']}")
        print(f"  过期时间: {result['data'].get('expiration', 'N/A')} 秒")
    else:
        print(f"❌ 上传失败: {result['error']['message']}")

# 示例 4: 上传 Base64
print("\n示例 4: 上传 Base64 图片")
print("-" * 60)

if os.path.exists(test_image):
    import base64
    
    with open(test_image, 'rb') as f:
        base64_data = base64.b64encode(f.read()).decode()
    
    result = uploader.upload_base64(
        base64_data,
        name="base64-image"
    )
    
    if result['success']:
        print("✅ 上传成功!")
        print(f"  URL: {result['data']['url']}")
    else:
        print(f"❌ 上传失败: {result['error']['message']}")

# 示例 5: 上传 URL
print("\n示例 5: 上传来自 URL 的图片")
print("-" * 60)

image_url = "https://via.placeholder.com/300"

result = uploader.upload_url(
    image_url,
    name="url-image"
)

if result['success']:
    print("✅ 上传成功!")
    print(f"  URL: {result['data']['url']}")
else:
    print(f"❌ 上传失败: {result['error']['message']}")

print("\n" + "=" * 60)
print("示例完成!")
print("=" * 60)

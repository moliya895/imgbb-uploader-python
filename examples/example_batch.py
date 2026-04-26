"""
批量上传示例
"""

import os
import sys

# 添加父目录到路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from batch_uploader import BatchUploader
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 获取 API Key
API_KEY = os.getenv('IMGBB_API_KEY')

if not API_KEY:
    print("❌ 错误: 请在 .env 文件中设置 IMGBB_API_KEY")
    sys.exit(1)

# 创建批量上传器
batch = BatchUploader(
    api_key=API_KEY,
    max_concurrent=3  # 并发数
)

print("=" * 60)
print("ImgBB 批量上传示例")
print("=" * 60)

# 示例文件夹路径（请替换为实际路径）
test_folder = "./test-images"

# 检查文件夹是否存在
if not os.path.exists(test_folder):
    print(f"\n⚠️ 测试文件夹不存在: {test_folder}")
    print("\n请创建文件夹并放入图片，或修改 test_folder 变量")
    print("\n示例文件夹结构:")
    print("  test-images/")
    print("    ├── image1.jpg")
    print("    ├── image2.png")
    print("    └── subfolder/")
    print("        ├── image3.jpg")
    print("        └── image4.png")
    sys.exit(1)

# 批量上传
print(f"\n开始批量上传: {test_folder}")
print("-" * 60)

summary = batch.upload_folder(
    folder_path=test_folder,
    recursive=True,  # 递归子文件夹
    skip_existing=True,  # 跳过已上传
    output_report="upload-report.json",  # 生成 JSON 报告
    output_html="album.html"  # 生成 HTML 相册
)

# 显示结果
print("\n" + "=" * 60)
print("批量上传完成!")
print("=" * 60)
print(f"\n总文件数: {summary['total_files']}")
print(f"成功: {summary['successful']} ✅")
print(f"失败: {summary['failed']} ❌")
print(f"跳过: {summary['skipped']}")
print(f"相册数: {summary['albums_created']}")
print(f"耗时: {summary['duration']:.2f} 秒")

if summary['successful'] > 0:
    print("\n📄 已生成:")
    print("  - upload-report.json (JSON 报告)")
    print("  - album.html (HTML 相册)")
    print("\n💡 提示: 在浏览器中打开 album.html 查看相册")

print("\n" + "=" * 60)

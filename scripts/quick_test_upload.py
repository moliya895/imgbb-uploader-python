"""
快速上传测试

直接测试 ImgBB API 是否可用
"""

import asyncio
import sys
import os

# 添加项目路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# 加载环境变量
from dotenv import load_dotenv
load_dotenv()

from app.utils.imgbb_client import get_imgbb_client


async def test_imgbb_api():
    """测试 ImgBB API"""
    print("=" * 60)
    print("ImgBB API 测试")
    print("=" * 60)
    
    try:
        # 获取客户端
        client = get_imgbb_client()
        print(f"✓ ImgBB 客户端创建成功")
        print(f"  API Key: {client.api_key[:10]}...{client.api_key[-4:]}")
        print()
        
        # 创建一个简单的测试图片（1x1 像素的红色 PNG）
        import base64
        # 这是一个 1x1 红色像素的 PNG 图片的 base64 编码
        test_image_base64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="
        
        print("📤 上传测试图片（1x1 像素）...")
        result = await client.upload_base64(
            base64_data=test_image_base64,
            name="test_upload"
        )
        
        print()
        print("📊 上传结果:")
        print(f"  成功: {result.get('success')}")
        
        if result.get('success'):
            data = result.get('data', {})
            print(f"  ✓ 上传成功！")
            print(f"  图片 URL: {data.get('url')}")
            print(f"  显示 URL: {data.get('url_viewer')}")
            print(f"  删除 URL: {data.get('delete_url')}")
            print(f"  大小: {data.get('size')} 字节")
            return True
        else:
            error = result.get('error', {})
            print(f"  ✗ 上传失败")
            print(f"  错误类型: {error.get('type')}")
            print(f"  错误信息: {error.get('message')}")
            return False
            
    except ValueError as e:
        print(f"✗ 配置错误: {e}")
        print()
        print("请检查 .env 文件中的 IMGBB_API_KEY 配置")
        return False
    except Exception as e:
        print(f"✗ 异常: {e}")
        import traceback
        traceback.print_exc()
        return False


async def main():
    """主函数"""
    success = await test_imgbb_api()
    
    print()
    print("=" * 60)
    if success:
        print("✅ ImgBB API 测试通过")
        print()
        print("API 工作正常，上传失败可能是其他原因：")
        print("1. 文件名过长或包含特殊字符")
        print("2. 文件大小超过限制（32MB）")
        print("3. 网络连接问题")
        print("4. ImgBB 速率限制")
    else:
        print("❌ ImgBB API 测试失败")
        print()
        print("请检查：")
        print("1. .env 文件中的 IMGBB_API_KEY 是否正确")
        print("2. 网络连接是否正常")
        print("3. ImgBB 服务是否可访问")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())

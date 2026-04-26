"""
上传后端策略模式示例

演示如何使用不同的上传后端
"""

import asyncio
import os
import sys
from pathlib import Path

# 添加项目根目录到 Python 路径
sys.path.insert(0, str(Path(__file__).parent.parent))

# 设置环境变量（示例）
os.environ['IMGBB_API_KEY'] = 'your_imgbb_api_key_here'
os.environ['TELEGRAM_BOT_TOKEN'] = 'your_telegram_bot_token_here'
os.environ['TELEGRAM_CHAT_ID'] = 'your_telegram_chat_id_here'

from app.services.upload_backends import ImgBBBackend, TelegramBackend
from app.services.upload_service import UploadService


async def example_imgbb_backend():
    """示例：使用 ImgBB 后端"""
    print("=== ImgBB 后端示例 ===")
    
    # 获取后端实例
    backend = UploadService.get_backend("imgbb")
    
    # 检查是否已配置
    if not backend.is_configured():
        print("❌ ImgBB 未配置，请设置 IMGBB_API_KEY 环境变量")
        return
    
    print(f"✅ 后端名称: {backend.get_backend_name()}")
    print(f"✅ 已配置: {backend.is_configured()}")
    
    # 上传文件（示例）
    # result = await backend.upload_file("path/to/image.jpg", name="my_image")
    # print(f"上传结果: {result}")


async def example_telegram_backend():
    """示例：使用 Telegram 后端"""
    print("\n=== Telegram 后端示例 ===")
    
    # 获取后端实例
    backend = UploadService.get_backend("telegram")
    
    # 检查是否已配置
    if not backend.is_configured():
        print("❌ Telegram 未配置，请设置 TELEGRAM_BOT_TOKEN 和 TELEGRAM_CHAT_ID 环境变量")
        return
    
    print(f"✅ 后端名称: {backend.get_backend_name()}")
    print(f"✅ 已配置: {backend.is_configured()}")
    
    # 上传文件（示例）
    # result = await backend.upload_file("path/to/image.jpg", caption="My Photo")
    # print(f"上传结果: {result}")


async def example_backend_switching():
    """示例：动态切换后端"""
    print("\n=== 动态切换后端示例 ===")
    
    # 检查哪些后端可用
    backends = ["imgbb", "telegram"]
    available_backends = []
    
    for backend_name in backends:
        if UploadService.is_backend_configured(backend_name):
            available_backends.append(backend_name)
            print(f"✅ {backend_name.upper()} 可用")
        else:
            print(f"❌ {backend_name.upper()} 不可用")
    
    if not available_backends:
        print("\n⚠️ 没有可用的后端，请配置至少一个后端")
        return
    
    # 使用第一个可用的后端
    selected_backend = available_backends[0]
    print(f"\n📤 使用后端: {selected_backend.upper()}")
    
    backend = UploadService.get_backend(selected_backend)
    print(f"后端实例: {backend.__class__.__name__}")


async def example_upload_service_integration():
    """示例：UploadService 集成"""
    print("\n=== UploadService 集成示例 ===")
    
    # 模拟数据库会话和客户端
    db = None  # 实际使用时需要真实的数据库会话
    client = None  # 保留以向后兼容
    
    # 使用 ImgBB 后端上传（默认）
    print("\n1. 使用 ImgBB 后端（默认）:")
    if UploadService.is_backend_configured("imgbb"):
        print("   backend='imgbb' (默认)")
        # result = await UploadService.upload_single_image(
        #     db, client, "path/to/image.jpg", "my_album", backend="imgbb"
        # )
    else:
        print("   ❌ ImgBB 未配置")
    
    # 使用 Telegram 后端上传
    print("\n2. 使用 Telegram 后端:")
    if UploadService.is_backend_configured("telegram"):
        print("   backend='telegram'")
        # result = await UploadService.upload_single_image(
        #     db, client, "path/to/image.jpg", "my_album", backend="telegram"
        # )
    else:
        print("   ❌ Telegram 未配置")
    
    # 批量上传
    print("\n3. 批量上传:")
    if UploadService.is_backend_configured("imgbb"):
        print("   使用 ImgBB 批量上传")
        # result = await UploadService.upload_batch_images(
        #     db, client, ["image1.jpg", "image2.jpg"], "my_album", backend="imgbb"
        # )
    else:
        print("   ❌ ImgBB 未配置")


async def main():
    """主函数"""
    print("=" * 60)
    print("上传后端策略模式示例")
    print("=" * 60)
    
    await example_imgbb_backend()
    await example_telegram_backend()
    await example_backend_switching()
    await example_upload_service_integration()
    
    print("\n" + "=" * 60)
    print("示例完成！")
    print("=" * 60)


if __name__ == "__main__":
    asyncio.run(main())

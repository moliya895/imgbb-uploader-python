"""
速率限制器使用示例

演示如何使用 RateLimiter 类控制 API 调用频率
"""

import asyncio
import time
import sys
from pathlib import Path

# 添加项目根目录到 Python 路径
sys.path.insert(0, str(Path(__file__).parent.parent))

from app.utils.rate_limiter import RateLimiter


async def example_basic_usage():
    """基本使用示例"""
    print("=== 基本使用示例 ===\n")
    
    # 创建速率限制器：每秒 5 个请求
    limiter = RateLimiter(rate=5.0)
    print(f"创建速率限制器: {limiter}\n")
    
    # 连续发送 10 个请求
    print("连续发送 10 个请求...")
    start = time.monotonic()
    
    for i in range(10):
        await limiter.acquire()
        elapsed = time.monotonic() - start
        print(f"请求 {i+1:2d} - 已用时间: {elapsed:.3f}s")
    
    total_time = time.monotonic() - start
    print(f"\n总耗时: {total_time:.3f}s")
    print(f"预期耗时: ~1.0s (前 5 个立即完成，后 5 个需要等待 1 秒)\n")


async def example_concurrent_requests():
    """并发请求示例"""
    print("=== 并发请求示例 ===\n")
    
    # 创建速率限制器：每秒 10 个请求
    limiter = RateLimiter(rate=10.0)
    
    async def make_request(request_id: int):
        """模拟 API 请求"""
        await limiter.acquire()
        print(f"请求 {request_id} 完成")
    
    # 并发发送 20 个请求
    print("并发发送 20 个请求...")
    start = time.monotonic()
    
    tasks = [make_request(i) for i in range(20)]
    await asyncio.gather(*tasks)
    
    total_time = time.monotonic() - start
    print(f"\n总耗时: {total_time:.3f}s")
    print(f"预期耗时: ~1.0s (前 10 个立即完成，后 10 个需要等待 1 秒)\n")


async def example_try_acquire():
    """尝试获取令牌示例（不等待）"""
    print("=== 尝试获取令牌示例 ===\n")
    
    # 创建速率限制器：每秒 5 个请求
    limiter = RateLimiter(rate=5.0)
    
    # 尝试获取 10 个令牌
    print("尝试获取 10 个令牌（不等待）...")
    success_count = 0
    
    for i in range(10):
        if await limiter.try_acquire():
            print(f"请求 {i+1:2d} - 成功获取令牌")
            success_count += 1
        else:
            print(f"请求 {i+1:2d} - 令牌不足，跳过")
    
    print(f"\n成功: {success_count}/10")
    print(f"预期: 5/10 (桶容量为 5)\n")


async def example_custom_capacity():
    """自定义容量示例"""
    print("=== 自定义容量示例 ===\n")
    
    # 创建速率限制器：每秒 5 个请求，容量 10
    limiter = RateLimiter(rate=5.0, capacity=10)
    print(f"创建速率限制器: {limiter}\n")
    
    # 立即发送 10 个请求（使用初始容量）
    print("立即发送 10 个请求...")
    start = time.monotonic()
    
    for i in range(10):
        await limiter.acquire()
        print(f"请求 {i+1:2d} 完成")
    
    elapsed = time.monotonic() - start
    print(f"\n耗时: {elapsed:.3f}s")
    print(f"预期: <0.1s (使用初始容量，立即完成)\n")
    
    # 再发送 5 个请求（需要等待）
    print("再发送 5 个请求...")
    start = time.monotonic()
    
    for i in range(5):
        await limiter.acquire()
        print(f"请求 {i+1:2d} 完成")
    
    elapsed = time.monotonic() - start
    print(f"\n耗时: {elapsed:.3f}s")
    print(f"预期: ~1.0s (需要等待令牌生成)\n")


async def example_telegram_rate_limiting():
    """Telegram API 速率限制示例"""
    print("=== Telegram API 速率限制示例 ===\n")
    
    # Telegram Bot API 限制：30 req/s
    limiter = RateLimiter(rate=30.0)
    print(f"创建 Telegram 速率限制器: {limiter}\n")
    
    async def upload_photo(photo_id: int):
        """模拟上传照片"""
        # 获取令牌（等待直到可以发送请求）
        await limiter.acquire()
        
        # 模拟上传操作
        print(f"上传照片 {photo_id}")
    
    # 批量上传 50 张照片
    print("批量上传 50 张照片...")
    start = time.monotonic()
    
    tasks = [upload_photo(i) for i in range(50)]
    await asyncio.gather(*tasks)
    
    total_time = time.monotonic() - start
    print(f"\n总耗时: {total_time:.3f}s")
    print(f"预期耗时: ~0.67s (前 30 个立即完成，后 20 个需要等待)\n")
    print(f"平均速率: {50 / total_time:.1f} req/s")


async def main():
    """主函数"""
    print("\n" + "="*60)
    print("速率限制器使用示例")
    print("="*60 + "\n")
    
    # 运行所有示例
    await example_basic_usage()
    await asyncio.sleep(0.5)
    
    await example_concurrent_requests()
    await asyncio.sleep(0.5)
    
    await example_try_acquire()
    await asyncio.sleep(0.5)
    
    await example_custom_capacity()
    await asyncio.sleep(0.5)
    
    await example_telegram_rate_limiting()
    
    print("="*60)
    print("所有示例运行完成！")
    print("="*60 + "\n")


if __name__ == "__main__":
    # 运行示例
    asyncio.run(main())

"""
速率限制器（令牌桶算法）

用于控制 API 调用频率，防止超过速率限制
"""

import asyncio
import time
import logging
from typing import Optional


logger = logging.getLogger(__name__)


class RateLimiter:
    """
    令牌桶算法速率限制器
    
    令牌桶算法原理：
    - 桶中存储令牌，每次请求消耗一个令牌
    - 令牌以固定速率生成（rate tokens/second）
    - 桶有最大容量（capacity），超过容量的令牌会被丢弃
    - 如果桶中没有令牌，请求需要等待
    """

    def __init__(self, rate: float, capacity: Optional[int] = None):
        """
        初始化速率限制器

        参数：
            rate: 令牌生成速率（tokens/second），例如 30 表示每秒 30 个请求
            capacity: 桶的最大容量（可选，默认等于 rate）
        """
        if rate <= 0:
            raise ValueError("速率必须大于 0")

        self.rate = rate  # 令牌生成速率（tokens/second）
        self.capacity = capacity if capacity is not None else int(rate)  # 桶容量
        self.tokens = float(self.capacity)  # 当前令牌数（初始为满）
        self.last_update = time.monotonic()  # 上次更新时间
        self.lock = asyncio.Lock()  # 异步锁，保证线程安全

        logger.info(f"速率限制器初始化: {rate} req/s, 容量: {self.capacity}")

    async def acquire(self, tokens: int = 1) -> None:
        """
        异步获取令牌（如果没有令牌则等待）

        参数：
            tokens: 需要获取的令牌数（默认 1）
        """
        if tokens <= 0:
            raise ValueError("令牌数必须大于 0")

        if tokens > self.capacity:
            raise ValueError(f"请求的令牌数 ({tokens}) 超过桶容量 ({self.capacity})")

        async with self.lock:
            # 更新令牌数
            await self._refill()

            # 如果令牌不足，计算需要等待的时间
            if self.tokens < tokens:
                wait_time = (tokens - self.tokens) / self.rate
                logger.debug(f"令牌不足，等待 {wait_time:.3f} 秒")
                
                # 等待令牌生成
                await asyncio.sleep(wait_time)
                
                # 重新更新令牌数
                await self._refill()

            # 消耗令牌
            self.tokens -= tokens
            logger.debug(f"消耗 {tokens} 个令牌，剩余: {self.tokens:.2f}")

    async def _refill(self) -> None:
        """
        补充令牌（根据时间流逝生成新令牌）
        """
        now = time.monotonic()
        elapsed = now - self.last_update

        # 计算新生成的令牌数
        new_tokens = elapsed * self.rate

        # 更新令牌数（不超过容量）
        self.tokens = min(self.capacity, self.tokens + new_tokens)
        self.last_update = now

    def get_available_tokens(self) -> float:
        """
        获取当前可用令牌数（不加锁，仅供参考）

        返回：
            当前可用令牌数
        """
        now = time.monotonic()
        elapsed = now - self.last_update
        new_tokens = elapsed * self.rate
        return min(self.capacity, self.tokens + new_tokens)

    async def try_acquire(self, tokens: int = 1) -> bool:
        """
        尝试获取令牌（不等待）

        参数：
            tokens: 需要获取的令牌数（默认 1）

        返回：
            是否成功获取令牌
        """
        if tokens <= 0:
            raise ValueError("令牌数必须大于 0")

        if tokens > self.capacity:
            return False

        async with self.lock:
            # 更新令牌数
            await self._refill()

            # 检查令牌是否足够
            if self.tokens >= tokens:
                self.tokens -= tokens
                logger.debug(f"成功获取 {tokens} 个令牌，剩余: {self.tokens:.2f}")
                return True
            else:
                logger.debug(f"令牌不足，需要 {tokens}，当前: {self.tokens:.2f}")
                return False

    def reset(self) -> None:
        """
        重置速率限制器（将令牌数恢复为满）
        """
        self.tokens = float(self.capacity)
        self.last_update = time.monotonic()
        logger.info("速率限制器已重置")

    def __repr__(self) -> str:
        """字符串表示"""
        return (
            f"RateLimiter(rate={self.rate}, capacity={self.capacity}, "
            f"tokens={self.tokens:.2f})"
        )

# 速率限制器 (Rate Limiter)

## 概述

`RateLimiter` 是一个基于令牌桶算法的异步速率限制器，用于控制 API 调用频率，防止超过速率限制。

## 令牌桶算法原理

令牌桶算法是一种常用的流量控制算法：

1. **令牌桶**：一个固定容量的桶，存储令牌
2. **令牌生成**：以固定速率（rate tokens/second）向桶中添加令牌
3. **令牌消耗**：每次请求消耗一个令牌
4. **容量限制**：桶有最大容量，超过容量的令牌会被丢弃
5. **等待机制**：如果桶中没有令牌，请求需要等待

## 特性

- ✅ 异步支持（基于 `asyncio`）
- ✅ 线程安全（使用 `asyncio.Lock`）
- ✅ 可配置速率和容量
- ✅ 支持等待获取令牌（`acquire`）
- ✅ 支持非阻塞尝试获取（`try_acquire`）
- ✅ 支持重置（`reset`）

## 基本使用

### 创建速率限制器

```python
from app.utils.rate_limiter import RateLimiter

# 创建速率限制器：每秒 30 个请求
limiter = RateLimiter(rate=30.0)

# 创建速率限制器：每秒 30 个请求，容量 50
limiter = RateLimiter(rate=30.0, capacity=50)
```

### 获取令牌（等待）

```python
import asyncio

async def make_request():
    # 获取令牌（如果没有令牌则等待）
    await limiter.acquire()
    
    # 执行 API 请求
    response = await api_client.request()
    return response

# 运行
asyncio.run(make_request())
```

### 尝试获取令牌（不等待）

```python
async def make_request_if_available():
    # 尝试获取令牌（不等待）
    if await limiter.try_acquire():
        # 执行 API 请求
        response = await api_client.request()
        return response
    else:
        # 令牌不足，跳过或稍后重试
        return None
```

### 批量请求

```python
async def batch_upload(files):
    tasks = []
    for file in files:
        tasks.append(upload_with_rate_limit(file))
    
    # 并发执行（速率限制器会自动控制频率）
    results = await asyncio.gather(*tasks)
    return results

async def upload_with_rate_limit(file):
    # 获取令牌
    await limiter.acquire()
    
    # 上传文件
    return await upload_file(file)
```

## Telegram 客户端集成

`TelegramClient` 已经集成了速率限制器：

```python
from app.utils.telegram_client import TelegramClient

# 创建客户端（默认 30 req/s）
client = TelegramClient(
    bot_token="your_bot_token",
    chat_id="your_chat_id",
    rate_limit=30.0  # 可选，默认 30 req/s
)

# 上传照片（自动应用速率限制）
result = await client.upload_photo("photo.jpg")
```

### 环境变量配置

可以通过环境变量配置速率限制：

```bash
# .env 文件
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id
TELEGRAM_RATE_LIMIT=30.0  # 可选，默认 30 req/s
```

```python
from app.utils.telegram_client import get_telegram_client

# 从环境变量创建客户端
client = get_telegram_client()
```

## API 参考

### RateLimiter

#### `__init__(rate: float, capacity: Optional[int] = None)`

创建速率限制器。

**参数：**
- `rate`: 令牌生成速率（tokens/second）
- `capacity`: 桶的最大容量（可选，默认等于 rate）

**示例：**
```python
limiter = RateLimiter(rate=30.0)  # 30 req/s，容量 30
limiter = RateLimiter(rate=30.0, capacity=50)  # 30 req/s，容量 50
```

#### `async acquire(tokens: int = 1) -> None`

异步获取令牌（如果没有令牌则等待）。

**参数：**
- `tokens`: 需要获取的令牌数（默认 1）

**示例：**
```python
await limiter.acquire()  # 获取 1 个令牌
await limiter.acquire(5)  # 获取 5 个令牌
```

#### `async try_acquire(tokens: int = 1) -> bool`

尝试获取令牌（不等待）。

**参数：**
- `tokens`: 需要获取的令牌数（默认 1）

**返回：**
- `True`: 成功获取令牌
- `False`: 令牌不足

**示例：**
```python
if await limiter.try_acquire():
    # 执行请求
    pass
else:
    # 令牌不足，跳过或稍后重试
    pass
```

#### `get_available_tokens() -> float`

获取当前可用令牌数（不加锁，仅供参考）。

**返回：**
- 当前可用令牌数

**示例：**
```python
available = limiter.get_available_tokens()
print(f"可用令牌: {available}")
```

#### `reset() -> None`

重置速率限制器（将令牌数恢复为满）。

**示例：**
```python
limiter.reset()
```

## 性能考虑

### 速率选择

- **Telegram Bot API**: 30 req/s（官方限制）
- **ImgBB API**: 根据 API 文档设置
- **自定义 API**: 根据实际限制设置

### 容量选择

- **默认容量**: 等于速率（`capacity = rate`）
- **突发流量**: 设置更大的容量以支持短时间内的突发请求
- **示例**: `RateLimiter(rate=30.0, capacity=50)` 允许短时间内发送 50 个请求

### 并发控制

速率限制器是线程安全的，可以在多个并发任务中使用：

```python
# 并发上传 100 张图片（速率限制器会自动控制频率）
tasks = [upload_photo(f"photo_{i}.jpg") for i in range(100)]
results = await asyncio.gather(*tasks)
```

## 测试

### 运行单元测试

```bash
# 运行速率限制器测试
python -m pytest tests/test_rate_limiter.py -v

# 运行 Telegram 集成测试
python -m pytest tests/test_telegram_rate_limiting.py -v
```

### 运行示例

```bash
# 运行速率限制器示例
python examples/example_rate_limiter.py
```

## 常见问题

### Q: 为什么上传速度比预期慢？

A: 每次上传需要调用两次 API（`sendPhoto` + `getFile`），因此实际速率是配置速率的一半。例如，30 req/s 的限制下，实际上传速率约为 15 photos/s。

### Q: 如何提高上传速度？

A: 
1. 增加速率限制（如果 API 允许）
2. 使用更大的容量以支持突发流量
3. 优化网络连接（使用代理、CDN 等）

### Q: 速率限制器是否支持多进程？

A: 当前实现基于 `asyncio.Lock`，仅支持单进程内的多任务并发。如果需要多进程支持，建议使用 Redis 等外部存储实现分布式速率限制。

### Q: 如何调试速率限制问题？

A: 启用日志记录：

```python
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger('app.utils.rate_limiter')
logger.setLevel(logging.DEBUG)
```

## 相关文档

- [Telegram Bot API 文档](https://core.telegram.org/bots/api)
- [令牌桶算法 - Wikipedia](https://en.wikipedia.org/wiki/Token_bucket)
- [asyncio 文档](https://docs.python.org/3/library/asyncio.html)

## 更新日志

### v1.0.0 (2024-01-XX)

- ✅ 实现令牌桶算法
- ✅ 支持异步操作
- ✅ 集成到 TelegramClient
- ✅ 添加单元测试和集成测试
- ✅ 添加使用示例和文档

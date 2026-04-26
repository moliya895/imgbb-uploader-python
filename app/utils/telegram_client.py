"""
Telegram Bot API 客户端（异步版本）

提供异步图片上传功能，支持速率限制和重试机制
"""

import os
import asyncio
import logging
from typing import Optional, Dict, Any
from pathlib import Path

import httpx

from .rate_limiter import RateLimiter
from .telegram_exceptions import (
    TelegramAPIError,
    TelegramRateLimitError,
    TelegramUploadError
)


logger = logging.getLogger(__name__)


class TelegramClient:
    """Telegram Bot API 异步客户端"""

    def __init__(
        self,
        bot_token: str,
        chat_id: str,
        timeout: int = 30,
        max_retries: int = 3,
        rate_limit: float = 30.0,
        http_proxy: Optional[str] = None,
        https_proxy: Optional[str] = None
    ):
        """
        初始化客户端

        参数：
            bot_token: Telegram Bot Token
            chat_id: 目标 Chat ID（用于上传图片）
            timeout: 请求超时时间（秒）
            max_retries: 最大重试次数
            rate_limit: 速率限制（requests/second），默认 30 req/s
            http_proxy: HTTP 代理地址（可选，格式：http://host:port 或 http://user:pass@host:port）
            https_proxy: HTTPS 代理地址（可选，格式：http://host:port 或 http://user:pass@host:port）
            
        抛出：
            TelegramAPIError: 配置参数无效
        """
        if not bot_token:
            raise TelegramAPIError("Bot Token 不能为空")
        if not chat_id:
            raise TelegramAPIError("Chat ID 不能为空")

        self.bot_token = bot_token
        self.chat_id = chat_id
        self.timeout = timeout
        self.max_retries = max_retries
        self.base_url = f"https://api.telegram.org/bot{bot_token}"

        # 初始化速率限制器（30 req/s）
        self.rate_limiter = RateLimiter(rate=rate_limit)
        logger.info(f"Telegram 客户端初始化，速率限制: {rate_limit} req/s")

        # 配置代理
        self.proxies = {}
        if http_proxy:
            self.proxies['http://'] = http_proxy
        if https_proxy:
            self.proxies['https://'] = https_proxy

    async def upload_photo(
        self,
        file_path: str,
        caption: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        上传本地图片文件

        参数：
            file_path: 图片文件路径
            caption: 图片说明文字（可选）

        返回：
            上传结果字典，包含 file_id 和文件 URL
            
        抛出：
            TelegramUploadError: 文件验证失败（文件不存在、过大等）
            TelegramRateLimitError: 超过速率限制
            TelegramAPIError: API 调用失败
        """
        try:
            # 检查文件是否存在
            if not os.path.exists(file_path):
                raise TelegramUploadError(
                    f"文件不存在: {file_path}",
                    file_path=file_path
                )

            # 检查文件大小（Telegram 限制：10MB for photos）
            file_size = os.path.getsize(file_path)
            max_size = 10 * 1024 * 1024  # 10MB
            if file_size > max_size:
                raise TelegramUploadError(
                    f"文件过大（最大 10MB）",
                    file_path=file_path,
                    file_size=file_size
                )

            # 获取速率限制令牌（等待直到可以发送请求）
            await self.rate_limiter.acquire()

            # 上传文件
            return await self._upload_with_retry(file_path, caption)

        except (TelegramUploadError, TelegramRateLimitError, TelegramAPIError):
            # 重新抛出自定义异常
            raise
        except FileNotFoundError:
            raise TelegramUploadError(
                f"文件不存在: {file_path}",
                file_path=file_path
            )
        except PermissionError:
            raise TelegramUploadError(
                f"没有权限读取文件: {file_path}",
                file_path=file_path
            )
        except Exception as e:
            logger.error(f"读取文件失败: {e}")
            raise TelegramAPIError(f"读取文件失败: {str(e)}")

    async def get_file_url(self, file_id: str) -> Optional[str]:
        """
        获取文件的下载 URL

        参数：
            file_id: Telegram 文件 ID

        返回：
            文件下载 URL，失败返回 None
            
        抛出：
            TelegramAPIError: API 调用失败
        """
        try:
            # 获取速率限制令牌
            await self.rate_limiter.acquire()

            url = f"{self.base_url}/getFile"
            params = {"file_id": file_id}

            client_kwargs = {
                'timeout': self.timeout,
                'follow_redirects': True
            }
            if self.proxies:
                client_kwargs['proxies'] = self.proxies

            async with httpx.AsyncClient(**client_kwargs) as client:
                response = await client.get(url, params=params)
                result = response.json()

                if result.get('ok'):
                    file_path = result['result']['file_path']
                    return f"https://api.telegram.org/file/bot{self.bot_token}/{file_path}"
                else:
                    error_msg = result.get('description', '未知错误')
                    logger.error(f"获取文件 URL 失败: {error_msg}")
                    raise TelegramAPIError(
                        f"获取文件 URL 失败: {error_msg}",
                        error_code=response.status_code,
                        description=error_msg
                    )

        except TelegramAPIError:
            raise
        except Exception as e:
            logger.error(f"获取文件 URL 异常: {e}")
            raise TelegramAPIError(f"获取文件 URL 异常: {str(e)}")

    async def _upload_with_retry(
        self,
        file_path: str,
        caption: Optional[str]
    ) -> Dict[str, Any]:
        """
        执行上传（带重试机制）

        参数：
            file_path: 文件路径
            caption: 图片说明

        返回：
            上传结果字典
            
        抛出：
            TelegramUploadError: 上传失败
            TelegramRateLimitError: 超过速率限制
            TelegramAPIError: API 调用失败
        """
        last_error = None
        file_name = Path(file_path).name

        for attempt in range(self.max_retries):
            try:
                result = await self._upload(file_path, caption)

                if result.get('success'):
                    if attempt > 0:
                        logger.info(f"上传成功（重试 {attempt} 次）: {file_name}")
                    return result
                else:
                    # API 返回错误
                    error_msg = result.get('error', {}).get('message', '未知错误')
                    
                    # 某些错误不需要重试（如文件格式错误）
                    if self._is_retryable_error(error_msg):
                        last_error = TelegramAPIError(error_msg)
                    else:
                        # 不可重试的错误，直接抛出
                        raise TelegramUploadError(
                            error_msg,
                            file_path=file_path
                        )

            except (TelegramUploadError, TelegramRateLimitError):
                # 不可重试的错误，直接抛出
                raise
            except TelegramAPIError as e:
                last_error = e
                logger.warning(f"上传失败（尝试 {attempt + 1}/{self.max_retries}）: {e}")

                if attempt < self.max_retries - 1:
                    # 指数退避
                    wait_time = 2 ** attempt
                    logger.info(f"等待 {wait_time} 秒后重试...")
                    await asyncio.sleep(wait_time)
            except Exception as e:
                last_error = e
                logger.warning(f"上传失败（尝试 {attempt + 1}/{self.max_retries}）: {e}")

                if attempt < self.max_retries - 1:
                    # 指数退避
                    wait_time = 2 ** attempt
                    logger.info(f"等待 {wait_time} 秒后重试...")
                    await asyncio.sleep(wait_time)

        # 所有重试都失败
        logger.error(f"上传失败，已重试 {self.max_retries} 次: {last_error}")
        raise TelegramUploadError(
            f"上传失败（已重试 {self.max_retries} 次）: {str(last_error)}",
            file_path=file_path
        )

    async def _upload(
        self,
        file_path: str,
        caption: Optional[str]
    ) -> Dict[str, Any]:
        """
        执行上传

        参数：
            file_path: 文件路径
            caption: 图片说明

        返回：
            上传结果字典
            
        抛出：
            TelegramRateLimitError: 超过速率限制
            TelegramAPIError: API 调用失败
        """
        url = f"{self.base_url}/sendPhoto"

        # 构建请求数据
        data = {
            'chat_id': self.chat_id
        }

        if caption:
            data['caption'] = caption

        # 打开文件
        with open(file_path, 'rb') as f:
            files = {
                'photo': (Path(file_path).name, f, 'image/jpeg')
            }

            # 发送请求
            client_kwargs = {
                'timeout': self.timeout,
                'follow_redirects': True
            }
            if self.proxies:
                client_kwargs['proxies'] = self.proxies

            async with httpx.AsyncClient(**client_kwargs) as client:
                response = await client.post(
                    url,
                    data=data,
                    files=files
                )

                # 解析响应
                result = response.json()

                # 检查是否成功
                if result.get('ok'):
                    message = result['result']
                    photo = message['photo'][-1]  # 获取最大尺寸的图片
                    file_id = photo['file_id']

                    # 获取文件 URL
                    try:
                        file_url = await self.get_file_url(file_id)
                    except TelegramAPIError as e:
                        # 获取 URL 失败不影响上传成功
                        logger.warning(f"获取文件 URL 失败: {e}")
                        file_url = None

                    return {
                        'success': True,
                        'status': response.status_code,
                        'data': {
                            'file_id': file_id,
                            'url': file_url,
                            'width': photo.get('width'),
                            'height': photo.get('height'),
                            'file_size': photo.get('file_size')
                        }
                    }
                else:
                    # API 返回错误
                    error_msg = result.get('description', '未知错误')
                    error_code = response.status_code
                    
                    # 检查是否是速率限制错误
                    if error_code == 429 or 'too many requests' in error_msg.lower():
                        retry_after = result.get('parameters', {}).get('retry_after')
                        raise TelegramRateLimitError(
                            error_msg,
                            retry_after=retry_after
                        )
                    
                    # 其他 API 错误
                    raise TelegramAPIError(
                        error_msg,
                        error_code=error_code,
                        description=error_msg
                    )

    @staticmethod
    def _is_retryable_error(error_msg: str) -> bool:
        """
        判断错误是否可重试

        参数：
            error_msg: 错误信息

        返回：
            是否可重试
        """
        # 网络相关错误可重试
        retryable_keywords = [
            'timeout',
            'connection',
            'network',
            'too many requests',
            'rate limit'
        ]

        error_lower = error_msg.lower()
        return any(keyword in error_lower for keyword in retryable_keywords)

    @staticmethod
    def _error_response(
        error_type: str,
        message: str,
        code: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        创建错误响应

        参数：
            error_type: 错误类型
            message: 错误信息
            code: HTTP 状态码（可选）

        返回：
            错误响应字典
        """
        error = {
            'type': error_type,
            'message': message
        }

        if code is not None:
            error['code'] = code

        return {
            'success': False,
            'error': error
        }


# 创建全局客户端实例（从环境变量获取配置）
def get_telegram_client() -> TelegramClient:
    """
    获取 Telegram 客户端实例

    返回：
        TelegramClient 实例
        
    抛出：
        TelegramAPIError: 配置不完整
    """
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN")
    chat_id = os.getenv("TELEGRAM_CHAT_ID")

    if not bot_token:
        raise TelegramAPIError("未配置 TELEGRAM_BOT_TOKEN 环境变量")
    if not chat_id:
        raise TelegramAPIError("未配置 TELEGRAM_CHAT_ID 环境变量")

    # 获取代理配置
    http_proxy = os.getenv("HTTP_PROXY")
    https_proxy = os.getenv("HTTPS_PROXY")

    # 获取速率限制配置（默认 30 req/s）
    rate_limit = float(os.getenv("TELEGRAM_RATE_LIMIT", "30.0"))

    return TelegramClient(
        bot_token=bot_token,
        chat_id=chat_id,
        rate_limit=rate_limit,
        http_proxy=http_proxy,
        https_proxy=https_proxy
    )

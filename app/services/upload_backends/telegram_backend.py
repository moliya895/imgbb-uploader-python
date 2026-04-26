"""
Telegram 上传后端

封装 Telegram Bot API 客户端，实现 BaseUploadBackend 接口
"""

import os
import logging
from typing import Dict, Any, Optional
from pathlib import Path

from .base_backend import BaseUploadBackend
from app.utils.telegram_client import TelegramClient, get_telegram_client
from app.utils.telegram_exceptions import (
    TelegramAPIError,
    TelegramRateLimitError,
    TelegramUploadError
)


logger = logging.getLogger(__name__)


class TelegramBackend(BaseUploadBackend):
    """Telegram 上传后端实现"""

    # 支持的图片格式
    ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'}

    # 最大文件大小（10MB，Telegram 限制）
    MAX_FILE_SIZE = 10 * 1024 * 1024

    def __init__(self, client: Optional[TelegramClient] = None):
        """
        初始化 Telegram 后端

        参数：
            client: Telegram 客户端实例（可选，默认从环境变量创建）
        """
        self.client = client or self._create_client()

    def _create_client(self) -> Optional[TelegramClient]:
        """
        创建 Telegram 客户端

        返回：
            TelegramClient 实例，如果配置不完整则返回 None
        """
        try:
            return get_telegram_client()
        except TelegramAPIError as e:
            logger.warning(f"Telegram 客户端创建失败: {e}")
            return None

    async def upload_file(
        self,
        file_path: str,
        name: Optional[str] = None,
        caption: Optional[str] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        上传文件到 Telegram

        参数：
            file_path: 文件路径
            name: 自定义文件名（可选，用作 caption）
            caption: 图片说明文字（可选）
            **kwargs: 其他参数（忽略）

        返回：
            上传结果字典
        """
        # 检查客户端是否已配置
        if not self.is_configured():
            return {
                'success': False,
                'error': {
                    'type': 'configuration',
                    'message': 'Telegram 未配置，请设置 TELEGRAM_BOT_TOKEN 和 TELEGRAM_CHAT_ID 环境变量'
                }
            }

        # 验证文件
        is_valid, error = self.validate_file(file_path)
        if not is_valid:
            return {
                'success': False,
                'error': {'type': 'validation', 'message': error}
            }

        # 使用 name 作为 caption（如果没有提供 caption）
        if caption is None and name:
            caption = name

        # 使用客户端上传
        try:
            result = await self.client.upload_photo(
                file_path,
                caption=caption
            )

            # 转换为统一格式
            if result.get('success'):
                data = result['data']
                return {
                    'success': True,
                    'data': {
                        'url': data.get('url'),  # Telegram 文件 URL
                        'file_id': data['file_id'],  # Telegram file_id
                        'size': data.get('file_size'),
                        'width': data.get('width'),
                        'height': data.get('height'),
                        'chat_id': self.client.chat_id  # 保存 chat_id
                    }
                }
            else:
                return result

        except TelegramRateLimitError as e:
            logger.warning(f"Telegram 速率限制: {e}")
            return {
                'success': False,
                'error': {
                    'type': 'rate_limit',
                    'message': f'超过速率限制: {str(e)}',
                    'retry_after': e.retry_after
                }
            }
        except TelegramUploadError as e:
            logger.error(f"Telegram 上传失败: {e}")
            return {
                'success': False,
                'error': {
                    'type': 'upload',
                    'message': str(e)
                }
            }
        except TelegramAPIError as e:
            logger.error(f"Telegram API 错误: {e}")
            return {
                'success': False,
                'error': {
                    'type': 'api',
                    'message': str(e)
                }
            }
        except Exception as e:
            logger.error(f"Telegram 上传异常: {e}")
            return {
                'success': False,
                'error': {
                    'type': 'internal',
                    'message': f'上传失败: {str(e)}'
                }
            }

    def get_backend_name(self) -> str:
        """
        获取后端名称

        返回：
            "telegram"
        """
        return "telegram"

    def is_configured(self) -> bool:
        """
        检查 Telegram 是否已配置

        返回：
            是否已配置
        """
        return (
            self.client is not None and
            bool(os.getenv("TELEGRAM_BOT_TOKEN")) and
            bool(os.getenv("TELEGRAM_CHAT_ID"))
        )

    def validate_file(self, file_path: str) -> tuple[bool, Optional[str]]:
        """
        验证文件类型和大小

        参数：
            file_path: 文件路径

        返回：
            (是否有效, 错误信息)
        """
        # 调用基类验证
        is_valid, error = super().validate_file(file_path)
        if not is_valid:
            return is_valid, error

        path = Path(file_path)

        # 检查文件扩展名
        if path.suffix.lower() not in self.ALLOWED_EXTENSIONS:
            return False, f"不支持的文件格式，仅支持: {', '.join(self.ALLOWED_EXTENSIONS)}"

        # 检查文件大小（Telegram 限制 10MB）
        file_size = path.stat().st_size
        if file_size > self.MAX_FILE_SIZE:
            return False, f"文件大小超过限制（最大 10MB）"

        return True, None

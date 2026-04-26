"""
Telegram Bot API 自定义异常类

定义 Telegram 相关的异常，便于错误处理和分类
"""

from typing import Optional


class TelegramAPIError(Exception):
    """
    Telegram API 基础异常类
    
    用于所有 Telegram API 相关的错误
    """

    def __init__(
        self,
        message: str,
        error_code: Optional[int] = None,
        description: Optional[str] = None
    ):
        """
        初始化异常
        
        参数：
            message: 错误信息
            error_code: HTTP 状态码（可选）
            description: 详细错误描述（可选）
        """
        super().__init__(message)
        self.message = message
        self.error_code = error_code
        self.description = description

    def __str__(self) -> str:
        """字符串表示"""
        if self.error_code:
            return f"[{self.error_code}] {self.message}"
        return self.message

    def __repr__(self) -> str:
        """详细表示"""
        return (
            f"TelegramAPIError(message={self.message!r}, "
            f"error_code={self.error_code}, "
            f"description={self.description!r})"
        )


class TelegramRateLimitError(TelegramAPIError):
    """
    Telegram API 速率限制异常
    
    当超过 Telegram API 速率限制时抛出（HTTP 429）
    """

    def __init__(
        self,
        message: str = "超过 Telegram API 速率限制",
        retry_after: Optional[int] = None
    ):
        """
        初始化异常
        
        参数：
            message: 错误信息
            retry_after: 建议重试等待时间（秒）
        """
        super().__init__(message, error_code=429)
        self.retry_after = retry_after

    def __str__(self) -> str:
        """字符串表示"""
        if self.retry_after:
            return f"{self.message}，建议 {self.retry_after} 秒后重试"
        return self.message

    def __repr__(self) -> str:
        """详细表示"""
        return (
            f"TelegramRateLimitError(message={self.message!r}, "
            f"retry_after={self.retry_after})"
        )


class TelegramUploadError(TelegramAPIError):
    """
    Telegram 上传异常
    
    当图片上传失败时抛出（文件验证失败、上传失败等）
    """

    def __init__(
        self,
        message: str,
        file_path: Optional[str] = None,
        file_size: Optional[int] = None,
        error_code: Optional[int] = None
    ):
        """
        初始化异常
        
        参数：
            message: 错误信息
            file_path: 文件路径（可选）
            file_size: 文件大小（字节，可选）
            error_code: HTTP 状态码（可选）
        """
        super().__init__(message, error_code=error_code)
        self.file_path = file_path
        self.file_size = file_size

    def __str__(self) -> str:
        """字符串表示"""
        parts = [self.message]
        
        if self.file_path:
            parts.append(f"文件: {self.file_path}")
        
        if self.file_size:
            # 格式化文件大小
            size_mb = self.file_size / (1024 * 1024)
            parts.append(f"大小: {size_mb:.2f} MB")
        
        return " | ".join(parts)

    def __repr__(self) -> str:
        """详细表示"""
        return (
            f"TelegramUploadError(message={self.message!r}, "
            f"file_path={self.file_path!r}, "
            f"file_size={self.file_size}, "
            f"error_code={self.error_code})"
        )

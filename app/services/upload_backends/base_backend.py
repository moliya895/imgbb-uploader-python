"""
上传后端基类

定义所有上传后端必须实现的接口
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional


class BaseUploadBackend(ABC):
    """上传后端抽象基类"""

    @abstractmethod
    async def upload_file(
        self,
        file_path: str,
        name: Optional[str] = None,
        **kwargs
    ) -> Dict[str, Any]:
        """
        上传文件

        参数：
            file_path: 文件路径
            name: 自定义文件名（可选）
            **kwargs: 其他后端特定参数

        返回：
            上传结果字典，格式：
            {
                'success': bool,
                'data': {
                    'url': str,           # 图片访问 URL
                    'file_id': str,       # 后端文件 ID（可选）
                    'size': int,          # 文件大小（可选）
                    'width': int,         # 图片宽度（可选）
                    'height': int,        # 图片高度（可选）
                    ...                   # 其他后端特定字段
                },
                'error': {               # 失败时存在
                    'type': str,
                    'message': str,
                    'code': int          # 可选
                }
            }
        """
        pass

    @abstractmethod
    def get_backend_name(self) -> str:
        """
        获取后端名称

        返回：
            后端名称（如 "imgbb", "telegram"）
        """
        pass

    @abstractmethod
    def is_configured(self) -> bool:
        """
        检查后端是否已正确配置

        返回：
            是否已配置
        """
        pass

    def validate_file(self, file_path: str) -> tuple[bool, Optional[str]]:
        """
        验证文件（可被子类覆盖以实现自定义验证）

        参数：
            file_path: 文件路径

        返回：
            (是否有效, 错误信息)
        """
        from pathlib import Path

        path = Path(file_path)

        # 检查文件是否存在
        if not path.exists():
            return False, "文件不存在"

        # 检查是否是文件
        if not path.is_file():
            return False, "路径不是文件"

        return True, None

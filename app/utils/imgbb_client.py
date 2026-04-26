"""
ImgBB API 客户端（异步版本）

提供异步图片上传功能，支持重试机制
"""

import os
import base64
import asyncio
import logging
from typing import Optional, Dict, Any
from pathlib import Path

import httpx


logger = logging.getLogger(__name__)


class ImgBBClient:
    """ImgBB API 异步客户端"""

    def __init__(
        self, 
        api_key: str, 
        timeout: int = 30, 
        max_retries: int = 3,
        http_proxy: Optional[str] = None,
        https_proxy: Optional[str] = None
    ):
        """
        初始化客户端

        参数：
            api_key: ImgBB API 密钥
            timeout: 请求超时时间（秒）
            max_retries: 最大重试次数
            http_proxy: HTTP 代理地址（可选，格式：http://host:port 或 http://user:pass@host:port）
            https_proxy: HTTPS 代理地址（可选，格式：http://host:port 或 http://user:pass@host:port）
        """
        if not api_key:
            raise ValueError("API Key 不能为空")

        self.api_key = api_key
        self.timeout = timeout
        self.max_retries = max_retries
        self.base_url = "https://api.imgbb.com/1/upload"
        
        # 配置代理
        self.proxies = {}
        if http_proxy:
            self.proxies['http://'] = http_proxy
        if https_proxy:
            self.proxies['https://'] = https_proxy

    async def upload_file(
        self,
        file_path: str,
        name: Optional[str] = None,
        expiration: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        上传本地文件

        参数：
            file_path: 文件路径
            name: 自定义文件名（可选）
            expiration: 过期时间（秒，可选）

        返回：
            上传结果字典
        """
        try:
            # 读取文件并转换为 base64
            with open(file_path, 'rb') as f:
                image_data = base64.b64encode(f.read()).decode('utf-8')

            # 如果没有指定名称，使用文件名
            if name is None:
                name = Path(file_path).stem

            # 上传
            return await self._upload_with_retry(image_data, name, expiration)

        except FileNotFoundError:
            return self._error_response("validation", f"文件不存在: {file_path}")
        except PermissionError:
            return self._error_response("validation", f"没有权限读取文件: {file_path}")
        except Exception as e:
            logger.error(f"读取文件失败: {e}")
            return self._error_response("network", f"读取文件失败: {str(e)}")

    async def upload_base64(
        self,
        base64_data: str,
        name: Optional[str] = None,
        expiration: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        上传 base64 编码的图片

        参数：
            base64_data: base64 字符串
            name: 自定义文件名（可选）
            expiration: 过期时间（秒，可选）

        返回：
            上传结果字典
        """
        return await self._upload_with_retry(base64_data, name or "image", expiration)

    async def _upload_with_retry(
        self,
        image_data: str,
        name: str,
        expiration: Optional[int]
    ) -> Dict[str, Any]:
        """
        执行上传（带重试机制）

        参数：
            image_data: base64 图片数据
            name: 文件名
            expiration: 过期时间（秒）

        返回：
            上传结果字典
        """
        last_error = None

        for attempt in range(self.max_retries):
            try:
                result = await self._upload(image_data, name, expiration)

                if result.get('success'):
                    if attempt > 0:
                        logger.info(f"上传成功（重试 {attempt} 次）: {name}")
                    return result
                else:
                    # API 返回错误，不重试
                    return result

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
        return self._error_response("network", f"上传失败: {str(last_error)}")

    async def _upload(
        self,
        image_data: str,
        name: str,
        expiration: Optional[int]
    ) -> Dict[str, Any]:
        """
        执行上传

        参数：
            image_data: base64 图片数据
            name: 文件名
            expiration: 过期时间（秒）

        返回：
            上传结果字典
        """
        # 构建请求参数
        params = {
            'key': self.api_key,
            'name': name
        }

        # 添加过期时间（如果指定）
        if expiration is not None:
            params['expiration'] = expiration

        # 构建请求数据
        data = {
            'image': image_data
        }

        # 自定义请求头，模拟正常浏览器行为
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Origin': 'https://imgbb.com',
            'Referer': 'https://imgbb.com/',
            'Connection': 'keep-alive',
            'Sec-Fetch-Dest': 'empty',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Site': 'same-site',
        }

        # 发送请求（使用代理和自定义请求头）
        client_kwargs = {
            'timeout': self.timeout,
            'headers': headers,
            'follow_redirects': True
        }
        if self.proxies:
            client_kwargs['proxies'] = self.proxies
            
        async with httpx.AsyncClient(**client_kwargs) as client:
            response = await client.post(
                self.base_url,
                params=params,
                data=data
            )

            # 解析响应
            result = response.json()

            # 检查是否成功
            if result.get('success'):
                return {
                    'success': True,
                    'status': response.status_code,
                    'data': result['data']
                }
            else:
                # API 返回错误
                error_msg = result.get('error', {}).get('message', '未知错误')
                return self._error_response(
                    "api",
                    error_msg,
                    response.status_code
                )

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


# 创建全局客户端实例（从环境变量获取 API Key 和代理配置）
def get_imgbb_client() -> ImgBBClient:
    """
    获取 ImgBB 客户端实例

    返回：
        ImgBBClient 实例
    """
    api_key = os.getenv("IMGBB_API_KEY")
    if not api_key:
        raise ValueError("未配置 IMGBB_API_KEY 环境变量")

    # 获取代理配置
    http_proxy = os.getenv("HTTP_PROXY")
    https_proxy = os.getenv("HTTPS_PROXY")

    return ImgBBClient(
        api_key=api_key,
        http_proxy=http_proxy,
        https_proxy=https_proxy
    )

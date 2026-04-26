"""
ImgBB 图片上传器

提供上传本地文件、base64 和 URL 的功能
"""

import os
import base64
import requests
from typing import Optional, Dict, Any
from validation import (
    validate_image_format,
    validate_file_size,
    validate_expiration,
    validate_base64,
    validate_url,
    validate_api_key
)


class ImgBBUploader:
    """ImgBB 图片上传器"""
    
    def __init__(self, api_key: str, timeout: int = 30):
        """
        初始化上传器
        
        参数：
            api_key: ImgBB API 密钥
            timeout: 请求超时时间（秒）
        """
        # 验证 API Key
        is_valid, error = validate_api_key(api_key)
        if not is_valid:
            raise ValueError(f"无效的 API Key: {error}")
        
        self.api_key = api_key
        self.timeout = timeout
        self.base_url = "https://api.imgbb.com/1/upload"
    
    def upload_file(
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
        # 验证文件格式
        is_valid, error = validate_image_format(file_path)
        if not is_valid:
            return self._error_response("validation", error)
        
        # 验证文件大小
        is_valid, error = validate_file_size(file_path)
        if not is_valid:
            return self._error_response("validation", error)
        
        # 验证过期时间
        is_valid, error = validate_expiration(expiration)
        if not is_valid:
            return self._error_response("validation", error)
        
        try:
            # 读取文件并转换为 base64
            with open(file_path, 'rb') as f:
                image_data = base64.b64encode(f.read()).decode('utf-8')
            
            # 如果没有指定名称，使用文件名
            if name is None:
                name = os.path.splitext(os.path.basename(file_path))[0]
            
            # 上传
            return self._upload(image_data, name, expiration)
        
        except FileNotFoundError:
            return self._error_response("validation", f"文件不存在: {file_path}")
        except PermissionError:
            return self._error_response("validation", f"没有权限读取文件: {file_path}")
        except Exception as e:
            return self._error_response("network", f"读取文件失败: {str(e)}")
    
    def upload_base64(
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
        # 验证 base64 数据
        is_valid, error = validate_base64(base64_data)
        if not is_valid:
            return self._error_response("validation", error)
        
        # 验证过期时间
        is_valid, error = validate_expiration(expiration)
        if not is_valid:
            return self._error_response("validation", error)
        
        # 上传
        return self._upload(base64_data, name or "image", expiration)
    
    def upload_url(
        self,
        image_url: str,
        name: Optional[str] = None,
        expiration: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        上传来自 URL 的图片
        
        参数：
            image_url: 图片 URL
            name: 自定义文件名（可选）
            expiration: 过期时间（秒，可选）
        
        返回：
            上传结果字典
        """
        # 验证 URL
        is_valid, error = validate_url(image_url)
        if not is_valid:
            return self._error_response("validation", error)
        
        # 验证过期时间
        is_valid, error = validate_expiration(expiration)
        if not is_valid:
            return self._error_response("validation", error)
        
        try:
            # 下载图片
            response = requests.get(image_url, timeout=self.timeout)
            response.raise_for_status()
            
            # 转换为 base64
            image_data = base64.b64encode(response.content).decode('utf-8')
            
            # 如果没有指定名称，从 URL 提取
            if name is None:
                name = os.path.splitext(os.path.basename(image_url.split('?')[0]))[0] or "image"
            
            # 上传
            return self._upload(image_data, name, expiration)
        
        except requests.Timeout:
            return self._error_response("network", "下载图片超时")
        except requests.ConnectionError:
            return self._error_response("network", "无法连接到图片 URL")
        except requests.HTTPError as e:
            return self._error_response("network", f"下载图片失败: HTTP {e.response.status_code}")
        except Exception as e:
            return self._error_response("network", f"下载图片失败: {str(e)}")
    
    def _upload(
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
        try:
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
            
            # 发送请求
            response = requests.post(
                self.base_url,
                params=params,
                data=data,
                timeout=self.timeout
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
        
        except requests.Timeout:
            return self._error_response("network", "请求超时")
        except requests.ConnectionError:
            return self._error_response("network", "无法连接到 ImgBB API")
        except requests.HTTPError as e:
            return self._error_response(
                "api",
                f"HTTP 错误: {e.response.status_code}",
                e.response.status_code
            )
        except Exception as e:
            return self._error_response("network", f"上传失败: {str(e)}")
    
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

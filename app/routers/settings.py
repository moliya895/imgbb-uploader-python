"""
设置管理路由
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
from dotenv import load_dotenv, set_key, find_dotenv

router = APIRouter(prefix="/api/settings", tags=["settings"])


class ImgBBKeyRequest(BaseModel):
    """ImgBB API Key 请求模型"""
    api_key: str


class ProxyConfigRequest(BaseModel):
    """代理配置请求模型"""
    http_proxy: str = ""
    https_proxy: str = ""


@router.get("/imgbb-key")
async def get_imgbb_key():
    """
    获取当前的 ImgBB API Key（脱敏显示）
    """
    try:
        api_key = os.getenv("IMGBB_API_KEY", "")
        
        if not api_key:
            return {
                "success": True,
                "data": {
                    "api_key": None,
                    "is_set": False
                }
            }
        
        return {
            "success": True,
            "data": {
                "api_key": api_key,
                "is_set": True
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/imgbb-key")
async def update_imgbb_key(request: ImgBBKeyRequest):
    """
    更新 ImgBB API Key
    """
    try:
        api_key = request.api_key.strip()
        
        if not api_key:
            raise HTTPException(status_code=400, detail="API Key 不能为空")
        
        # 查找 .env 文件
        env_file = find_dotenv()
        if not env_file:
            # 如果不存在，创建 .env 文件
            env_file = ".env"
        
        # 更新 .env 文件
        set_key(env_file, "IMGBB_API_KEY", api_key)
        
        # 重新加载环境变量
        load_dotenv(override=True)
        
        # 更新当前进程的环境变量
        os.environ["IMGBB_API_KEY"] = api_key
        
        return {
            "success": True,
            "message": "API Key 更新成功",
            "data": {
                "api_key": api_key
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新失败: {str(e)}")


@router.delete("/imgbb-key")
async def delete_imgbb_key():
    """
    删除 ImgBB API Key
    """
    try:
        # 查找 .env 文件
        env_file = find_dotenv()
        if env_file:
            # 设置为空字符串
            set_key(env_file, "IMGBB_API_KEY", "")
        
        # 更新当前进程的环境变量
        os.environ["IMGBB_API_KEY"] = ""
        
        return {
            "success": True,
            "message": "API Key 已删除"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")


@router.get("/proxy")
async def get_proxy_config():
    """
    获取当前的代理配置
    """
    try:
        http_proxy = os.getenv("HTTP_PROXY", "")
        https_proxy = os.getenv("HTTPS_PROXY", "")
        
        return {
            "success": True,
            "data": {
                "http_proxy": http_proxy,
                "https_proxy": https_proxy,
                "is_set": bool(http_proxy or https_proxy)
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/proxy")
async def update_proxy_config(request: ProxyConfigRequest):
    """
    更新代理配置
    """
    try:
        # 查找 .env 文件
        env_file = find_dotenv()
        if not env_file:
            # 如果不存在，创建 .env 文件
            env_file = ".env"
        
        # 更新 .env 文件
        if request.http_proxy:
            set_key(env_file, "HTTP_PROXY", request.http_proxy.strip())
        else:
            set_key(env_file, "HTTP_PROXY", "")
            
        if request.https_proxy:
            set_key(env_file, "HTTPS_PROXY", request.https_proxy.strip())
        else:
            set_key(env_file, "HTTPS_PROXY", "")
        
        # 重新加载环境变量
        load_dotenv(override=True)
        
        # 更新当前进程的环境变量
        os.environ["HTTP_PROXY"] = request.http_proxy.strip() if request.http_proxy else ""
        os.environ["HTTPS_PROXY"] = request.https_proxy.strip() if request.https_proxy else ""
        
        return {
            "success": True,
            "message": "代理配置更新成功",
            "data": {
                "http_proxy": request.http_proxy,
                "https_proxy": request.https_proxy
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新失败: {str(e)}")


@router.delete("/proxy")
async def delete_proxy_config():
    """
    删除代理配置
    """
    try:
        # 查找 .env 文件
        env_file = find_dotenv()
        if env_file:
            # 设置为空字符串
            set_key(env_file, "HTTP_PROXY", "")
            set_key(env_file, "HTTPS_PROXY", "")
        
        # 更新当前进程的环境变量
        os.environ["HTTP_PROXY"] = ""
        os.environ["HTTPS_PROXY"] = ""
        
        return {
            "success": True,
            "message": "代理配置已删除"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")

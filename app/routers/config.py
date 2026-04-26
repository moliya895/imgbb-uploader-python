"""
Telegram 配置管理路由
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
import os
from dotenv import load_dotenv, set_key, find_dotenv

from app.utils.telegram_client import TelegramClient
from app.utils.telegram_exceptions import TelegramAPIError


router = APIRouter(prefix="/api/config", tags=["config"])


class TelegramConfigRequest(BaseModel):
    """Telegram 配置请求模型"""
    bot_token: str = Field(..., description="Telegram Bot Token")
    chat_id: str = Field(..., description="Telegram Chat ID")


@router.get("/telegram")
async def get_telegram_config():
    """
    获取 Telegram 配置状态（不返回敏感信息）
    
    返回配置是否已设置，但不返回实际的 Bot Token
    """
    try:
        bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "")
        chat_id = os.getenv("TELEGRAM_CHAT_ID", "")
        
        # 检查配置是否完整
        is_configured = bool(bot_token and chat_id)
        
        # 脱敏显示（只显示前后几位）
        masked_token = None
        masked_chat_id = None
        
        if bot_token:
            if len(bot_token) > 10:
                masked_token = f"{bot_token[:4]}...{bot_token[-4:]}"
            else:
                masked_token = "****"
        
        if chat_id:
            if len(chat_id) > 6:
                masked_chat_id = f"{chat_id[:3]}...{chat_id[-3:]}"
            else:
                masked_chat_id = "****"
        
        return {
            "success": True,
            "data": {
                "is_configured": is_configured,
                "bot_token": masked_token,
                "chat_id": masked_chat_id
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@router.post("/telegram")
async def save_telegram_config(request: TelegramConfigRequest):
    """
    保存 Telegram 配置到 .env 文件
    
    参数：
        bot_token: Telegram Bot Token
        chat_id: Telegram Chat ID
    """
    try:
        bot_token = request.bot_token.strip()
        chat_id = request.chat_id.strip()
        
        # 验证参数
        if not bot_token:
            raise HTTPException(status_code=400, detail="Bot Token 不能为空")
        if not chat_id:
            raise HTTPException(status_code=400, detail="Chat ID 不能为空")
        
        # 查找 .env 文件
        env_file = find_dotenv()
        if not env_file:
            # 如果不存在，创建 .env 文件
            env_file = ".env"
        
        # 更新 .env 文件
        set_key(env_file, "TELEGRAM_BOT_TOKEN", bot_token)
        set_key(env_file, "TELEGRAM_CHAT_ID", chat_id)
        
        # 重新加载环境变量
        load_dotenv(override=True)
        
        # 更新当前进程的环境变量
        os.environ["TELEGRAM_BOT_TOKEN"] = bot_token
        os.environ["TELEGRAM_CHAT_ID"] = chat_id
        
        # 脱敏显示
        masked_token = f"{bot_token[:4]}...{bot_token[-4:]}" if len(bot_token) > 10 else "****"
        masked_chat_id = f"{chat_id[:3]}...{chat_id[-3:]}" if len(chat_id) > 6 else "****"
        
        return {
            "success": True,
            "message": "Telegram 配置保存成功",
            "data": {
                "bot_token": masked_token,
                "chat_id": masked_chat_id
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"保存配置失败: {str(e)}") from e


@router.delete("/telegram")
async def delete_telegram_config():
    """
    清除 Telegram 配置
    """
    try:
        # 查找 .env 文件
        env_file = find_dotenv()
        if env_file:
            # 设置为空字符串
            set_key(env_file, "TELEGRAM_BOT_TOKEN", "")
            set_key(env_file, "TELEGRAM_CHAT_ID", "")
        
        # 更新当前进程的环境变量
        os.environ["TELEGRAM_BOT_TOKEN"] = ""
        os.environ["TELEGRAM_CHAT_ID"] = ""
        
        return {
            "success": True,
            "message": "Telegram 配置已清除"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"清除配置失败: {str(e)}") from e


@router.post("/telegram/test")
async def test_telegram_connection():
    """
    测试 Telegram 连接
    
    尝试使用当前配置连接到 Telegram Bot API，验证配置是否正确
    """
    try:
        bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "")
        chat_id = os.getenv("TELEGRAM_CHAT_ID", "")
        
        # 检查配置是否完整
        if not bot_token:
            raise HTTPException(
                status_code=400,
                detail="未配置 Bot Token，请先保存配置"
            )
        if not chat_id:
            raise HTTPException(
                status_code=400,
                detail="未配置 Chat ID，请先保存配置"
            )
        
        # 获取代理配置
        http_proxy = os.getenv("HTTP_PROXY")
        https_proxy = os.getenv("HTTPS_PROXY")
        
        # 创建客户端（仅用于验证参数）
        try:
            TelegramClient(
                bot_token=bot_token,
                chat_id=chat_id,
                timeout=10,  # 测试连接使用较短的超时时间
                http_proxy=http_proxy,
                https_proxy=https_proxy
            )
        except TelegramAPIError as e:
            raise HTTPException(
                status_code=400,
                detail=f"配置参数无效: {str(e)}"
            ) from e
        
        # 测试连接：调用 getMe API 获取 Bot 信息
        try:
            import httpx
            
            url = f"https://api.telegram.org/bot{bot_token}/getMe"
            
            client_kwargs = {
                'timeout': 10,
                'follow_redirects': True
            }
            if http_proxy or https_proxy:
                proxies = {}
                if http_proxy:
                    proxies['http://'] = http_proxy
                if https_proxy:
                    proxies['https://'] = https_proxy
                client_kwargs['proxies'] = proxies
            
            async with httpx.AsyncClient(**client_kwargs) as http_client:
                response = await http_client.get(url)
                result = response.json()
                
                if result.get('ok'):
                    bot_info = result['result']
                    return {
                        "success": True,
                        "message": "连接测试成功",
                        "data": {
                            "bot_username": bot_info.get('username'),
                            "bot_name": bot_info.get('first_name'),
                            "can_read_all_group_messages": bot_info.get('can_read_all_group_messages'),
                            "supports_inline_queries": bot_info.get('supports_inline_queries')
                        }
                    }
                else:
                    error_msg = result.get('description', '未知错误')
                    raise HTTPException(
                        status_code=400,
                        detail=f"Bot Token 无效: {error_msg}"
                    )
        
        except httpx.TimeoutException as e:
            raise HTTPException(
                status_code=408,
                detail="连接超时，请检查网络连接或代理设置"
            ) from e
        except httpx.ProxyError as e:
            raise HTTPException(
                status_code=502,
                detail=f"代理连接失败: {str(e)}"
            ) from e
        except httpx.HTTPError as e:
            raise HTTPException(
                status_code=500,
                detail=f"网络请求失败: {str(e)}"
            ) from e
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"测试连接失败: {str(e)}"
            ) from e
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"测试失败: {str(e)}") from e

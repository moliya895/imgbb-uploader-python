"""
检查 API Key 配置

对比 .env 文件和服务器实际使用的 API Key
"""

import os
import requests
from dotenv import load_dotenv

# 加载 .env 文件
load_dotenv()

def check_local_env():
    """检查本地 .env 文件"""
    print("=" * 60)
    print("1. 检查本地 .env 文件")
    print("=" * 60)
    
    api_key = os.getenv("IMGBB_API_KEY", "")
    
    if not api_key:
        print("❌ .env 文件中未配置 IMGBB_API_KEY")
        return None
    
    print(f"✅ .env 文件中的 API Key:")
    print(f"   完整: {api_key}")
    print(f"   脱敏: {api_key[:10]}...{api_key[-4:]}")
    print(f"   长度: {len(api_key)} 字符")
    print()
    
    return api_key

def check_server_config():
    """检查服务器配置"""
    print("=" * 60)
    print("2. 检查服务器配置")
    print("=" * 60)
    
    try:
        response = requests.get("http://localhost:8000/api/config/check", timeout=5)
        
        if response.status_code == 200:
            result = response.json()
            data = result.get('data', {})
            
            print(f"✅ 服务器配置:")
            print(f"   脱敏: {data.get('imgbb_api_key')}")
            print(f"   长度: {data.get('imgbb_api_key_length')} 字符")
            print(f"   运行时间: {data.get('uptime')} 秒")
            print()
            
            return data.get('imgbb_api_key_length')
        else:
            print(f"❌ 服务器返回错误: {response.status_code}")
            return None
            
    except requests.exceptions.ConnectionError:
        print("❌ 无法连接到服务器")
        print("   请确认服务器运行在 http://localhost:8000")
        return None
    except Exception as e:
        print(f"❌ 检查失败: {e}")
        return None

def compare_configs(local_key, server_key_length):
    """对比配置"""
    print("=" * 60)
    print("3. 对比结果")
    print("=" * 60)
    
    if local_key is None:
        print("❌ 本地 .env 文件未配置 API Key")
        return False
    
    if server_key_length is None:
        print("❌ 无法获取服务器配置")
        return False
    
    local_length = len(local_key)
    
    if local_length == server_key_length:
        print(f"✅ 配置一致！")
        print(f"   本地长度: {local_length} 字符")
        print(f"   服务器长度: {server_key_length} 字符")
        print()
        print("✅ 服务器已加载最新的 API Key")
        return True
    else:
        print(f"❌ 配置不一致！")
        print(f"   本地长度: {local_length} 字符")
        print(f"   服务器长度: {server_key_length} 字符")
        print()
        print("⚠️  服务器使用的是旧的 API Key")
        print()
        print("解决方法:")
        print("1. 重启服务器以加载新的配置")
        print("2. 如果使用 uvicorn: Ctrl+C 停止，然后重新运行")
        print("3. 如果使用 Docker: docker-compose restart")
        return False

def main():
    """主函数"""
    print("\n🔍 API Key 配置检查工具")
    print()
    
    # 检查本地配置
    local_key = check_local_env()
    
    # 检查服务器配置
    server_key_length = check_server_config()
    
    # 对比配置
    is_match = compare_configs(local_key, server_key_length)
    
    print("=" * 60)
    
    if is_match:
        print("\n✅ 配置检查通过，可以正常使用")
    else:
        print("\n❌ 配置检查失败，请按提示操作")
    
    print()

if __name__ == "__main__":
    main()

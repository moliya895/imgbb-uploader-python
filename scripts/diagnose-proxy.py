"""
代理配置诊断工具

检查代理是否正确配置和工作
"""

import os
import sys
import asyncio
import httpx
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()


async def diagnose():
    """诊断代理配置"""
    
    print("=" * 60)
    print("ImgBB 代理配置诊断工具")
    print("=" * 60)
    print()
    
    # 1. 检查环境变量
    print("【步骤 1】检查环境变量")
    print("-" * 60)
    
    api_key = os.getenv("IMGBB_API_KEY")
    http_proxy = os.getenv("HTTP_PROXY")
    https_proxy = os.getenv("HTTPS_PROXY")
    
    print(f"IMGBB_API_KEY: {'✅ 已设置' if api_key else '❌ 未设置'}")
    if api_key:
        print(f"  值: {api_key[:8]}****{api_key[-4:]}")
    
    print(f"HTTP_PROXY: {'✅ 已设置' if http_proxy else '❌ 未设置'}")
    if http_proxy:
        print(f"  值: {http_proxy}")
    
    print(f"HTTPS_PROXY: {'✅ 已设置' if https_proxy else '❌ 未设置'}")
    if https_proxy:
        print(f"  值: {https_proxy}")
    
    print()
    
    if not http_proxy and not https_proxy:
        print("⚠️  警告：未配置代理！")
        print("   ImgBB 封禁了你的 IP，必须使用代理才能上传")
        print()
        print("解决方法：")
        print("  1. 运行 setup-proxy.bat 配置代理")
        print("  2. 或手动编辑 .env 文件添加代理配置")
        print()
        return False
    
    # 2. 测试代理连接
    print("【步骤 2】测试代理连接")
    print("-" * 60)
    
    try:
        # 不使用代理获取 IP
        print("测试 1: 不使用代理获取 IP...")
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get("https://api.ipify.org?format=json")
            real_ip = response.json()["ip"]
            print(f"  你的真实 IP: {real_ip}")
    except Exception as e:
        print(f"  ❌ 失败: {e}")
        real_ip = "未知"
    
    print()
    
    try:
        # 使用代理获取 IP
        print("测试 2: 使用代理获取 IP...")
        proxies = {}
        if http_proxy:
            proxies['http://'] = http_proxy
        if https_proxy:
            proxies['https://'] = https_proxy
        
        async with httpx.AsyncClient(proxies=proxies, timeout=10) as client:
            response = await client.get("https://api.ipify.org?format=json")
            proxy_ip = response.json()["ip"]
            print(f"  代理 IP: {proxy_ip}")
            
            if proxy_ip != real_ip:
                print(f"  ✅ 代理工作正常！IP 已更换")
            else:
                print(f"  ❌ 代理未生效！IP 未改变")
                print(f"     可能原因：")
                print(f"       1. 代理软件未运行")
                print(f"       2. 代理端口配置错误")
                print(f"       3. 代理不支持 HTTPS")
                return False
    except Exception as e:
        print(f"  ❌ 代理连接失败: {e}")
        print(f"     可能原因：")
        print(f"       1. 代理软件未运行")
        print(f"       2. 代理地址或端口错误")
        print(f"       3. 防火墙阻止连接")
        return False
    
    print()
    
    # 3. 测试 ImgBB API 连接
    print("【步骤 3】测试 ImgBB API 连接")
    print("-" * 60)
    
    if not api_key:
        print("❌ 未配置 API Key，跳过测试")
        return False
    
    try:
        print("测试 3: 使用代理访问 ImgBB API...")
        
        # 创建测试图片（1x1 像素 PNG）
        test_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        
        # 构建请求
        url = "https://api.imgbb.com/1/upload"
        params = {'key': api_key, 'name': 'proxy_test'}
        data = {'image': test_image}
        
        # 自定义请求头
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'en-US,en;q=0.9',
            'Origin': 'https://imgbb.com',
            'Referer': 'https://imgbb.com/',
        }
        
        proxies = {}
        if http_proxy:
            proxies['http://'] = http_proxy
        if https_proxy:
            proxies['https://'] = https_proxy
        
        async with httpx.AsyncClient(
            proxies=proxies,
            headers=headers,
            timeout=30,
            follow_redirects=True
        ) as client:
            response = await client.post(url, params=params, data=data)
            result = response.json()
            
            if result.get('success'):
                print(f"  ✅ 上传成功！")
                print(f"  图片 URL: {result['data']['url']}")
                print()
                print("=" * 60)
                print("🎉 恭喜！代理配置正确，可以正常上传")
                print("=" * 60)
                return True
            else:
                error_msg = result.get('error', {}).get('message', '未知错误')
                print(f"  ❌ 上传失败: {error_msg}")
                
                if 'forbidden' in error_msg.lower():
                    print()
                    print("⚠️  仍然被封禁！可能的原因：")
                    print("   1. 代理 IP 也被 ImgBB 封禁了")
                    print("   2. API Key 被封禁")
                    print("   3. 需要更换代理节点")
                    print()
                    print("解决方法：")
                    print("   1. 更换代理节点（选择不同国家）")
                    print("   2. 使用新的 API Key（在代理环境下注册）")
                    print("   3. 尝试使用付费住宅代理")
                
                return False
    except Exception as e:
        print(f"  ❌ 请求失败: {e}")
        return False
    
    print()


async def main():
    """主函数"""
    success = await diagnose()
    
    if not success:
        print()
        print("=" * 60)
        print("❌ 诊断失败")
        print("=" * 60)
        print()
        print("下一步操作：")
        print("  1. 确保代理软件（Clash/V2Ray）正在运行")
        print("  2. 检查代理端口配置是否正确")
        print("  3. 尝试更换代理节点")
        print("  4. 在代理环境下注册新的 ImgBB 账号")
        print()
        print("详细指南：")
        print("  - 查看 UNBAN_SOLUTION.md")
        print("  - 查看 PROXY_SETUP.md")
        print()
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())

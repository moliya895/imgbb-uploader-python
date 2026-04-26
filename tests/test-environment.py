#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
环境测试脚本
检查所有依赖是否正确安装
"""

import sys
import os

def test_python_version():
    """测试 Python 版本"""
    print("=" * 50)
    print("测试 Python 版本")
    print("=" * 50)
    version = sys.version_info
    print(f"Python 版本: {version.major}.{version.minor}.{version.micro}")
    
    if version.major >= 3 and version.minor >= 8:
        print("✅ Python 版本符合要求 (>= 3.8)")
        return True
    else:
        print("❌ Python 版本过低，需要 3.8 或更高版本")
        return False

def test_dependencies():
    """测试依赖包"""
    print("\n" + "=" * 50)
    print("测试依赖包")
    print("=" * 50)
    
    dependencies = [
        ("fastapi", "FastAPI"),
        ("uvicorn", "Uvicorn"),
        ("sqlalchemy", "SQLAlchemy"),
        ("pymysql", "PyMySQL"),
        ("pydantic", "Pydantic"),
        ("python_dotenv", "python-dotenv"),
    ]
    
    all_ok = True
    for module_name, display_name in dependencies:
        try:
            __import__(module_name)
            print(f"✅ {display_name} 已安装")
        except ImportError:
            print(f"❌ {display_name} 未安装")
            all_ok = False
    
    return all_ok

def test_env_file():
    """测试 .env 文件"""
    print("\n" + "=" * 50)
    print("测试环境配置")
    print("=" * 50)
    
    if not os.path.exists(".env"):
        print("❌ .env 文件不存在")
        return False
    
    print("✅ .env 文件存在")
    
    # 读取环境变量
    from dotenv import load_dotenv
    load_dotenv()
    
    api_key = os.getenv("IMGBB_API_KEY")
    db_type = os.getenv("DB_TYPE", "sqlite")
    
    if api_key:
        print(f"✅ IMGBB_API_KEY 已配置 ({api_key[:10]}...)")
    else:
        print("❌ IMGBB_API_KEY 未配置")
        return False
    
    print(f"✅ 数据库类型: {db_type}")
    
    if db_type == "mysql":
        db_host = os.getenv("DB_HOST")
        db_name = os.getenv("DB_NAME")
        db_user = os.getenv("DB_USER")
        print(f"   MySQL 配置: {db_user}@{db_host}/{db_name}")
    
    return True

def test_database_connection():
    """测试数据库连接"""
    print("\n" + "=" * 50)
    print("测试数据库连接")
    print("=" * 50)
    
    try:
        from app.database import get_db, engine
        from sqlalchemy import text
        
        # 测试连接
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            result.fetchone()
        
        print("✅ 数据库连接成功")
        return True
    except Exception as e:
        print(f"❌ 数据库连接失败: {e}")
        return False

def test_app_import():
    """测试应用导入"""
    print("\n" + "=" * 50)
    print("测试应用导入")
    print("=" * 50)
    
    try:
        from app.main import app
        print("✅ FastAPI 应用导入成功")
        return True
    except Exception as e:
        print(f"❌ FastAPI 应用导入失败: {e}")
        return False

def main():
    """主函数"""
    print("\n" + "=" * 50)
    print("ImgBB 相册管理系统 - 环境测试")
    print("=" * 50)
    print()
    
    results = []
    
    # 运行所有测试
    results.append(("Python 版本", test_python_version()))
    results.append(("依赖包", test_dependencies()))
    results.append(("环境配置", test_env_file()))
    results.append(("数据库连接", test_database_connection()))
    results.append(("应用导入", test_app_import()))
    
    # 总结
    print("\n" + "=" * 50)
    print("测试总结")
    print("=" * 50)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ 通过" if result else "❌ 失败"
        print(f"{name}: {status}")
    
    print()
    print(f"总计: {passed}/{total} 项测试通过")
    
    if passed == total:
        print("\n🎉 所有测试通过！环境配置正确，可以启动应用。")
        print("\n启动命令：")
        print("  Windows: start-local.bat 或 start-local.ps1")
        print("  Linux/Mac: python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload")
        return 0
    else:
        print("\n⚠️ 部分测试失败，请检查上述错误信息。")
        print("\n常见解决方案：")
        print("  1. 安装依赖: pip install -r requirements.txt")
        print("  2. 配置 .env 文件")
        print("  3. 检查 MySQL 服务是否运行")
        print("  4. 初始化数据库: python init_db.py")
        return 1

if __name__ == "__main__":
    sys.exit(main())

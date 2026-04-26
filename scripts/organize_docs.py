"""整理项目文档"""
import os
import shutil

# 定义文档分类
docs_structure = {
    'docs/guides': [
        'QUICK_START.md',
        'CLI_GUIDE.md',
        'SQLALCHEMY_GUIDE.md',
        'FASTAPI_README.md',
    ],
    'docs/features': [
        '功能集成说明.md',
        '功能更新日志.md',
        '图片查看器完整功能说明.md',
        '图片浏览快捷键说明.md',
    ],
    'docs/fixes': [
        '拖动优化说明.md',
        '拖动修复v2.md',
        '拖动和双击修复说明.md',
        '缩放保持位置修复.md',
        '以鼠标为中心缩放测试说明.md',
    ],
    'docs/policies': [
        'DELETE_POLICY.md',
        '删除功能更新说明.md',
        '删除相册使用说明.md',
    ],
    'docs/cleanup': [
        'CLEANUP_PLAN.md',
        'CLEANUP_SUMMARY.md',
    ],
    'docs/testing': [
        'INTEGRATION_TEST_REPORT.md',
    ],
}

def organize_docs():
    """整理文档到对应目录"""
    print("开始整理文档...")
    print("="*60)
    
    # 创建目录
    for directory in docs_structure.keys():
        os.makedirs(directory, exist_ok=True)
        print(f"✅ 创建目录: {directory}")
    
    print("\n移动文档...")
    print("="*60)
    
    # 移动文件
    moved_count = 0
    for directory, files in docs_structure.items():
        for filename in files:
            src = filename
            dst = os.path.join(directory, filename)
            
            if os.path.exists(src):
                shutil.move(src, dst)
                print(f"✅ 移动: {filename} -> {directory}/")
                moved_count += 1
            else:
                print(f"⚠️  文件不存在: {filename}")
    
    print("\n" + "="*60)
    print(f"文档整理完成！共移动 {moved_count} 个文件")
    
    # 生成文档索引
    generate_docs_index()

def generate_docs_index():
    """生成文档索引"""
    print("\n生成文档索引...")
    
    index_content = """# 文档索引

本目录包含 ImgBB Gallery 项目的所有文档。

## 📚 使用指南 (guides/)

- [QUICK_START.md](guides/QUICK_START.md) - 快速开始指南
- [CLI_GUIDE.md](guides/CLI_GUIDE.md) - 命令行工具使用指南
- [SQLALCHEMY_GUIDE.md](guides/SQLALCHEMY_GUIDE.md) - SQLAlchemy 数据库使用指南
- [FASTAPI_README.md](guides/FASTAPI_README.md) - FastAPI Web 应用说明

## ✨ 功能说明 (features/)

- [功能集成说明.md](features/功能集成说明.md) - 功能集成说明
- [功能更新日志.md](features/功能更新日志.md) - 功能更新日志
- [图片查看器完整功能说明.md](features/图片查看器完整功能说明.md) - 图片查看器功能说明
- [图片浏览快捷键说明.md](features/图片浏览快捷键说明.md) - 快捷键说明

## 🔧 修复说明 (fixes/)

- [拖动优化说明.md](fixes/拖动优化说明.md) - 拖动功能优化
- [拖动修复v2.md](fixes/拖动修复v2.md) - 拖动功能修复 v2
- [拖动和双击修复说明.md](fixes/拖动和双击修复说明.md) - 拖动和双击修复
- [缩放保持位置修复.md](fixes/缩放保持位置修复.md) - 缩放位置保持修复
- [以鼠标为中心缩放测试说明.md](fixes/以鼠标为中心缩放测试说明.md) - 鼠标中心缩放测试

## 📋 策略文档 (policies/)

- [DELETE_POLICY.md](policies/DELETE_POLICY.md) - 删除策略
- [删除功能更新说明.md](policies/删除功能更新说明.md) - 删除功能更新
- [删除相册使用说明.md](policies/删除相册使用说明.md) - 删除相册使用说明

## 🧹 清理文档 (cleanup/)

- [CLEANUP_PLAN.md](cleanup/CLEANUP_PLAN.md) - 清理计划
- [CLEANUP_SUMMARY.md](cleanup/CLEANUP_SUMMARY.md) - 清理总结

## 🧪 测试文档 (testing/)

- [INTEGRATION_TEST_REPORT.md](testing/INTEGRATION_TEST_REPORT.md) - 集成测试报告

## 🚀 部署文档

- [DEPLOYMENT.md](DEPLOYMENT.md) - 部署指南

---

**注意**: 主要的项目说明请查看根目录的 [README.md](../README.md)
"""
    
    with open('docs/INDEX.md', 'w', encoding='utf-8') as f:
        f.write(index_content)
    
    print("✅ 文档索引已生成: docs/INDEX.md")

if __name__ == "__main__":
    organize_docs()

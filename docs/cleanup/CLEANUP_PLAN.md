# 重复文件清理方案

## 1. 重复的 BAT 脚本（删除功能）

**保留：**
- `移除方括号重命名.bat` + `移除方括号重命名.py` - 最新版本，功能完整

**删除：**
- `删除带方括号的文件.bat` - 旧版本，功能被替代
- `删除带括号数字的文件.bat` - 旧版本，功能被替代
- `删除指定模式文件.bat` - 旧版本，功能被替代
- `移除方括号.bat` - 旧版本，功能被替代

## 2. 重复的 HTML 文件（测试/旧版本）

**保留：**
- `albums.html` - 最新生成的相册页面

**删除：**
- `albums_mysql.html` - 测试文件
- `albums_v2.html` - 旧版本
- `albums_original.html` - 旧版本
- `albums_standard.html` - 测试文件
- `albums_custom.html` - 测试文件
- `albums_virtual_scroll.html` - 测试文件
- `albums_enhanced.html` - 测试文件
- `albums_enhanced_compare.html` - 测试文件
- `albums_gallery_enhanced.html` - 测试文件
- `album_XIUREN秀人网 2026.02.04 NO.11318 沈如斯 [67P 807.70 MB]_enhanced.html` - 测试文件
- `test_enhanced.html` - 测试文件
- `test_gallery.html` - 测试文件

## 3. 重复的 Python 脚本

**保留：**
- `album_manager_sqlalchemy.py` - 当前使用的数据库管理器
- `html_generator.py` - 当前使用的 HTML 生成器
- `batch_uploader.py` - 主要上传脚本
- `cli.py` - 命令行接口

**删除：**
- `album_manager.py` - 旧版本（已迁移到 SQLAlchemy）
- `html_generator_enhanced.py` - 功能已合并到 `html_generator.py`
- `generate_enhanced_gallery.py` - 测试脚本
- `example_enhanced_gallery.py` - 示例脚本
- `migrate_to_sqlalchemy.py` - 一次性迁移脚本（已完成）
- `migrate_sqlite_to_mysql.py` - 一次性迁移脚本（已完成）
- `update_album_name.py` - 一次性修复脚本
- `rename_album.py` - 一次性修复脚本
- `replace_root_in_html.py` - 一次性修复脚本
- `query_db.py` - 测试脚本
- `query_mysql.py` - 测试脚本
- `test_*.py` - 所有测试脚本（共11个）
- `demo_export.py` - 示例脚本

## 4. 重复的文档

**保留：**
- `README.md` - 主要文档
- `QUICK_START.md` - 快速开始指南
- `CLI_GUIDE.md` - CLI 使用指南
- `SQLALCHEMY_GUIDE.md` - SQLAlchemy 使用指南

**删除：**
- `BUGFIX_SUMMARY.md` - 临时总结文档
- `DATABASE_INTEGRATION_GUIDE.md` - 已过时
- `DATABASE_TEST_SUMMARY.md` - 测试总结
- `EXPORT_GUIDE.md` - 功能已集成
- `GALLERY_INTEGRATION.md` - 已过时
- `HTML_GENERATOR_GUIDE.md` - 已过时
- `INTEGRATION_COMPLETE.md` - 临时文档
- `INTEGRATION_SUMMARY.md` - 临时文档
- `MYSQL_QUICK_START.md` - 已合并到 QUICK_START.md
- `MYSQL_SETUP_GUIDE.md` - 已合并到 README.md
- `SQLALCHEMY_MIGRATION.md` - 一次性迁移文档
- `TASK_6_COMPLETION_REPORT.md` - 任务报告
- `TASK_7_SUMMARY.md` - 任务报告
- `TASK_9_COMPLETION_REPORT.md` - 任务报告

## 5. 测试数据文件

**删除：**
- `test_album_20260422_210016.json`
- `test_export_20260422_205638.json`
- `test_export_20260422_210014.json`
- `anna-l-and-danny-cock-control-02-14000px.jpg` - 测试图片
- `.upload_state.json` - 上传状态缓存（可重新生成）

## 6. 版本文件

**删除：**
- `1.1.0` - 版本标记文件
- `2.0.0` - 版本标记文件

## 7. 根目录重复文件

**删除：**
- `/remove_brackets.py` - 功能已在 imgbb-uploader-python 中实现
- `/extract_titles_simple.py` - 与项目无关
- `/extract_video_titles.py` - 与项目无关
- `/test_file.py` - 测试文件
- `/titles.txt` - 测试数据

## 统计

- **BAT 脚本**: 删除 4 个，保留 1 个
- **HTML 文件**: 删除 12 个，保留 1 个
- **Python 脚本**: 删除 20 个，保留 4 个核心脚本
- **文档**: 删除 13 个，保留 4 个核心文档
- **测试数据**: 删除 5 个
- **其他**: 删除 7 个

**总计删除**: 约 61 个文件

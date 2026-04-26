"""
批量重命名：移除文件名和文件夹名中的方括号及其内容

使用方法：
    python 移除方括号重命名.py              # 处理当前目录
    python 移除方括号重命名.py "C:\路径"    # 处理指定目录
"""

import os
import re
import sys
from pathlib import Path


def remove_brackets(text):
    """
    移除文本中的方括号及其内容
    
    示例：
        "文件名 [121P] 测试.jpg" -> "文件名 测试.jpg"
        "[Met-Art] 图片 [x128].webp" -> "图片.webp"
        "森萝财团 X-028 肉丝少女 清凉一夏 [128P1V-2.19GB]_093.webp" -> "森萝财团 X-028 肉丝少女 清凉一夏_093.webp"
    """
    # 移除所有 [内容]（非贪婪匹配，确保每对方括号都被移除）
    while '[' in text and ']' in text:
        text = re.sub(r'\[.*?\]', '', text, count=1)
    
    # 清理多余空格
    result = re.sub(r'\s+', ' ', text)
    result = result.strip()
    
    # 清理文件名中的特殊情况
    result = result.replace(' .', '.')
    result = result.replace(' _', '_')
    result = result.replace('_ ', '_')
    
    return result


def scan_items(target_dir):
    """扫描需要重命名的文件和文件夹（递归处理所有子目录）"""
    files_to_rename = []
    folders_to_rename = []
    
    print(f"正在递归扫描目录: {target_dir}")
    print()
    
    # 扫描所有文件（递归）
    file_count = 0
    dir_scanned = set()
    for root, dirs, files in os.walk(target_dir):
        # 显示正在扫描的目录
        rel_path = os.path.relpath(root, target_dir)
        if rel_path != '.':
            dir_scanned.add(rel_path)
        
        for filename in files:
            file_count += 1
            if '[' in filename and ']' in filename:
                old_path = os.path.join(root, filename)
                new_name = remove_brackets(filename)
                
                if new_name and new_name != filename:
                    new_path = os.path.join(root, new_name)
                    # 保存相对路径用于显示
                    rel_old = os.path.relpath(old_path, target_dir)
                    files_to_rename.append((old_path, new_path, filename, new_name, rel_old))
    
    print(f"✓ 已扫描 {file_count} 个文件")
    if dir_scanned:
        print(f"✓ 已扫描 {len(dir_scanned)} 个子目录")
    print()
    
    # 扫描所有文件夹（递归，从深到浅排序）
    all_dirs = []
    folder_count = 0
    for root, dirs, files in os.walk(target_dir, topdown=False):
        for dirname in dirs:
            folder_count += 1
            if '[' in dirname and ']' in dirname:
                old_path = os.path.join(root, dirname)
                all_dirs.append(old_path)
    
    print(f"✓ 已扫描 {folder_count} 个文件夹")
    print()
    
    # 按路径深度排序（深的在前，避免重命名父文件夹后子文件夹路径失效）
    all_dirs.sort(key=lambda x: x.count(os.sep), reverse=True)
    
    for old_path in all_dirs:
        dirname = os.path.basename(old_path)
        new_name = remove_brackets(dirname)
        
        if new_name and new_name != dirname:
            parent = os.path.dirname(old_path)
            new_path = os.path.join(parent, new_name)
            # 保存相对路径用于显示
            rel_old = os.path.relpath(old_path, target_dir)
            folders_to_rename.append((old_path, new_path, dirname, new_name, rel_old))
    
    return files_to_rename, folders_to_rename


def main():
    """主函数"""
    print("=" * 60)
    print("批量重命名：移除文件名中的方括号及内容")
    print("=" * 60)
    print()
    
    # 获取目标目录
    if len(sys.argv) > 1:
        target_dir = sys.argv[1]
    else:
        target_dir = os.getcwd()
    
    if not os.path.exists(target_dir):
        print(f"❌ 目录不存在: {target_dir}")
        input("\n按回车键退出...")
        return
    
    print(f"目标目录: {target_dir}")
    print()
    print("正在扫描...")
    print()
    
    # 扫描文件和文件夹
    files_to_rename, folders_to_rename = scan_items(target_dir)
    
    # 显示文件
    if files_to_rename:
        print("=" * 60)
        print(f"文件 (共 {len(files_to_rename)} 个)")
        print("=" * 60)
        for i, (old_path, new_path, old_name, new_name, rel_path) in enumerate(files_to_rename[:10], 1):
            print(f"[{i}] 位置: {os.path.dirname(rel_path)}")
            print(f"    原名: {old_name}")
            print(f"    新名: {new_name}")
            print()
        
        if len(files_to_rename) > 10:
            print(f"... 还有 {len(files_to_rename) - 10} 个文件")
            print()
    
    # 显示文件夹
    if folders_to_rename:
        print("=" * 60)
        print(f"文件夹 (共 {len(folders_to_rename)} 个)")
        print("=" * 60)
        for i, (old_path, new_path, old_name, new_name, rel_path) in enumerate(folders_to_rename, 1):
            print(f"[{i}] 位置: {os.path.dirname(rel_path)}")
            print(f"    原名: {old_name}")
            print(f"    新名: {new_name}")
            print()
    
    # 统计
    total = len(files_to_rename) + len(folders_to_rename)
    print("=" * 60)
    print(f"找到 {len(files_to_rename)} 个文件，{len(folders_to_rename)} 个文件夹需要重命名")
    print("=" * 60)
    print()
    
    if total == 0:
        print("没有找到需要重命名的项目。")
        input("\n按回车键退出...")
        return
    
    # 确认
    confirm = input("确定要重命名这些项目吗？(Y/N): ").strip().upper()
    if confirm != 'Y':
        print("操作已取消。")
        input("\n按回车键退出...")
        return
    
    print()
    print("开始重命名...")
    print()
    
    renamed_count = 0
    
    # 先重命名文件夹
    if folders_to_rename:
        print("=" * 60)
        print("重命名文件夹")
        print("=" * 60)
        for old_path, new_path, old_name, new_name, rel_path in folders_to_rename:
            try:
                if os.path.exists(new_path):
                    print(f"[⚠] 跳过（目标已存在）: {rel_path}")
                else:
                    os.rename(old_path, new_path)
                    renamed_count += 1
                    print(f"[✓] {rel_path}")
                    print(f"    {old_name} -> {new_name}")
            except Exception as e:
                print(f"[✗] 重命名失败: {rel_path}")
                print(f"    错误: {e}")
        print()
    
    # 再重命名文件
    if files_to_rename:
        print("=" * 60)
        print("重命名文件")
        print("=" * 60)
        for old_path, new_path, old_name, new_name, rel_path in files_to_rename:
            try:
                if os.path.exists(new_path):
                    print(f"[⚠] 跳过（目标已存在）: {rel_path}")
                else:
                    os.rename(old_path, new_path)
                    renamed_count += 1
                    # 只显示前50个，避免输出过多
                    if renamed_count <= 50:
                        print(f"[✓] {os.path.dirname(rel_path)}/{new_name}")
            except Exception as e:
                print(f"[✗] 重命名失败: {rel_path}")
                print(f"    错误: {e}")
        
        if renamed_count > 50:
            print(f"... 还有 {renamed_count - 50} 个文件已重命名")
        print()
    
    print("=" * 60)
    print(f"重命名完成！共重命名 {renamed_count} 个项目")
    print("=" * 60)
    input("\n按回车键退出...")


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n操作已取消。")
        input("\n按回车键退出...")
    except Exception as e:
        print(f"\n❌ 发生错误: {e}")
        import traceback
        traceback.print_exc()
        input("\n按回车键退出...")

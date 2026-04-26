# 批量上传多文件选择修复

## 🐛 问题描述

选择10张图片上传，但只显示1个文件。

## 🔍 问题原因

原来的上传页面只支持选择**文件夹**（使用 `webkitdirectory` 属性），不支持直接选择多个文件。

## ✅ 修复内容

### 1. 添加文件选择输入框

```html
<!-- 文件夹选择 -->
<input type="file" id="folderInput" webkitdirectory directory multiple>

<!-- 文件选择（新增） -->
<input type="file" id="fileInput" multiple accept="image/*">
```

### 2. 添加两个按钮

- **选择多个文件** - 直接选择多个图片文件
- **选择文件夹** - 选择文件夹（原有功能）

### 3. 修改文件处理逻辑

- 支持直接选择的文件
- 直接选择的文件统一放到"根目录"或选中的相册

## 🎯 使用方法

### 方法 1：选择多个文件（推荐）

1. 打开上传页面
2. 点击"**选择多个文件**"按钮
3. 按住 `Ctrl` 或 `Shift` 选择多个图片
4. 点击"打开"
5. 所有文件显示在列表中
6. 点击"开始上传"

### 方法 2：选择文件夹

1. 打开上传页面
2. 点击"**选择文件夹**"按钮
3. 选择包含图片的文件夹
4. 自动扫描文件夹中的所有图片
5. 按文件夹分组显示
6. 点击"开始上传"

### 方法 3：拖拽上传

1. 打开上传页面
2. 直接拖拽文件或文件夹到上传区域
3. 自动识别并显示文件列表

## 📊 功能对比

### 修复前
- ❌ 只能选择文件夹
- ❌ 无法直接选择多个文件
- ❌ 选择10个文件只显示1个

### 修复后
- ✅ 可以选择多个文件
- ✅ 可以选择文件夹
- ✅ 可以拖拽文件或文件夹
- ✅ 正确显示所有选中的文件

## 🎨 界面说明

### 上传区域

```
┌─────────────────────────────────────────┐
│  ☁️                                      │
│  点击选择文件或文件夹，或拖拽到这里      │
│  支持多选文件、文件夹，自动按文件名排序  │
└─────────────────────────────────────────┘

┌──────────────────┐  ┌──────────────────┐
│ 📷 选择多个文件   │  │ 📁 选择文件夹     │
└──────────────────┘  └──────────────────┘
```

### 文件列表

```
📋 文件列表 (共 10 个文件)

📁 根目录 (10 个文件)
  🖼️ image001.jpg          等待中
  🖼️ image002.jpg          等待中
  🖼️ image003.jpg          等待中
  ...
```

## 🔄 工作流程

### 场景 1：选择多个文件

```
1. 点击"选择多个文件"
2. 按住 Ctrl 选择 10 张图片
3. 点击"打开"
4. 文件列表显示：
   📁 根目录 (10 个文件)
     🖼️ image001.jpg
     🖼️ image002.jpg
     ...
5. 选择目标相册（可选）
6. 点击"开始上传"
```

### 场景 2：选择文件夹

```
1. 点击"选择文件夹"
2. 选择文件夹"我的照片"
3. 文件列表显示：
   📁 我的照片 (10 个文件)
     🖼️ photo001.jpg
     🖼️ photo002.jpg
     ...
4. 点击"开始上传"
```

## 💡 使用建议

### 何时使用"选择多个文件"

- ✅ 图片分散在不同位置
- ✅ 只需要上传部分图片
- ✅ 快速选择几张图片

### 何时使用"选择文件夹"

- ✅ 图片都在同一个文件夹
- ✅ 需要上传整个文件夹
- ✅ 文件夹结构清晰

## 🔧 技术实现

### 文件输入框

```html
<!-- 支持多选文件 -->
<input type="file" 
       id="fileInput" 
       multiple 
       accept="image/*">

<!-- 支持选择文件夹 -->
<input type="file" 
       id="folderInput" 
       webkitdirectory 
       directory 
       multiple>
```

### 文件处理

```javascript
// 处理文件选择
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files, true); // true 表示直接选择
}

// 处理文件夹选择
function handleFolderSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files, false); // false 表示文件夹选择
}
```

### 文件分组

```javascript
if (isDirectSelection) {
    // 直接选择的文件，统一放到"根目录"
    folderName = '根目录';
} else {
    // 文件夹选择，使用文件夹名称
    const path = file.webkitRelativePath;
    const parts = path.split('/');
    folderName = parts[0];
}
```

## 🎯 示例场景

### 示例 1：上传10张图片

```
1. 点击"选择多个文件"
2. 按住 Ctrl 选择 10 张图片
3. 结果：文件列表显示 10 个文件
4. 点击"开始上传"
5. 所有 10 张图片上传成功
```

### 示例 2：上传文件夹

```
1. 点击"选择文件夹"
2. 选择包含 50 张图片的文件夹
3. 结果：文件列表显示 50 个文件
4. 点击"开始上传"
5. 所有 50 张图片上传成功
```

## 🐛 注意事项

### 1. 浏览器兼容性

- Chrome/Edge：完全支持
- Firefox：完全支持
- Safari：部分支持（文件夹选择可能不支持）

### 2. 文件数量限制

- 单次上传：无限制（逐个上传）
- 批量 API：最多 10 个文件

### 3. 文件大小限制

- 单个文件：最大 32MB
- 支持格式：jpg, jpeg, png, gif, webp, bmp

## 🔍 调试技巧

### 检查文件选择

在控制台输入：

```javascript
// 检查文件输入框
console.log('文件输入框:', document.getElementById('fileInput'));
console.log('文件夹输入框:', document.getElementById('folderInput'));

// 检查文件列表
console.log('所有文件:', allFiles);
console.log('文件分组:', filesByFolder);
```

### 手动触发文件选择

```javascript
// 打开文件选择对话框
document.getElementById('fileInput').click();

// 打开文件夹选择对话框
document.getElementById('folderInput').click();
```

## 📝 相关文件

- `static/upload-folder.html` - 批量上传页面

## 🎉 总结

修复后，批量上传功能更加完善：
- ✅ 支持选择多个文件
- ✅ 支持选择文件夹
- ✅ 支持拖拽上传
- ✅ 正确显示所有文件
- ✅ 清晰的按钮区分

---

**最后更新**：2024-01-XX
**版本**：1.2.0

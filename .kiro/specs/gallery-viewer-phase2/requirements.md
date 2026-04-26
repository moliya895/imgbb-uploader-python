# Gallery Viewer 第二阶段功能需求文档

## 简介

本文档定义了 Gallery Viewer（ImgBB 图片相册浏览器）第二阶段的功能需求。第一阶段已完成核心功能（IndexedDB 缓存、暗夜模式、懒加载开关、用户偏好设置、缓存管理），第二阶段将实现高级交互功能，提升用户体验。

## 术语表

- **Gallery_Viewer**: 图片相册浏览器系统
- **Modal_Viewer**: 模态查看器，用于全屏查看单张图片的组件
- **Keyboard_Handler**: 键盘快捷键处理器
- **History_Manager**: 操作历史管理器
- **Properties_Panel**: 属性面板，显示图片详细信息的组件
- **Scroll_Sensor**: 感应滚动系统，鼠标靠近边缘时自动滚动
- **User_Operation**: 用户操作，如删除、重命名等可撤销的操作
- **EXIF_Data**: 可交换图像文件格式数据，包含拍摄参数等元数据
- **Zoom_Transform**: 缩放变换，包括缩放比例和位置信息
- **Clipboard_API**: 浏览器剪贴板 API

## 需求

### 需求 1：增强的模态查看器

**用户故事：** 作为用户，我希望在模态查看器中有更流畅的图片操作体验，以便更方便地查看和浏览图片。

#### 验收标准

1. WHEN 用户在 Modal_Viewer 中双击图片，THE Modal_Viewer SHALL 重置 Zoom_Transform 到初始状态（缩放比例 1.0，位置居中）
2. WHEN 用户在 Modal_Viewer 中按住 Ctrl 键并滚动鼠标滚轮，THE Modal_Viewer SHALL 以鼠标位置为中心点进行缩放
3. WHEN 用户在 Modal_Viewer 中缩放图片时，THE Modal_Viewer SHALL 保持鼠标指针下的图片区域位置不变
4. WHEN 用户在 Modal_Viewer 中拖拽图片时，THE Modal_Viewer SHALL 使用 requestAnimationFrame 实现流畅的拖拽效果
5. WHEN 用户在 Modal_Viewer 中缩放图片超过 100% 时，THE Modal_Viewer SHALL 启用拖拽功能
6. WHEN 用户在 Modal_Viewer 中缩放图片到 100% 或以下时，THE Modal_Viewer SHALL 禁用拖拽功能并重置位置到居中

### 需求 2：键盘快捷键系统 - 图片操作

**用户故事：** 作为用户，我希望使用键盘快捷键快速操作图片，以便提高浏览效率。

#### 验收标准

1. WHEN 用户在 Modal_Viewer 中按下 Ctrl+C 键，THE Keyboard_Handler SHALL 将当前图片复制到系统剪贴板
2. WHEN 用户按下 Ctrl+O 键，THE Keyboard_Handler SHALL 触发文件夹选择对话框
3. WHEN 用户在 Modal_Viewer 中按下左方向键（←），THE Modal_Viewer SHALL 切换到上一张图片
4. WHEN 用户在 Modal_Viewer 中按下右方向键（→），THE Modal_Viewer SHALL 切换到下一张图片
5. WHEN 用户在 Modal_Viewer 中按下 ESC 键，THE Modal_Viewer SHALL 关闭模态框
6. WHEN 用户在 Modal_Viewer 中按下空格键，THE Modal_Viewer SHALL 切换到下一张图片
7. WHEN 用户按下快捷键时正在输入框中输入，THE Keyboard_Handler SHALL 忽略该快捷键

### 需求 3：键盘快捷键系统 - 帮助面板

**用户故事：** 作为用户，我希望查看所有可用的键盘快捷键，以便快速学习和使用。

#### 验收标准

1. WHEN 用户按下 ? 键或 F1 键，THE Gallery_Viewer SHALL 显示快捷键帮助面板
2. THE 快捷键帮助面板 SHALL 列出所有可用的快捷键及其功能说明
3. WHEN 用户按下 ESC 键或点击帮助面板外部，THE Gallery_Viewer SHALL 关闭快捷键帮助面板
4. THE 快捷键帮助面板 SHALL 按功能分类显示快捷键（导航、操作、视图）

### 需求 4：操作历史系统 - 记录管理

**用户故事：** 作为用户，我希望系统记录我的操作历史，以便在误操作后能够撤销。

#### 验收标准

1. WHEN 用户执行可撤销的 User_Operation，THE History_Manager SHALL 将该操作记录到历史栈中
2. THE History_Manager SHALL 为每条历史记录存储操作类型、操作数据和时间戳
3. WHEN 历史记录数量超过 50 条，THE History_Manager SHALL 删除最早的历史记录
4. WHEN 用户执行新操作后，THE History_Manager SHALL 清空重做栈
5. THE History_Manager SHALL 支持的操作类型包括：删除图片、重命名图片、修改图片描述、修改图片标签

### 需求 5：操作历史系统 - 撤销重做

**用户故事：** 作为用户，我希望能够撤销和重做操作，以便纠正错误。

#### 验收标准

1. WHEN 用户按下 Ctrl+Z 键且历史栈不为空，THE History_Manager SHALL 撤销最近的一次操作
2. WHEN 用户按下 Ctrl+Y 键或 Ctrl+Shift+Z 键且重做栈不为空，THE History_Manager SHALL 重做最近撤销的操作
3. WHEN 撤销删除操作时，THE History_Manager SHALL 恢复被删除的图片到原位置
4. WHEN 撤销重命名操作时，THE History_Manager SHALL 将图片名称恢复为原名称
5. WHEN 撤销修改描述操作时，THE History_Manager SHALL 将图片描述恢复为原描述
6. WHEN 撤销修改标签操作时，THE History_Manager SHALL 将图片标签恢复为原标签
7. WHEN 历史栈为空时用户按下 Ctrl+Z，THE Gallery_Viewer SHALL 显示提示信息"没有可撤销的操作"
8. WHEN 重做栈为空时用户按下 Ctrl+Y，THE Gallery_Viewer SHALL 显示提示信息"没有可重做的操作"

### 需求 6：属性面板 - 基本信息显示

**用户故事：** 作为用户，我希望查看图片的详细信息，以便了解图片的属性。

#### 验收标准

1. WHEN 用户在 Modal_Viewer 中点击信息按钮或按下 I 键，THE Properties_Panel SHALL 显示当前图片的属性面板
2. THE Properties_Panel SHALL 显示图片文件名
3. THE Properties_Panel SHALL 显示图片文件大小（以 KB 或 MB 为单位）
4. THE Properties_Panel SHALL 显示图片尺寸（宽度 × 高度，单位像素）
5. THE Properties_Panel SHALL 显示图片上传日期（格式：YYYY-MM-DD HH:mm:ss）
6. WHEN 用户点击属性面板外部或按下 ESC 键，THE Properties_Panel SHALL 关闭

### 需求 7：属性面板 - EXIF 数据显示

**用户故事：** 作为用户，我希望查看图片的 EXIF 数据，以便了解拍摄参数。

#### 验收标准

1. WHEN 图片包含 EXIF_Data，THE Properties_Panel SHALL 显示 EXIF 数据部分
2. THE Properties_Panel SHALL 显示相机型号（如果存在）
3. THE Properties_Panel SHALL 显示拍摄日期（如果存在）
4. THE Properties_Panel SHALL 显示曝光时间（如果存在）
5. THE Properties_Panel SHALL 显示光圈值（如果存在）
6. THE Properties_Panel SHALL 显示 ISO 感光度（如果存在）
7. THE Properties_Panel SHALL 显示焦距（如果存在）
8. WHEN 图片不包含 EXIF_Data，THE Properties_Panel SHALL 显示"无 EXIF 数据"

### 需求 8：属性面板 - 可编辑信息

**用户故事：** 作为用户，我希望编辑图片的描述和标签，以便更好地组织和管理图片。

#### 验收标准

1. THE Properties_Panel SHALL 提供可编辑的图片描述文本框
2. WHEN 用户修改图片描述并失去焦点或按下 Enter 键，THE Gallery_Viewer SHALL 保存新的描述到 localStorage
3. THE Properties_Panel SHALL 提供标签输入框，支持添加多个标签
4. WHEN 用户添加标签并按下 Enter 键或逗号键，THE Gallery_Viewer SHALL 将标签添加到图片的标签列表
5. WHEN 用户点击标签的删除按钮，THE Gallery_Viewer SHALL 从图片的标签列表中移除该标签
6. THE Gallery_Viewer SHALL 将图片描述和标签保存到 localStorage，键名为 `image_metadata_${imageId}`
7. WHEN 用户修改描述或标签时，THE History_Manager SHALL 记录该操作以支持撤销

### 需求 9：感应滚动优化 - 基础功能

**用户故事：** 作为用户，我希望鼠标靠近屏幕边缘时页面自动滚动，以便更方便地浏览大量图片。

#### 验收标准

1. WHEN 用户启用感应滚动功能，THE Scroll_Sensor SHALL 监听鼠标移动事件
2. WHEN 鼠标距离窗口顶部边缘小于感应区域高度，THE Scroll_Sensor SHALL 向上滚动页面
3. WHEN 鼠标距离窗口底部边缘小于感应区域高度，THE Scroll_Sensor SHALL 向下滚动页面
4. THE Scroll_Sensor SHALL 使用 requestAnimationFrame 实现流畅的滚动动画
5. WHEN 鼠标离开感应区域，THE Scroll_Sensor SHALL 停止滚动
6. WHEN 用户禁用感应滚动功能，THE Scroll_Sensor SHALL 停止监听鼠标移动事件

### 需求 10：感应滚动优化 - 可配置参数

**用户故事：** 作为用户，我希望调整感应滚动的参数，以便适应不同的使用习惯。

#### 验收标准

1. THE Gallery_Viewer SHALL 在设置面板中提供感应滚动开关
2. THE Gallery_Viewer SHALL 在设置面板中提供滚动速度滑块（范围：1-10，默认值：5）
3. THE Gallery_Viewer SHALL 在设置面板中提供感应区域高度滑块（范围：50-200 像素，默认值：100 像素）
4. WHEN 用户调整滚动速度，THE Scroll_Sensor SHALL 立即应用新的滚动速度
5. WHEN 用户调整感应区域高度，THE Scroll_Sensor SHALL 立即应用新的感应区域高度
6. THE Gallery_Viewer SHALL 将感应滚动配置保存到 localStorage
7. WHEN 页面加载时，THE Gallery_Viewer SHALL 从 localStorage 加载感应滚动配置

### 需求 11：图片复制功能实现

**用户故事：** 作为用户，我希望将图片复制到剪贴板，以便在其他应用中粘贴使用。

#### 验收标准

1. WHEN 用户按下 Ctrl+C 复制图片时，THE Gallery_Viewer SHALL 使用 Clipboard_API 将图片写入剪贴板
2. WHEN 图片为跨域资源，THE Gallery_Viewer SHALL 先通过 Canvas 转换图片为 Blob
3. WHEN 复制成功，THE Gallery_Viewer SHALL 显示提示信息"图片已复制到剪贴板"
4. WHEN 复制失败（如浏览器不支持或权限被拒绝），THE Gallery_Viewer SHALL 显示错误信息"复制失败，请手动保存图片"
5. THE Gallery_Viewer SHALL 支持复制 PNG 和 JPEG 格式的图片

### 需求 12：文件夹选择功能

**用户故事：** 作为用户，我希望通过快捷键快速打开文件夹选择对话框，以便批量上传图片。

#### 验收标准

1. WHEN 用户按下 Ctrl+O 键，THE Gallery_Viewer SHALL 触发隐藏的文件输入框的点击事件
2. THE 文件输入框 SHALL 配置为支持选择多个文件
3. THE 文件输入框 SHALL 配置为仅接受图片文件（image/*）
4. WHEN 用户选择文件后，THE Gallery_Viewer SHALL 触发文件上传流程
5. WHEN 用户取消选择，THE Gallery_Viewer SHALL 不执行任何操作

## 技术约束

1. **浏览器兼容性**：支持 Chrome 90+、Edge 90+、Firefox 88+、Safari 14+
2. **技术栈**：原生 JavaScript (ES6+)，不使用框架
3. **存储方案**：使用 localStorage 存储用户配置和图片元数据
4. **性能要求**：
   - 缩放和拖拽操作帧率不低于 30 FPS
   - 感应滚动响应延迟不超过 50ms
   - 撤销/重做操作响应时间不超过 100ms
5. **代码组织**：
   - 键盘快捷键处理器独立为模块
   - 操作历史管理器独立为模块
   - 属性面板独立为组件
   - 感应滚动独立为模块

## 非功能需求

1. **可用性**：所有快捷键应符合常见软件的习惯（如 Ctrl+C 复制、Ctrl+Z 撤销）
2. **可访问性**：快捷键帮助面板应易于访问和理解
3. **性能**：使用 requestAnimationFrame 优化动画性能
4. **可维护性**：代码模块化，便于后续扩展
5. **用户体验**：所有操作应有即时的视觉反馈（Toast 提示或状态变化）

## 依赖关系

1. **第一阶段功能**：依赖已完成的 IndexedDB 缓存、暗夜模式、用户偏好系统
2. **现有模块**：依赖 `static/js/db.js` 的缓存管理功能
3. **外部库**：可能需要引入 EXIF 解析库（如 exif-js 或 piexifjs）

## 实现优先级

### 高优先级（P0）
- 需求 1：增强的模态查看器
- 需求 2：键盘快捷键系统 - 图片操作
- 需求 5：操作历史系统 - 撤销重做

### 中优先级（P1）
- 需求 3：键盘快捷键系统 - 帮助面板
- 需求 4：操作历史系统 - 记录管理
- 需求 6：属性面板 - 基本信息显示

### 低优先级（P2）
- 需求 7：属性面板 - EXIF 数据显示
- 需求 8：属性面板 - 可编辑信息
- 需求 9：感应滚动优化 - 基础功能
- 需求 10：感应滚动优化 - 可配置参数
- 需求 11：图片复制功能实现
- 需求 12：文件夹选择功能

## 验收测试场景

### 场景 1：模态查看器缩放和拖拽
1. 打开相册，点击任意图片进入模态查看器
2. 按住 Ctrl 键滚动鼠标滚轮，验证图片以鼠标位置为中心缩放
3. 缩放到 150% 后拖拽图片，验证拖拽流畅
4. 双击图片，验证缩放和位置重置

### 场景 2：键盘快捷键
1. 在模态查看器中按左右方向键，验证图片切换
2. 按 Ctrl+C，验证图片复制成功提示
3. 按 ESC，验证模态框关闭
4. 按 ? 键，验证快捷键帮助面板显示

### 场景 3：操作历史
1. 删除一张图片
2. 按 Ctrl+Z，验证图片恢复
3. 按 Ctrl+Y，验证图片再次删除
4. 连续执行多个操作，验证撤销顺序正确

### 场景 4：属性面板
1. 在模态查看器中按 I 键，验证属性面板显示
2. 验证文件名、大小、尺寸、日期显示正确
3. 编辑描述并保存，刷新页面验证描述保持
4. 添加标签，验证标签显示和删除功能

### 场景 5：感应滚动
1. 启用感应滚动功能
2. 将鼠标移动到屏幕顶部边缘，验证页面向上滚动
3. 将鼠标移动到屏幕底部边缘，验证页面向下滚动
4. 调整滚动速度和感应区域高度，验证立即生效

## 后续扩展

第三阶段可能包括：
- 图片批量操作（批量删除、批量标签）
- 图片排序和筛选功能
- 幻灯片播放功能
- 图片对比功能
- 更多的 EXIF 数据展示

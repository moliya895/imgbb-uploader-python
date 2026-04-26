# 需求文档 - 图片库高级交互功能

## 简介

本文档定义了图片库高级交互功能的需求,包括多选图片、爱心收藏、收藏相册、滚轮导航和 Ctrl+滚轮缩放等功能。这些功能将增强用户在浏览和管理图片时的交互体验。

## 术语表

- **Gallery_System**: 图片库系统,负责图片的展示、管理和交互
- **Modal_Viewer**: 模态查看器,用于全屏查看单张图片
- **Image_Manager**: 图片管理器,负责图片网格的渲染和操作
- **Selection_Manager**: 选择管理器,负责处理多选图片的状态和操作
- **Favorite_Manager**: 收藏管理器,负责处理图片收藏功能
- **Favorites_Album**: 收藏相册,一个特殊的虚拟相册,用于存放所有被收藏的图片
- **Image_Card**: 图片卡片,图片网格中的单个图片展示单元
- **Batch_Operation**: 批量操作,对多张选中图片执行的操作(删除、复制、移动)

## 需求

### 需求 1: 多选图片功能

**用户故事**: 作为用户,我想要选择多张图片,以便对它们执行批量操作

#### 验收标准

1. WHEN 用户点击图片卡片上的复选框, THE Selection_Manager SHALL 切换该图片的选中状态
2. WHEN 用户按住 Ctrl 键并点击图片卡片, THE Selection_Manager SHALL 切换该图片的选中状态
3. WHEN 用户按住 Shift 键并点击图片卡片, THE Selection_Manager SHALL 选中从上次选中图片到当前图片之间的所有图片
4. THE Image_Card SHALL 在选中状态下显示视觉反馈(边框高亮或背景色变化)
5. THE Gallery_System SHALL 在页面顶部显示已选中图片的数量
6. WHEN 至少一张图片被选中, THE Gallery_System SHALL 显示批量操作工具栏
7. THE Selection_Manager SHALL 维护选中图片的 ID 列表,确保列表中无重复项

### 需求 2: 批量删除功能

**用户故事**: 作为用户,我想要批量删除选中的图片,以便快速清理不需要的图片

#### 验收标准

1. WHEN 用户点击批量删除按钮, THE Gallery_System SHALL 显示确认对话框,列出将要删除的图片数量
2. WHEN 用户确认删除操作, THE Gallery_System SHALL 调用后端 API 删除所有选中的图片
3. WHEN 删除操作成功, THE Gallery_System SHALL 从图片网格中移除已删除的图片
4. WHEN 删除操作失败, THE Gallery_System SHALL 显示错误消息,说明哪些图片删除失败
5. WHEN 删除操作完成, THE Selection_Manager SHALL 清空选中状态
6. THE Gallery_System SHALL 在删除过程中显示进度指示器

### 需求 3: 批量复制功能

**用户故事**: 作为用户,我想要将选中的图片复制到其他相册,以便组织图片

#### 验收标准

1. WHEN 用户点击批量复制按钮, THE Gallery_System SHALL 显示相册选择对话框
2. THE Gallery_System SHALL 在对话框中列出所有可用的相册(排除当前相册)
3. WHEN 用户选择目标相册并确认, THE Gallery_System SHALL 调用后端 API 复制选中的图片到目标相册
4. WHEN 复制操作成功, THE Gallery_System SHALL 显示成功消息,说明复制了多少张图片
5. WHEN 复制操作失败, THE Gallery_System SHALL 显示错误消息,说明哪些图片复制失败
6. THE Gallery_System SHALL 在复制过程中显示进度指示器
7. WHEN 复制操作完成, THE Selection_Manager SHALL 保持选中状态不变

### 需求 4: 批量移动功能

**用户故事**: 作为用户,我想要将选中的图片移动到其他相册,以便重新组织图片

#### 验收标准

1. WHEN 用户点击批量移动按钮, THE Gallery_System SHALL 显示相册选择对话框
2. THE Gallery_System SHALL 在对话框中列出所有可用的相册(排除当前相册)
3. WHEN 用户选择目标相册并确认, THE Gallery_System SHALL 调用后端 API 移动选中的图片到目标相册
4. WHEN 移动操作成功, THE Gallery_System SHALL 从当前图片网格中移除已移动的图片
5. WHEN 移动操作失败, THE Gallery_System SHALL 显示错误消息,说明哪些图片移动失败
6. THE Gallery_System SHALL 在移动过程中显示进度指示器
7. WHEN 移动操作完成, THE Selection_Manager SHALL 清空选中状态

### 需求 5: 爱心收藏标记功能

**用户故事**: 作为用户,我想要在查看图片时添加爱心收藏标记,以便标记我喜欢的图片

#### 验收标准

1. THE Modal_Viewer SHALL 在图片查看界面显示爱心图标按钮
2. WHEN 用户点击爱心图标, THE Favorite_Manager SHALL 切换该图片的收藏状态
3. THE Modal_Viewer SHALL 在收藏状态下显示实心爱心图标,未收藏状态下显示空心爱心图标
4. WHEN 图片被收藏, THE Favorite_Manager SHALL 调用后端 API 保存收藏状态
5. WHEN 图片取消收藏, THE Favorite_Manager SHALL 调用后端 API 移除收藏状态
6. THE Image_Card SHALL 在图片卡片上显示小型爱心图标,指示该图片已被收藏
7. WHEN 收藏操作失败, THE Gallery_System SHALL 显示错误消息并恢复原始状态

### 需求 6: 收藏相册功能

**用户故事**: 作为用户,我想要有一个特殊的收藏相册,以便查看所有被收藏的图片

#### 验收标准

1. THE Gallery_System SHALL 在相册列表顶部显示一个特殊的"收藏"相册
2. THE Favorites_Album SHALL 显示特殊的图标(爱心图标)以区别于普通相册
3. WHEN 用户点击收藏相册, THE Gallery_System SHALL 显示所有被收藏的图片
4. THE Favorites_Album SHALL 动态聚合所有相册中被标记为收藏的图片
5. THE Favorites_Album SHALL 显示每张图片的来源相册名称
6. WHEN 用户在收藏相册中取消收藏某张图片, THE Gallery_System SHALL 从收藏相册视图中移除该图片
7. THE Favorites_Album SHALL 显示收藏图片的总数量

### 需求 7: 滚轮导航功能

**用户故事**: 作为用户,我想要使用鼠标滚轮控制上一张/下一张图片,以便快速浏览图片

#### 验收标准

1. WHEN 用户在 Modal_Viewer 中向上滚动鼠标滚轮, THE Modal_Viewer SHALL 显示上一张图片
2. WHEN 用户在 Modal_Viewer 中向下滚动鼠标滚轮, THE Modal_Viewer SHALL 显示下一张图片
3. WHEN 当前图片是第一张且用户向上滚动, THE Modal_Viewer SHALL 保持在第一张图片
4. WHEN 当前图片是最后一张且用户向下滚动, THE Modal_Viewer SHALL 保持在最后一张图片
5. THE Modal_Viewer SHALL 在滚轮导航时应用防抖动机制,避免快速滚动导致的跳跃
6. WHEN 用户按住 Ctrl 键滚动滚轮, THE Modal_Viewer SHALL 执行缩放操作而非导航
7. THE Modal_Viewer SHALL 在切换图片时显示平滑的过渡动画

### 需求 8: Ctrl+滚轮缩放功能增强

**用户故事**: 作为用户,我想要使用 Ctrl+滚轮进行图片缩放,以便查看图片细节

#### 验收标准

1. WHEN 用户按住 Ctrl 键并向上滚动滚轮, THE Modal_Viewer SHALL 以鼠标位置为中心放大图片
2. WHEN 用户按住 Ctrl 键并向下滚动滚轮, THE Modal_Viewer SHALL 以鼠标位置为中心缩小图片
3. THE Modal_Viewer SHALL 限制缩放范围在 10% 到 500% 之间
4. WHEN 图片缩放比例大于 100%, THE Modal_Viewer SHALL 启用拖拽功能
5. WHEN 图片缩放比例等于或小于 100%, THE Modal_Viewer SHALL 禁用拖拽功能并重置图片位置
6. THE Modal_Viewer SHALL 实时显示当前缩放比例
7. THE Modal_Viewer SHALL 在缩放过程中保持图片在鼠标位置的相对位置不变

### 需求 9: 后端收藏状态持久化

**用户故事**: 作为系统,我需要持久化图片的收藏状态,以便用户下次访问时保留收藏信息

#### 验收标准

1. THE Image_Model SHALL 添加 is_favorite 布尔字段,默认值为 False
2. THE Image_Model SHALL 添加 favorited_at 时间戳字段,记录收藏时间
3. THE API SHALL 提供 POST /api/images/{id}/favorite 端点,用于标记图片为收藏
4. THE API SHALL 提供 DELETE /api/images/{id}/favorite 端点,用于取消图片收藏
5. THE API SHALL 提供 GET /api/images/favorites 端点,返回所有被收藏的图片列表
6. WHEN 调用收藏 API, THE API SHALL 更新数据库中的 is_favorite 字段为 True 并记录 favorited_at 时间戳
7. WHEN 调用取消收藏 API, THE API SHALL 更新数据库中的 is_favorite 字段为 False 并清空 favorited_at 字段

### 需求 10: 批量操作 API

**用户故事**: 作为系统,我需要提供批量操作的 API 端点,以便前端执行批量删除、复制和移动操作

#### 验收标准

1. THE API SHALL 提供 POST /api/images/batch/delete 端点,接受图片 ID 列表并批量删除
2. THE API SHALL 提供 POST /api/images/batch/copy 端点,接受图片 ID 列表和目标相册 ID,批量复制图片
3. THE API SHALL 提供 POST /api/images/batch/move 端点,接受图片 ID 列表和目标相册 ID,批量移动图片
4. WHEN 批量操作部分失败, THE API SHALL 返回成功和失败的图片 ID 列表
5. THE API SHALL 在批量操作中使用数据库事务,确保操作的原子性
6. THE API SHALL 验证目标相册是否存在,如果不存在则返回错误
7. THE API SHALL 限制单次批量操作的图片数量不超过 100 张

### 需求 11: 键盘快捷键支持

**用户故事**: 作为用户,我想要使用键盘快捷键执行常用操作,以便提高操作效率

#### 验收标准

1. WHEN 用户按下 Ctrl+A 键, THE Selection_Manager SHALL 选中当前页面的所有图片
2. WHEN 用户按下 Escape 键, THE Selection_Manager SHALL 取消所有图片的选中状态
3. WHEN 用户在 Modal_Viewer 中按下 F 键, THE Favorite_Manager SHALL 切换当前图片的收藏状态
4. WHEN 用户按下 Delete 键且有图片被选中, THE Gallery_System SHALL 触发批量删除操作
5. THE Keyboard_Handler SHALL 在输入框获得焦点时禁用快捷键(除了 Escape)
6. THE Gallery_System SHALL 提供快捷键帮助面板,显示所有可用的快捷键
7. WHEN 用户按下 ? 键, THE Gallery_System SHALL 显示快捷键帮助面板

### 需求 12: 选择状态视觉反馈

**用户故事**: 作为用户,我想要清晰的视觉反馈,以便知道哪些图片被选中

#### 验收标准

1. THE Image_Card SHALL 在选中状态下显示蓝色边框(2px solid #007bff)
2. THE Image_Card SHALL 在选中状态下显示半透明蓝色背景覆盖层(rgba(0, 123, 255, 0.1))
3. THE Image_Card SHALL 在左上角显示复选框,选中时显示勾选标记
4. THE Image_Card SHALL 在鼠标悬停时显示复选框,未悬停时隐藏(除非已选中)
5. THE Gallery_System SHALL 在页面顶部显示选中计数器,格式为"已选中 X 张图片"
6. THE Gallery_System SHALL 在批量操作工具栏中显示"全选"和"取消全选"按钮
7. THE Image_Card SHALL 在选中状态下应用平滑的过渡动画(transition: all 0.2s ease)


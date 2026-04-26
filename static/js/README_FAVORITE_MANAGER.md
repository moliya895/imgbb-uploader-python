# FavoriteManager 使用说明

## 概述

`FavoriteManager` 是一个用于管理图片收藏状态的前端组件，提供了添加/移除收藏、缓存管理和事件通知等功能。

## 功能特性

- ✅ 添加/移除收藏
- ✅ 切换收藏状态
- ✅ 本地缓存管理（Map 缓存）
- ✅ 乐观更新（先更新 UI，再调用 API）
- ✅ 错误回滚（API 失败时恢复原始状态）
- ✅ 事件系统（监听收藏变化）
- ✅ 批量缓存更新

## 快速开始

### 1. 初始化

```javascript
// 创建 API 客户端实例
const apiClient = new APIClient();

// 创建 FavoriteManager 实例
const favoriteManager = new FavoriteManager(apiClient);
```

### 2. 基本使用

#### 添加收藏

```javascript
try {
    await favoriteManager.addFavorite(imageId);
    console.log('收藏成功');
} catch (error) {
    console.error('收藏失败:', error);
}
```

#### 移除收藏

```javascript
try {
    await favoriteManager.removeFavorite(imageId);
    console.log('取消收藏成功');
} catch (error) {
    console.error('取消收藏失败:', error);
}
```

#### 切换收藏状态

```javascript
try {
    const isFavorite = await favoriteManager.toggleFavorite(imageId);
    console.log('当前收藏状态:', isFavorite);
} catch (error) {
    console.error('切换收藏状态失败:', error);
}
```

#### 检查收藏状态

```javascript
const isFavorite = favoriteManager.isFavorite(imageId);
console.log('是否已收藏:', isFavorite);
```

#### 获取收藏列表

```javascript
try {
    const result = await favoriteManager.getFavorites(page, pageSize);
    console.log('收藏列表:', result.data);
    console.log('总数:', result.total);
} catch (error) {
    console.error('获取收藏列表失败:', error);
}
```

### 3. 事件监听

#### 监听收藏变化

```javascript
favoriteManager.on('favoriteChanged', (data) => {
    console.log('收藏状态变化:', data);
    // data: { imageId: 1, isFavorite: true }
    
    // 更新 UI
    updateFavoriteIcon(data.imageId, data.isFavorite);
});
```

#### 监听错误

```javascript
favoriteManager.on('error', (data) => {
    console.error('操作失败:', data);
    // data: { operation: 'addFavorite', imageId: 1, error: 'Network error' }
    
    // 显示错误提示
    showErrorMessage(data.error);
});
```

#### 监听缓存清空

```javascript
favoriteManager.on('cacheCleared', () => {
    console.log('缓存已清空');
    
    // 重新加载收藏状态
    reloadFavorites();
});
```

### 4. 缓存管理

#### 批量更新缓存

```javascript
// 从服务器获取图片列表后，批量更新缓存
const images = [
    { id: 1, is_favorite: true },
    { id: 2, is_favorite: false },
    { id: 3, is_favorite: true }
];

favoriteManager.batchUpdateCache(images);
```

#### 清空缓存

```javascript
favoriteManager.clearCache();
```

#### 获取缓存大小

```javascript
const size = favoriteManager.getCacheSize();
console.log('缓存中的图片数量:', size);
```

## 完整示例

```javascript
// 初始化
const apiClient = new APIClient();
const favoriteManager = new FavoriteManager(apiClient);

// 注册事件监听器
favoriteManager.on('favoriteChanged', ({ imageId, isFavorite }) => {
    // 更新图片卡片的收藏图标
    const imageCard = document.querySelector(`[data-image-id="${imageId}"]`);
    const heartIcon = imageCard.querySelector('.heart-icon');
    heartIcon.textContent = isFavorite ? '♥' : '♡';
    heartIcon.classList.toggle('favorited', isFavorite);
});

favoriteManager.on('error', ({ operation, imageId, error }) => {
    // 显示错误提示
    showToast(`${operation} 失败: ${error}`, 'error');
});

// 页面加载时，获取收藏列表并更新缓存
async function initFavorites() {
    try {
        const result = await favoriteManager.getFavorites();
        console.log(`加载了 ${result.data.length} 个收藏`);
    } catch (error) {
        console.error('加载收藏列表失败:', error);
    }
}

// 图片卡片点击收藏按钮
async function handleFavoriteClick(imageId) {
    try {
        const isFavorite = await favoriteManager.toggleFavorite(imageId);
        showToast(isFavorite ? '已添加到收藏' : '已取消收藏', 'success');
    } catch (error) {
        showToast('操作失败，请重试', 'error');
    }
}

// 初始化
initFavorites();
```

## API 参考

### 构造函数

```javascript
new FavoriteManager(apiClient)
```

**参数:**
- `apiClient` (APIClient): API 客户端实例（必需）

**抛出:**
- `Error`: 如果未提供 APIClient

### 方法

#### `async toggleFavorite(imageId)`

切换图片的收藏状态。

**参数:**
- `imageId` (number): 图片 ID

**返回:**
- `Promise<boolean>`: 切换后的收藏状态

**抛出:**
- `Error`: API 调用失败时

---

#### `async addFavorite(imageId)`

添加收藏。

**参数:**
- `imageId` (number): 图片 ID

**返回:**
- `Promise<boolean>`: 总是返回 `true`

**抛出:**
- `Error`: API 调用失败时

---

#### `async removeFavorite(imageId)`

移除收藏。

**参数:**
- `imageId` (number): 图片 ID

**返回:**
- `Promise<boolean>`: 总是返回 `false`

**抛出:**
- `Error`: API 调用失败时

---

#### `isFavorite(imageId)`

检查图片是否已收藏（从缓存中检查）。

**参数:**
- `imageId` (number): 图片 ID

**返回:**
- `boolean`: 是否已收藏

---

#### `async getFavorites(page, pageSize)`

获取所有收藏的图片。

**参数:**
- `page` (number): 页码（默认 1）
- `pageSize` (number): 每页数量（默认 50）

**返回:**
- `Promise<Object>`: 收藏图片列表和分页信息
  ```javascript
  {
      data: Array<Object>,  // 图片列表
      total: number,        // 总数
      page: number,         // 当前页
      page_size: number     // 每页数量
  }
  ```

**抛出:**
- `Error`: API 调用失败时

---

#### `updateCache(imageId, isFavorite)`

更新缓存。

**参数:**
- `imageId` (number): 图片 ID
- `isFavorite` (boolean): 是否收藏

---

#### `batchUpdateCache(images)`

批量更新缓存。

**参数:**
- `images` (Array<Object>): 图片列表，每个对象包含 `id` 和 `is_favorite` 字段

---

#### `clearCache()`

清空缓存。

---

#### `getCacheSize()`

获取缓存大小。

**返回:**
- `number`: 缓存中的图片数量

---

#### `on(event, callback)`

注册事件监听器。

**参数:**
- `event` (string): 事件名称（`favoriteChanged`, `error`, `cacheCleared`）
- `callback` (Function): 回调函数

**抛出:**
- `Error`: 如果 callback 不是函数

---

#### `off(event, callback)`

移除事件监听器。

**参数:**
- `event` (string): 事件名称
- `callback` (Function): 回调函数

---

#### `emit(event, data)`

触发事件（内部使用）。

**参数:**
- `event` (string): 事件名称
- `data` (*): 事件数据

---

#### `removeAllListeners()`

移除所有事件监听器。

## 事件

### `favoriteChanged`

收藏状态变化时触发。

**数据:**
```javascript
{
    imageId: number,      // 图片 ID
    isFavorite: boolean   // 是否收藏
}
```

### `error`

操作失败时触发。

**数据:**
```javascript
{
    operation: string,  // 操作名称 ('addFavorite', 'removeFavorite', 'getFavorites')
    imageId: number,    // 图片 ID（如果适用）
    error: string       // 错误消息
}
```

### `cacheCleared`

缓存清空时触发。

**数据:** 无

## 错误处理

FavoriteManager 使用乐观更新策略：

1. **先更新缓存**：立即更新本地缓存，UI 立即响应
2. **调用 API**：异步调用后端 API
3. **失败回滚**：如果 API 调用失败，自动回滚缓存状态
4. **触发事件**：触发 `error` 事件，通知 UI 显示错误消息

```javascript
// 示例：处理错误
favoriteManager.on('error', ({ operation, imageId, error }) => {
    // 显示用户友好的错误消息
    const messages = {
        addFavorite: '添加收藏失败',
        removeFavorite: '取消收藏失败',
        getFavorites: '加载收藏列表失败'
    };
    
    showToast(`${messages[operation]}: ${error}`, 'error');
});
```

## 注意事项

1. **缓存一致性**：缓存仅在客户端有效，刷新页面后需要重新加载
2. **并发操作**：多次快速点击收藏按钮可能导致状态不一致，建议添加防抖或禁用按钮
3. **网络错误**：网络错误会自动回滚状态，但需要向用户显示错误消息
4. **内存管理**：不再使用时应调用 `removeAllListeners()` 清理事件监听器

## 测试

运行单元测试：

```bash
npm test -- tests/favorite-manager.test.js
```

测试覆盖率：

```bash
npm test -- tests/favorite-manager.test.js --coverage
```

## 许可证

MIT

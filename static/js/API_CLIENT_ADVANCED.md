# API Client 高级功能文档

## 概述

`APIClient` 类已扩展，新增了收藏功能、批量操作、错误处理和重试逻辑。

## 新增功能

### 1. 收藏 API

#### `addFavorite(imageId)`
添加图片到收藏

**参数:**
- `imageId` (number): 图片 ID

**返回:** Promise<Object> - 收藏结果

**示例:**
```javascript
try {
    const result = await apiClient.addFavorite(123);
    console.log('收藏成功:', result);
} catch (error) {
    console.error('收藏失败:', error.message);
}
```

#### `removeFavorite(imageId)`
从收藏中移除图片

**参数:**
- `imageId` (number): 图片 ID

**返回:** Promise<Object> - 移除结果

**示例:**
```javascript
try {
    const result = await apiClient.removeFavorite(123);
    console.log('取消收藏成功:', result);
} catch (error) {
    console.error('取消收藏失败:', error.message);
}
```

#### `getFavorites(page, pageSize)`
获取收藏图片列表

**参数:**
- `page` (number, 可选): 页码，默认 1
- `pageSize` (number, 可选): 每页数量，默认 50

**返回:** Promise<Object> - 收藏图片列表

**示例:**
```javascript
try {
    const result = await apiClient.getFavorites(1, 20);
    console.log('收藏列表:', result.data);
    console.log('总数:', result.total);
} catch (error) {
    console.error('获取收藏列表失败:', error.message);
}
```

### 2. 批量操作 API

#### `batchDelete(imageIds)`
批量删除图片

**参数:**
- `imageIds` (number[]): 图片 ID 列表

**返回:** Promise<Object> - 批量删除结果
```javascript
{
    success: [1, 2, 3],  // 成功删除的图片 ID
    failed: [            // 失败的图片 ID 和原因
        { id: 4, reason: '图片不存在' }
    ],
    total: 4
}
```

**示例:**
```javascript
try {
    const result = await apiClient.batchDelete([1, 2, 3, 4]);
    console.log(`成功删除 ${result.success.length} 张图片`);
    if (result.failed.length > 0) {
        console.warn(`${result.failed.length} 张图片删除失败`);
    }
} catch (error) {
    console.error('批量删除失败:', error.message);
}
```

#### `batchCopy(imageIds, targetAlbumId)`
批量复制图片到目标相册

**参数:**
- `imageIds` (number[]): 图片 ID 列表
- `targetAlbumId` (number): 目标相册 ID

**返回:** Promise<Object> - 批量复制结果

**示例:**
```javascript
try {
    const result = await apiClient.batchCopy([1, 2, 3], 5);
    console.log(`成功复制 ${result.success.length} 张图片到相册 5`);
} catch (error) {
    console.error('批量复制失败:', error.message);
}
```

#### `batchMove(imageIds, targetAlbumId)`
批量移动图片到目标相册

**参数:**
- `imageIds` (number[]): 图片 ID 列表
- `targetAlbumId` (number): 目标相册 ID

**返回:** Promise<Object> - 批量移动结果

**示例:**
```javascript
try {
    const result = await apiClient.batchMove([1, 2, 3], 5);
    console.log(`成功移动 ${result.success.length} 张图片到相册 5`);
} catch (error) {
    console.error('批量移动失败:', error.message);
}
```

### 3. 错误处理和重试逻辑

#### 自动重试
API Client 现在支持自动重试失败的请求。

**默认配置:**
- `defaultTimeout`: 30000ms (30 秒)
- `maxRetries`: 3 次
- `retryDelay`: 1000ms (每次重试延迟递增)

**可重试的错误:**
- 网络错误 (网络连接失败)
- 超时错误 (请求超时)
- HTTP 状态码: 408, 429, 500, 502, 503, 504

**自定义重试配置:**
```javascript
// 自定义超时和重试次数
const result = await apiClient.request('GET', '/images', null, null, {
    timeout: 10000,      // 10 秒超时
    retries: 2,          // 最多重试 2 次
    retryOn: [500, 503]  // 只在这些状态码时重试
});
```

#### 错误对象属性
```javascript
try {
    await apiClient.addFavorite(123);
} catch (error) {
    console.log(error.message);        // 错误消息
    console.log(error.status);         // HTTP 状态码
    console.log(error.isTimeout);      // 是否超时
    console.log(error.isNetworkError); // 是否网络错误
    console.log(error.response);       // 原始响应数据
}
```

### 4. 请求超时处理

所有请求都支持超时控制，超时后会自动取消请求。

**示例:**
```javascript
// 使用短超时
try {
    const result = await apiClient.request('GET', '/images', null, null, {
        timeout: 5000,  // 5 秒超时
        retries: 0      // 不重试
    });
} catch (error) {
    if (error.isTimeout) {
        console.log('请求超时');
    }
}
```

### 5. 配置管理

#### 修改全局配置
```javascript
// 修改默认超时时间
apiClient.defaultTimeout = 60000; // 60 秒

// 修改最大重试次数
apiClient.maxRetries = 5;

// 修改重试延迟
apiClient.retryDelay = 2000; // 2 秒
```

## 完整示例

### 收藏功能完整流程
```javascript
// 1. 添加收藏
await apiClient.addFavorite(123);

// 2. 获取收藏列表
const favorites = await apiClient.getFavorites();
console.log('收藏的图片:', favorites.data);

// 3. 移除收藏
await apiClient.removeFavorite(123);
```

### 批量操作完整流程
```javascript
// 1. 选择多张图片
const selectedImageIds = [1, 2, 3, 4, 5];

// 2. 批量复制到相册 10
const copyResult = await apiClient.batchCopy(selectedImageIds, 10);
console.log(`成功: ${copyResult.success.length}, 失败: ${copyResult.failed.length}`);

// 3. 处理部分失败
if (copyResult.failed.length > 0) {
    console.log('失败的图片:', copyResult.failed);
    // 可以选择重试失败的图片
    const failedIds = copyResult.failed.map(f => f.id);
    await apiClient.batchCopy(failedIds, 10);
}
```

### 错误处理最佳实践
```javascript
async function safeApiCall() {
    try {
        const result = await apiClient.addFavorite(123);
        return { success: true, data: result };
    } catch (error) {
        // 根据错误类型处理
        if (error.isTimeout) {
            return { success: false, error: '请求超时，请稍后重试' };
        } else if (error.isNetworkError) {
            return { success: false, error: '网络连接失败，请检查网络' };
        } else if (error.status === 404) {
            return { success: false, error: '图片不存在' };
        } else {
            return { success: false, error: error.message };
        }
    }
}
```

## 测试

使用测试页面验证功能：
```
static/test/test-api-client-advanced.html
```

测试页面包含：
- 收藏功能测试
- 批量操作测试
- 错误处理和重试测试
- 配置管理

## API 端点映射

| 方法 | 端点 | HTTP 方法 |
|------|------|-----------|
| `addFavorite(imageId)` | `/api/images/{imageId}/favorite` | POST |
| `removeFavorite(imageId)` | `/api/images/{imageId}/favorite` | DELETE |
| `getFavorites(page, pageSize)` | `/api/images/favorites` | GET |
| `batchDelete(imageIds)` | `/api/images/batch/delete` | POST |
| `batchCopy(imageIds, targetAlbumId)` | `/api/images/batch/copy` | POST |
| `batchMove(imageIds, targetAlbumId)` | `/api/images/batch/move` | POST |

## 注意事项

1. **批量操作限制**: 单次批量操作最多支持 100 张图片
2. **重试策略**: 重试延迟会递增（第 1 次重试延迟 1 秒，第 2 次 2 秒，第 3 次 3 秒）
3. **超时时间**: 根据操作类型调整超时时间，批量操作建议使用更长的超时
4. **错误处理**: 始终使用 try-catch 处理 API 调用
5. **部分失败**: 批量操作可能部分成功，需要检查 `failed` 数组

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

需要支持：
- `fetch` API
- `AbortController`
- `Promise`
- ES6 语法

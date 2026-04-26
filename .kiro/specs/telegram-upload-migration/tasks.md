# 任务列表 - Telegram 上传迁移

## 任务概览

本 spec 将实现从 ImgBB 到 Telegram Bot 的图片上传迁移，采用策略模式支持多后端架构。

**总计**：8 个阶段，10 个主要任务，42 个子任务

**预估工作量**：25-35 小时

---

## 阶段 1: 基础设施搭建

### 任务 1: 创建 Telegram Bot 客户端

**目标**：实现 `TelegramClient` 类，提供异步图片上传功能

- [x] 1.1 创建 `app/utils/telegram_client.py` 文件
- [x] 1.2 实现 `TelegramClient` 类的基本结构（`__init__`、配置参数）
- [x] 1.3 实现 `upload_photo()` 方法（使用 `sendPhoto` API）
- [x] 1.4 实现 `get_file_url()` 方法（获取文件下载链接）
- [x] 1.5 添加错误处理和日志记录

**依赖**：无

**预估时间**：3-4 小时

---

### 任务 2: 实现速率限制器

**目标**：实现令牌桶算法的速率限制器，控制 Telegram API 调用频率

- [x] 2.1 创建 `app/utils/rate_limiter.py` 文件
- [x] 2.2 实现 `RateLimiter` 类（令牌桶算法）
- [x] 2.3 实现 `acquire()` 方法（异步获取令牌）
- [x] 2.4 配置速率限制为 30 req/s
- [x] 2.5 在 `TelegramClient` 中集成速率限制器

**依赖**：任务 1

**预估时间**：2-3 小时

---

### 任务 3: 定义自定义异常类

**目标**：创建 Telegram 相关的异常类，便于错误处理

- [x] 3.1 创建 `app/utils/telegram_exceptions.py` 文件
- [x] 3.2 定义 `TelegramAPIError` 异常类
- [x] 3.3 定义 `TelegramRateLimitError` 异常类
- [x] 3.4 定义 `TelegramUploadError` 异常类
- [x] 3.5 在 `TelegramClient` 中使用自定义异常

**依赖**：任务 1

**预估时间**：1-2 小时

---

## 阶段 2: 数据库迁移

### 任务 4: 扩展数据库模型

**目标**：在 `Image` 模型中添加 `upload_backend` 和 `telegram_file_id` 字段

- [x] 4.1 修改 `app/models.py`，在 `Image` 类中添加 `upload_backend` 字段（String，默认 "imgbb"）
- [x] 4.2 添加 `telegram_file_id` 字段（String，可选）
- [x] 4.3 添加 `telegram_chat_id` 字段（String，可选）
- [x] 4.4 更新 `to_dict()` 方法，包含新字段
- [x] 4.5 为新字段添加索引（`upload_backend`）

**依赖**：无

**预估时间**：1-2 小时

---

### 任务 5: 创建数据库迁移脚本

**目标**：创建 Alembic 迁移脚本，安全地更新现有数据库

- [x] 5.1 安装 Alembic 依赖（`pip install alembic`）
- [x] 5.2 初始化 Alembic 配置（`alembic init alembic`）
- [x] 5.3 配置 `alembic.ini` 和 `alembic/env.py`
- [x] 5.4 生成迁移脚本（`alembic revision --autogenerate -m "add telegram fields"`）
- [x] 5.5 测试迁移脚本（`alembic upgrade head`）

**依赖**：任务 4

**预估时间**：2-3 小时

---

## 阶段 3: 上传服务重构

### 任务 6: 重构 UploadService 为策略模式

**目标**：将 `UploadService` 重构为支持多后端的策略模式架构

- [x] 6.1 创建 `app/services/upload_backends/` 目录
- [x] 6.2 创建 `base_backend.py`，定义 `BaseUploadBackend` 抽象类
- [x] 6.3 创建 `imgbb_backend.py`，实现 `ImgBBBackend` 类（迁移现有逻辑）
- [x] 6.4 创建 `telegram_backend.py`，实现 `TelegramBackend` 类
- [x] 6.5 修改 `UploadService`，添加 `backend` 参数和后端选择逻辑
- [x] 6.6 更新 `upload_single_image()` 方法，支持后端选择
- [x] 6.7 更新 `upload_batch_images()` 方法，支持后端选择

**依赖**：任务 1, 任务 2, 任务 3, 任务 4

**预估时间**：4-5 小时

---

## 阶段 4: 配置管理 API

### 任务 7: 创建 Telegram 配置端点

**目标**：实现 Telegram Bot Token 和 Chat ID 的配置管理 API

- [-] 7.1 创建 `app/routers/config.py` 文件
- [~] 7.2 实现 `GET /api/config/telegram` 端点（获取配置状态，不返回敏感信息）
- [~] 7.3 实现 `POST /api/config/telegram` 端点（保存配置到 `.env` 文件）
- [~] 7.4 实现 `DELETE /api/config/telegram` 端点（清除配置）
- [~] 7.5 实现 `POST /api/config/telegram/test` 端点（测试连接）
- [~] 7.6 在 `app/main.py` 中注册路由

**依赖**：任务 1

**预估时间**：3-4 小时

---

## 阶段 5: 前端界面更新

### 任务 8: 更新设置页面

**目标**：在 `settings.html` 中添加 Telegram 配置界面

- [~] 8.1 添加 Telegram 配置区域（Bot Token、Chat ID 输入框）
- [~] 8.2 实现"保存配置"按钮和 API 调用
- [~] 8.3 实现"测试连接"按钮和 API 调用
- [~] 8.4 实现"清除配置"按钮和 API 调用
- [~] 8.5 添加配置状态显示（已配置/未配置）
- [~] 8.6 添加错误提示和成功提示

**依赖**：任务 7

**预估时间**：2-3 小时

---

### 任务 9: 更新上传页面

**目标**：在上传页面添加后端选择功能

- [~] 9.1 修改 `static/upload-folder.html`，添加后端选择下拉菜单
- [~] 9.2 添加 ImgBB 和 Telegram 选项
- [~] 9.3 根据配置状态动态启用/禁用 Telegram 选项
- [~] 9.4 更新上传 API 调用，传递 `backend` 参数
- [~] 9.5 更新上传进度显示，显示当前使用的后端

**依赖**：任务 7, 任务 8

**预估时间**：2-3 小时

---

## 阶段 6: 上传 API 更新

### 任务 10: 更新上传 API 端点

**目标**：修改上传 API，支持 `backend` 参数

- [~] 10.1 修改 `app/routers/upload.py`，在上传端点中添加 `backend` 参数（默认 "imgbb"）
- [~] 10.2 根据 `backend` 参数选择上传后端
- [~] 10.3 更新单张上传端点（`POST /api/upload/single`）
- [~] 10.4 更新批量上传端点（`POST /api/upload/batch`）
- [~] 10.5 更新文件夹上传端点（`POST /api/upload/folder`）
- [~] 10.6 添加后端验证逻辑（检查配置是否完整）

**依赖**：任务 6, 任务 7

**预估时间**：3-4 小时

---

## 阶段 7: 依赖和环境

### 任务 11: 更新依赖配置

**目标**：更新 `requirements.txt` 和环境配置

- [~] 11.1 在 `requirements.txt` 中添加 `python-telegram-bot>=20.0`
- [~] 11.2 在 `requirements.txt` 中添加 `alembic>=1.12.0`
- [~] 11.3 更新 `.env.example`，添加 Telegram 配置示例
- [~] 11.4 更新 `README.md`，添加 Telegram 配置说明
- [~] 11.5 更新 Docker 配置（如果使用）

**依赖**：任务 1, 任务 5

**预估时间**：1-2 小时

---

## 阶段 8: 测试和文档

### 任务 12: 编写单元测试

**目标**：为新功能编写单元测试

- [~] 12.1 创建 `tests/test_telegram_client.py`，测试 `TelegramClient`
- [~] 12.2 创建 `tests/test_rate_limiter.py`，测试 `RateLimiter`
- [~] 12.3 创建 `tests/test_upload_backends.py`，测试后端策略
- [~] 12.4 创建 `tests/test_config_api.py`，测试配置 API
- [~] 12.5 运行所有测试，确保通过

**依赖**：任务 1-10

**预估时间**：4-5 小时

---

### 任务 13: 编写集成测试

**目标**：编写端到端集成测试

- [~] 13.1 创建 `tests/integration/test_telegram_upload.py`
- [~] 13.2 测试完整的 Telegram 上传流程
- [~] 13.3 测试后端切换功能
- [~] 13.4 测试错误处理和重试机制
- [~] 13.5 测试速率限制功能

**依赖**：任务 12

**预估时间**：3-4 小时

---

### 任务 14: 更新文档

**目标**：完善项目文档

- [~] 14.1 更新 `README.md`，添加 Telegram 功能说明
- [~] 14.2 创建 `docs/TELEGRAM_SETUP.md`，详细说明 Telegram Bot 配置步骤
- [~] 14.3 更新 API 文档，添加新端点说明
- [~] 14.4 添加架构图，展示多后端设计
- [ ] 14.5 添加故障排查指南

**依赖**：任务 1-13

**预估时间**：2-3 小时

---

## 任务依赖关系


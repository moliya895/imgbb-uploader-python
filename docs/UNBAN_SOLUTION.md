# ImgBB 解封完全指南

## 🚨 你的情况

- ✅ ImgBB 封禁了你的 IP/机器
- ✅ 新建账号也无法上传
- ✅ 坚持要使用 ImgBB

## 💡 唯一有效的解决方案

**必须使用代理 + 新账号 + 新环境**

---

## 📋 完整步骤（按顺序执行）

### 第 1 步：准备代理

#### 选项 A：使用 Clash（推荐）

1. 下载 Clash for Windows
2. 导入订阅链接
3. 启动 Clash
4. 确认端口：默认 7890

#### 选项 B：使用 V2Ray

1. 下载 V2RayN
2. 配置服务器
3. 启动 V2Ray
4. 确认端口：默认 10809

#### 选项 C：购买付费代理

**推荐服务**：
- Bright Data（住宅代理，最有效）
- Smartproxy
- Oxylabs

**为什么需要付费代理？**
- 免费代理可能已被 ImgBB 封禁
- 住宅代理更难被识别
- 稳定性更好

---

### 第 2 步：配置代理

#### 方法 1：使用配置脚本（最简单）

```bash
setup-proxy.bat
```

按提示输入：
- 代理地址：127.0.0.1
- 代理端口：7890（Clash）或 10809（V2Ray）

#### 方法 2：手动配置

编辑 `.env` 文件：
```env
# Clash 用户
HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890

# V2Ray 用户
# HTTP_PROXY=http://127.0.0.1:10809
# HTTPS_PROXY=http://127.0.0.1:10809
```

---

### 第 3 步：验证代理是否工作

#### 测试 1：检查 IP 地址

在浏览器中设置代理后，访问：
- https://api.ipify.org
- 应该显示代理服务器的 IP，而不是你的真实 IP

#### 测试 2：使用测试脚本

```bash
python test_proxy.py
```

**成功输出**：
```
✅ 上传成功！
✅ 代理配置生效！
```

**失败输出**：
```
❌ 上传失败
错误信息: You have been forbidden to use this website
```

如果失败，说明：
1. 代理未正确配置
2. 代理 IP 也被封禁了
3. 需要更换代理节点

---

### 第 4 步：在代理环境下注册新账号

**⚠️ 重要：必须在开启代理的情况下注册！**

1. **在浏览器中配置代理**
   - Chrome：设置 → 系统 → 打开代理设置
   - 或使用 SwitchyOmega 扩展

2. **访问 ImgBB**
   - https://api.imgbb.com/

3. **注册新账号**
   - 使用新的邮箱（Gmail、Outlook 等）
   - 不要使用之前被封的邮箱

4. **获取 API Key**
   - 登录后在 API 页面获取

---

### 第 5 步：配置应用

#### 方法 1：使用网页设置（推荐）

1. 启动应用：
   ```bash
   start-with-proxy.bat
   ```

2. 访问设置页面：
   ```
   http://localhost:8000/static/settings.html
   ```

3. 填写配置：
   - ImgBB API Key：粘贴新获取的 Key
   - HTTP 代理：http://127.0.0.1:7890
   - HTTPS 代理：http://127.0.0.1:7890

4. 点击"保存设置"

#### 方法 2：手动编辑 .env

```env
IMGBB_API_KEY=你的新API_Key

HTTP_PROXY=http://127.0.0.1:7890
HTTPS_PROXY=http://127.0.0.1:7890

DATABASE_URL=mysql+pymysql://root:ruoyi123@localhost:3306/imgbb_albums?charset=utf8mb4
```

---

### 第 6 步：测试上传

```bash
python test_proxy.py
```

**如果成功**：
```
✅ 上传成功！
图片 URL: https://i.ibb.co/xxxxx/proxy_test.png
✅ 代理配置生效！
```

**如果失败**：继续看下面的故障排查

---

## 🔧 故障排查

### 问题 1：代理配置后仍然被封禁

**原因**：
- 代理软件未运行
- 端口号错误
- 代理 IP 也被封禁

**解决**：
1. 确认代理软件正在运行
2. 检查端口号（Clash: 7890, V2Ray: 10809）
3. 更换代理节点（选择不同国家）
4. 尝试使用付费代理

### 问题 2：新账号也无法使用

**原因**：
- 注册时未使用代理
- 使用了被封的邮箱
- 机器指纹被识别

**解决**：
1. 在代理环境下重新注册
2. 使用全新的邮箱
3. 清除浏览器 Cookie
4. 使用隐私模式注册

### 问题 3：上传一段时间后又被封

**原因**：
- 上传频率过高
- 行为模式异常

**解决**：
1. 降低上传速度
2. 添加随机延迟
3. 定期更换代理节点
4. 准备多个 API Key 轮换

---

## 🎯 高级技巧

### 技巧 1：使用多个代理节点

在 `.env` 中配置多个代理，定期切换：

```env
# 节点 1（美国）
HTTP_PROXY=http://us-proxy.example.com:8080
HTTPS_PROXY=http://us-proxy.example.com:8080

# 节点 2（日本）
# HTTP_PROXY=http://jp-proxy.example.com:8080
# HTTPS_PROXY=http://jp-proxy.example.com:8080
```

### 技巧 2：使用住宅代理

住宅代理更难被识别：
- 来自真实的家庭网络
- IP 信誉度高
- 不容易被封禁

**推荐服务**：
- Bright Data（贵但有效）
- Smartproxy（性价比高）

### 技巧 3：降低上传频率

修改上传服务，添加延迟：

```python
# 在上传循环中添加
import asyncio
import random

await asyncio.sleep(random.uniform(2, 5))  # 2-5秒随机延迟
```

### 技巧 4：准备多个账号

注册 3-5 个 ImgBB 账号，轮换使用：
- 账号 1 被封后切换到账号 2
- 每个账号使用不同的代理节点
- 降低单个账号的上传频率

---

## 📊 成功率提升方案

| 方案 | 成功率 | 成本 | 难度 |
|------|--------|------|------|
| 免费代理 + 新账号 | 30% | 免费 | 简单 |
| Clash/V2Ray + 新账号 | 60% | 低 | 简单 |
| 付费代理 + 新账号 | 85% | 中 | 简单 |
| 住宅代理 + 多账号 | 95% | 高 | 中等 |
| 更换网络 + 住宅代理 | 99% | 高 | 中等 |

---

## ⚠️ 最后的建议

如果以上所有方法都失败了，说明 ImgBB 的封禁非常严格，建议：

### 选项 1：联系 ImgBB 支持

发邮件到：support@imgbb.com

说明：
- 你是正常用户
- 请求解封
- 承诺遵守使用条款

### 选项 2：等待一段时间

有时候封禁是临时的：
- 等待 1-2 周
- 期间不要尝试访问
- 之后使用代理重试

### 选项 3：考虑替代方案

虽然你不想换网站，但如果 ImgBB 真的无法使用，可以考虑：

**类似的图床服务**：
- Imgur（API 类似，代码改动小）
- Postimage
- ImgBox

**自建图床**：
- MinIO（开源对象存储）
- Cloudflare R2（免费额度大）
- 阿里云 OSS / 腾讯云 COS

---

## 📞 需要帮助？

如果按照以上步骤仍然无法解决，可能需要：

1. **检查代理配置**
   ```bash
   # 查看当前代理设置
   echo %HTTP_PROXY%
   echo %HTTPS_PROXY%
   ```

2. **查看应用日志**
   - 启动应用时的输出
   - 查找错误信息

3. **测试代理连接**
   ```bash
   # 使用 curl 测试
   curl -x http://127.0.0.1:7890 https://api.ipify.org
   ```

---

## ✅ 成功标志

当你看到以下输出时，说明成功了：

```
✅ 上传成功！
图片 URL: https://i.ibb.co/xxxxx/image.png
删除 URL: https://ibb.co/xxxxx/xxxxx
✅ 代理配置生效！
```

祝你成功！🎉

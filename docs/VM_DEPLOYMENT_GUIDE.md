# 虚拟机（VM）部署指南

## 🎯 为什么使用虚拟机？

使用虚拟机的优势：
- ✅ **完全隔离**：全新的环境，ImgBB 无法识别
- ✅ **干净的指纹**：全新的机器码和设备指纹
- ✅ **易于重置**：如果被封禁，可以快速创建新 VM
- ✅ **多账号管理**：每个 VM 使用不同的账号

---

## 📋 准备工作

### 1. 选择虚拟机软件

推荐使用：
- **VMware Workstation**（功能强大，推荐）
- **VirtualBox**（免费开源）
- **Hyper-V**（Windows 自带）

### 2. 选择操作系统

推荐使用：
- **Windows 10/11**（如果你熟悉 Windows）
- **Ubuntu 22.04 LTS**（轻量级，推荐）
- **Debian 12**（稳定）

---

## 🚀 方案 1：Windows VM 部署

### 步骤 1：创建 Windows VM

1. 下载 Windows 10/11 ISO
2. 在 VMware/VirtualBox 中创建新虚拟机
3. 配置：
   - 内存：4GB+
   - 硬盘：40GB+
   - 网络：NAT 或桥接模式

### 步骤 2：安装必要软件

在 VM 中安装：
```
1. Python 3.8+
   下载：https://www.python.org/downloads/

2. Git（可选）
   下载：https://git-scm.com/

3. 代理软件（Clash/V2Ray）
   根据你的需求选择
```

### 步骤 3：复制项目到 VM

**方法 1：使用共享文件夹**
- VMware：设置 → 选项 → 共享文件夹
- VirtualBox：设备 → 共享文件夹

**方法 2：使用 Git**
```bash
git clone <你的仓库地址>
cd imgbb-uploader-python
```

**方法 3：直接复制**
- 将项目文件夹压缩
- 通过网络或 USB 传输到 VM

### 步骤 4：在 VM 中启动

```bash
# 1. 快速设置
quick-setup.bat

# 2. 启动应用
start-enhanced.bat
```

### 步骤 5：从宿主机访问

在宿主机浏览器中访问：
```
http://<VM的IP地址>:8000/static/gallery.html
```

查看 VM IP 地址：
```bash
ipconfig
```

---

## 🚀 方案 2：Ubuntu VM 部署（推荐）

### 步骤 1：创建 Ubuntu VM

1. 下载 Ubuntu 22.04 LTS ISO
2. 创建虚拟机（4GB 内存，40GB 硬盘）
3. 安装 Ubuntu

### 步骤 2：安装依赖

```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装 Python 和依赖
sudo apt install -y python3 python3-pip python3-venv git

# 安装图片处理库
sudo apt install -y libjpeg-dev zlib1g-dev libpng-dev

# 安装 MySQL（可选）
sudo apt install -y mysql-server
```

### 步骤 3：复制项目

```bash
# 方法 1：使用 Git
git clone <你的仓库地址>
cd imgbb-uploader-python

# 方法 2：使用 scp 从宿主机复制
# 在宿主机执行：
# scp -r imgbb-uploader-python user@vm-ip:/home/user/
```

### 步骤 4：设置项目

```bash
# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置 .env
cp .env.example .env
nano .env  # 编辑配置
```

### 步骤 5：启动应用

```bash
# 启动应用
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 步骤 6：从宿主机访问

在宿主机浏览器中访问：
```
http://<VM的IP地址>:8000/static/gallery.html
```

查看 VM IP 地址：
```bash
ip addr show
```

---

## 🔧 网络配置

### 模式 1：NAT 模式（推荐）

**优点**：
- VM 可以访问外网
- 宿主机可以访问 VM（需要端口转发）

**配置端口转发**：

**VMware**：
1. 编辑 → 虚拟网络编辑器
2. 选择 NAT 网络
3. NAT 设置 → 添加端口转发
4. 主机端口：8000 → 虚拟机 IP：8000

**VirtualBox**：
1. 设置 → 网络 → 高级 → 端口转发
2. 添加规则：主机端口 8000 → 虚拟机端口 8000

然后访问：`http://localhost:8000`

### 模式 2：桥接模式

**优点**：
- VM 获得独立 IP
- 直接访问，无需端口转发

**配置**：
1. 虚拟机设置 → 网络 → 桥接模式
2. VM 会获得局域网 IP（如 192.168.1.100）
3. 直接访问：`http://192.168.1.100:8000`

---

## 🎯 VM 中的代理配置

### 方案 1：VM 内安装代理软件

在 VM 中安装 Clash/V2Ray，然后：

```bash
# Windows VM
setup-proxy.bat

# Linux VM
export HTTP_PROXY=http://127.0.0.1:7890
export HTTPS_PROXY=http://127.0.0.1:7890
```

### 方案 2：使用宿主机代理

**步骤 1：配置宿主机代理允许局域网访问**

Clash 配置：
```yaml
allow-lan: true
bind-address: "*"
```

**步骤 2：在 VM 中配置代理**

```bash
# Windows VM - 编辑 .env
HTTP_PROXY=http://192.168.1.1:7890
HTTPS_PROXY=http://192.168.1.1:7890

# Linux VM
export HTTP_PROXY=http://192.168.1.1:7890
export HTTPS_PROXY=http://192.168.1.1:7890
```

（192.168.1.1 是宿主机 IP）

---

## 🔐 最佳实践：完全隔离方案

### 方案：全新 VM + 手机热点 + 代理

这是成功率最高的方案（99%）：

1. **创建全新 VM**
   - 使用全新的 Windows/Ubuntu 安装
   - 不要从旧 VM 克隆

2. **使用手机热点**
   - 宿主机连接手机热点
   - VM 通过宿主机上网
   - 获得干净的移动网络 IP

3. **在 VM 中配置代理**
   - 使用宿主机的代理
   - 或在 VM 中安装代理软件

4. **注册新账号**
   - 在 VM 的浏览器中注册
   - 使用新的邮箱
   - 获取新的 API Key

5. **启动应用**
   ```bash
   start-enhanced.bat
   ```

---

## 📊 VM 配置推荐

### 最小配置
- CPU：2 核
- 内存：2GB
- 硬盘：20GB
- 网络：NAT

### 推荐配置
- CPU：4 核
- 内存：4GB
- 硬盘：40GB
- 网络：桥接

### 高性能配置
- CPU：4 核
- 内存：8GB
- 硬盘：60GB
- 网络：桥接
- 启用 3D 加速

---

## 🛠️ 快速部署脚本

### Windows VM 一键部署

创建 `vm-setup.bat`：

```batch
@echo off
echo ========================================
echo ImgBB Gallery - VM 快速部署
echo ========================================
echo.

REM 检查 Python
python --version
if errorlevel 1 (
    echo 请先安装 Python: https://www.python.org/downloads/
    pause
    exit /b 1
)

REM 创建虚拟环境
python -m venv venv
call venv\Scripts\activate.bat

REM 安装依赖
pip install -r requirements.txt

REM 配置
if not exist .env (
    copy .env.example .env
    echo 请编辑 .env 文件配置 API Key
    notepad .env
)

REM 启动
start-enhanced.bat
```

### Linux VM 一键部署

创建 `vm-setup.sh`：

```bash
#!/bin/bash
echo "========================================"
echo "ImgBB Gallery - VM 快速部署"
echo "========================================"
echo

# 安装系统依赖
sudo apt update
sudo apt install -y python3 python3-pip python3-venv
sudo apt install -y libjpeg-dev zlib1g-dev libpng-dev

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装 Python 依赖
pip install -r requirements.txt

# 配置
if [ ! -f .env ]; then
    cp .env.example .env
    echo "请编辑 .env 文件配置 API Key"
    nano .env
fi

# 启动
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 🆘 常见问题

### Q1: 宿主机无法访问 VM 中的应用

**解决方法**：
1. 检查 VM 网络模式（使用桥接或配置 NAT 端口转发）
2. 检查 VM 防火墙
3. 确认应用监听 `0.0.0.0` 而不是 `127.0.0.1`

### Q2: VM 中无法访问外网

**解决方法**：
1. 检查 VM 网络设置
2. 确认宿主机网络正常
3. 尝试重启 VM 网络服务

### Q3: 代理不生效

**解决方法**：
1. 确认代理软件允许局域网访问
2. 使用正确的宿主机 IP
3. 检查防火墙设置

---

## ✅ 部署检查清单

- [ ] VM 已创建并安装操作系统
- [ ] Python 已安装
- [ ] 项目文件已复制到 VM
- [ ] 依赖已安装（包括 Pillow）
- [ ] .env 已配置（API Key、代理）
- [ ] 网络配置正确（可以从宿主机访问）
- [ ] 代理已配置（如果需要）
- [ ] 应用已启动
- [ ] 可以从宿主机浏览器访问

---

## 🎉 成功标志

当你在宿主机浏览器中访问 `http://<VM-IP>:8000/static/gallery.html` 并看到相册页面时，说明部署成功！

---

## 💡 高级技巧

### 技巧 1：创建 VM 快照

在配置完成后创建快照，如果被封禁可以快速恢复：
1. VMware：虚拟机 → 快照 → 拍摄快照
2. VirtualBox：机器 → 生成备份点

### 技巧 2：使用多个 VM

创建多个 VM，每个使用不同的账号：
- VM1：账号 A
- VM2：账号 B
- VM3：账号 C

轮换使用，降低封禁风险。

### 技巧 3：自动化部署

使用 Vagrant 自动化 VM 创建和配置：
```ruby
Vagrant.configure("2") do |config|
  config.vm.box = "ubuntu/jammy64"
  config.vm.network "forwarded_port", guest: 8000, host: 8000
  config.vm.provision "shell", path: "vm-setup.sh"
end
```

---

## 📞 需要帮助？

查看其他文档：
- `START_HERE.md` - 快速开始
- `ULTIMATE_UNBAN_GUIDE.md` - 解封指南
- `DOCKER_GUIDE.md` - Docker 部署

祝你在 VM 中成功运行！🚀

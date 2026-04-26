#!/bin/bash

echo "========================================"
echo "ImgBB Gallery - VM 快速部署（Linux）"
echo "========================================"
echo
echo "此脚本适用于 Ubuntu/Debian 虚拟机"
echo
echo "========================================"
echo

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 步骤 1：检查系统
echo "【步骤 1/6】检查系统环境"
echo "----------------------------------------"
if [ -f /etc/os-release ]; then
    . /etc/os-release
    echo "操作系统: $NAME $VERSION"
else
    echo "无法识别操作系统"
fi
echo

# 步骤 2：安装系统依赖
echo "【步骤 2/6】安装系统依赖"
echo "----------------------------------------"
echo "更新软件包列表..."
sudo apt update -qq

echo "安装 Python 和开发工具..."
sudo apt install -y python3 python3-pip python3-venv git curl

echo "安装图片处理库..."
sudo apt install -y libjpeg-dev zlib1g-dev libpng-dev

echo -e "${GREEN}✅ 系统依赖安装完成${NC}"
echo

# 步骤 3：创建虚拟环境
echo "【步骤 3/6】创建 Python 虚拟环境"
echo "----------------------------------------"
if [ ! -d "venv" ]; then
    echo "创建虚拟环境..."
    python3 -m venv venv
    echo -e "${GREEN}✅ 虚拟环境创建完成${NC}"
else
    echo -e "${GREEN}✅ 虚拟环境已存在${NC}"
fi
echo

# 步骤 4：安装 Python 依赖
echo "【步骤 4/6】安装 Python 依赖"
echo "----------------------------------------"
source venv/bin/activate
echo "升级 pip..."
pip install --upgrade pip -q
echo "安装项目依赖..."
pip install -q -r requirements.txt
echo -e "${GREEN}✅ Python 依赖安装完成${NC}"
echo

# 步骤 5：配置环境
echo "【步骤 5/6】配置环境变量"
echo "----------------------------------------"
if [ ! -f .env ]; then
    echo "创建 .env 配置文件..."
    cp .env.example .env
    echo -e "${GREEN}✅ .env 文件已创建${NC}"
    echo
    echo -e "${YELLOW}⚠️  请配置以下内容：${NC}"
    echo "  1. IMGBB_API_KEY（必需）"
    echo "  2. HTTP_PROXY 和 HTTPS_PROXY（如果需要代理）"
    echo
    read -p "是否现在编辑 .env 文件？(y/n): " EDIT_ENV
    if [ "$EDIT_ENV" = "y" ] || [ "$EDIT_ENV" = "Y" ]; then
        nano .env
    fi
else
    echo -e "${GREEN}✅ .env 文件已存在${NC}"
fi
echo

# 步骤 6：网络配置
echo "【步骤 6/6】网络配置检查"
echo "----------------------------------------"
echo
echo "当前 VM IP 地址："
ip addr show | grep "inet " | grep -v "127.0.0.1" | awk '{print $2}' | cut -d/ -f1
echo
echo "从宿主机访问此应用，请使用："
echo "  http://<VM的IP地址>:8000/static/gallery.html"
echo
echo "如果无法访问，请检查："
echo "  1. VM 网络模式（推荐使用桥接模式）"
echo "  2. 防火墙设置：sudo ufw allow 8000"
echo "  3. 应用是否监听 0.0.0.0"
echo

# 配置防火墙
read -p "是否配置防火墙允许 8000 端口？(y/n): " CONFIG_FW
if [ "$CONFIG_FW" = "y" ] || [ "$CONFIG_FW" = "Y" ]; then
    sudo ufw allow 8000
    echo -e "${GREEN}✅ 防火墙已配置${NC}"
fi
echo

echo "========================================"
echo -e "${GREEN}✅ VM 部署配置完成！${NC}"
echo "========================================"
echo
echo "下一步："
echo "  1. 确保已配置 .env 文件"
echo "  2. 启动应用："
echo "     source venv/bin/activate"
echo "     uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
echo "  3. 从宿主机浏览器访问应用"
echo
echo "或使用后台运行："
echo "  nohup uvicorn app.main:app --host 0.0.0.0 --port 8000 > app.log 2>&1 &"
echo
echo "查看完整指南："
echo "  cat VM_DEPLOYMENT_GUIDE.md"
echo

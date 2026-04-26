#!/bin/bash

# Docker 管理脚本 - 安全操作 imgbb-gallery 项目

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.yml"
CONTAINER_NAME="imgbb-gallery-app"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 显示帮助信息
show_help() {
    echo "Docker 管理脚本 - imgbb-gallery 项目"
    echo ""
    echo "用法: ./docker-manage.sh [命令]"
    echo ""
    echo "命令:"
    echo "  start       启动容器"
    echo "  stop        停止容器"
    echo "  restart     重启容器"
    echo "  rebuild     重新构建并启动"
    echo "  logs        查看实时日志"
    echo "  status      查看容器状态"
    echo "  shell       进入容器 shell"
    echo "  clean       停止并删除容器"
    echo "  help        显示此帮助信息"
    echo ""
}

# 启动容器
start() {
    echo -e "${GREEN}启动容器...${NC}"
    docker-compose -f "$COMPOSE_FILE" up -d
    echo -e "${GREEN}✓ 容器已启动${NC}"
}

# 停止容器
stop() {
    echo -e "${YELLOW}停止容器...${NC}"
    docker-compose -f "$COMPOSE_FILE" stop
    echo -e "${YELLOW}✓ 容器已停止${NC}"
}

# 重启容器
restart() {
    echo -e "${YELLOW}重启容器...${NC}"
    docker-compose -f "$COMPOSE_FILE" restart
    echo -e "${GREEN}✓ 容器已重启${NC}"
}

# 重新构建并启动
rebuild() {
    echo -e "${YELLOW}停止并删除旧容器...${NC}"
    docker-compose -f "$COMPOSE_FILE" down
    
    echo -e "${GREEN}重新构建并启动...${NC}"
    docker-compose -f "$COMPOSE_FILE" up -d --build
    
    echo -e "${GREEN}✓ 容器已重新构建并启动${NC}"
    echo ""
    echo "查看日志: ./docker-manage.sh logs"
}

# 查看日志
logs() {
    echo -e "${GREEN}查看实时日志（Ctrl+C 退出）...${NC}"
    docker logs -f "$CONTAINER_NAME"
}

# 查看状态
status() {
    echo -e "${GREEN}容器状态:${NC}"
    docker-compose -f "$COMPOSE_FILE" ps
    echo ""
    echo -e "${GREEN}容器详细信息:${NC}"
    docker inspect "$CONTAINER_NAME" --format='容器名称: {{.Name}}
状态: {{.State.Status}}
运行中: {{.State.Running}}
启动时间: {{.State.StartedAt}}
IP 地址: {{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'
}

# 进入容器 shell
shell() {
    echo -e "${GREEN}进入容器 shell...${NC}"
    docker exec -it "$CONTAINER_NAME" bash
}

# 清理容器
clean() {
    echo -e "${RED}警告: 这将停止并删除容器！${NC}"
    read -p "确定要继续吗？(y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}停止并删除容器...${NC}"
        docker-compose -f "$COMPOSE_FILE" down
        echo -e "${GREEN}✓ 容器已删除${NC}"
    else
        echo -e "${YELLOW}操作已取消${NC}"
    fi
}

# 主逻辑
case "$1" in
    start)
        start
        ;;
    stop)
        stop
        ;;
    restart)
        restart
        ;;
    rebuild)
        rebuild
        ;;
    logs)
        logs
        ;;
    status)
        status
        ;;
    shell)
        shell
        ;;
    clean)
        clean
        ;;
    help|--help|-h|"")
        show_help
        ;;
    *)
        echo -e "${RED}错误: 未知命令 '$1'${NC}"
        echo ""
        show_help
        exit 1
        ;;
esac

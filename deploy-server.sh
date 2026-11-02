#!/usr/bin/env bash
# 在 192.168.3.56（懒猫微服）上执行：构建并启动 dumpsys 可视化 Web 服务。
# 注意：必须用 pg-docker（playground docker），不是系统默认的 docker。
set -euo pipefail
cd "$(dirname "$0")"

mkdir -p data/adb

pg-docker compose build
pg-docker compose up -d
pg-docker compose ps

echo
echo "服务地址：http://192.168.3.56:10055/"
echo "健康检查：curl -s http://127.0.0.1:10055/ping"
echo "设备列表：curl -s http://127.0.0.1:10055/devices"
echo "查看日志：pg-docker compose logs -f --tail=100"

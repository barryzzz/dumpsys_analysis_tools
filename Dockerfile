# 阶段 1：用 esbuild 把浏览器端 WebUSB ADB 模块打包成单文件 bundle
FROM node:20-bookworm-slim AS webbuild
WORKDIR /src
COPY webusb/package.json webusb/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY webusb/webusb-bridge.mjs ./
RUN npx esbuild webusb-bridge.mjs --bundle --minify \
      --format=iife --global-name=WebUsbAdb --target=es2022 \
      --outfile=webusb-bundle.js

FROM node:20-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive \
    ADB_BRIDGE_HOST=0.0.0.0 \
    ADB_BRIDGE_PORT=7788 \
    ADB_BRIDGE_NO_BROWSER=1

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl unzip \
 && rm -rf /var/lib/apt/lists/*

# 用官方 platform-tools：Debian 自带 adb 版本过旧，不支持 `adb pair`（Android 11+ 无线调试）
RUN curl -fsSL https://dl.google.com/android/repository/platform-tools-latest-linux.zip -o /tmp/pt.zip \
 && unzip -q /tmp/pt.zip -d /opt \
 && ln -sf /opt/platform-tools/adb /usr/local/bin/adb \
 && rm -f /tmp/pt.zip \
 && adb version

WORKDIR /app
COPY adb-bridge.js index.html bridge-commands.json ./
COPY --from=webbuild /src/webusb-bundle.js ./

EXPOSE 7788

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:7788/ping').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "adb-bridge.js"]

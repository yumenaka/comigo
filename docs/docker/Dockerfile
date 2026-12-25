# ============================================================================
# 多阶段构建 Dockerfile - Comigo 漫画/书籍浏览服务器
# ============================================================================
# 支持多平台构建: linux/amd64, linux/arm64, linux/arm/v7
# 使用方法：
#   docker build -t yumenaka/comigo:latest .
#   docker build --build-arg VERSION=v1.2.5 -t yumenaka/comigo:v1.2.5 .
# ============================================================================

# ============================================================================
# 第一阶段: 前端构建
# ============================================================================
FROM --platform=$BUILDPLATFORM alpine:3.25 AS frontend-builder

WORKDIR /build

# Bun 需要 libstdc++，Parcel 使用 Node.js 运行。
RUN apk add --no-cache curl unzip bash libstdc++ nodejs && \
    curl -fsSL https://bun.sh/install | bash && \
    ln -s /root/.bun/bin/bun /usr/local/bin/bun

# 复制前端相关文件
COPY package.json bun.lock* ./
COPY assets/ ./assets/
# Tailwind 需要 PostCSS 配置和模板源码才能生成页面样式。
COPY .postcssrc ./
COPY templ/ ./templ/

# 发布构建只生成优化后的 JS 和 CSS，构建上下文排除本机 assets/dist。
RUN bun install --frozen-lockfile && bun run build --no-source-maps

# ============================================================================
# 第二阶段: Go 构建
# ============================================================================
FROM --platform=$BUILDPLATFORM golang:1.27.5-alpine3.25 AS go-builder

# 构建参数：版本号
ARG VERSION
ARG TARGETOS
ARG TARGETARCH
ARG TARGETVARIANT

WORKDIR /build

# 安装构建依赖
RUN apk add --no-cache git make

# 复制 go.mod 和 go.sum，利用 Docker 缓存
COPY go.mod go.sum ./
RUN go mod download

# 复制源代码
COPY . .

# 从前端构建阶段复制构建产物
COPY --from=frontend-builder /build/assets/dist/ ./assets/dist/

# 构建本地阅读器 wasm，并复制与当前 Go 版本匹配的 wasm_exec.js。
# 这两个文件会通过 go:embed 打包进最终二进制，必须在 go build 前生成。
RUN mkdir -p assets/static/wasm && \
    CGO_ENABLED=0 GOOS=js GOARCH=wasm go build -trimpath -ldflags "-s -w" -o assets/static/wasm/archive.wasm ./cmd/archivewasm && \
    cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" assets/static/wasm/wasm_exec.js

# 生成 templ 模板文件
RUN go tool templ generate

# 编译 Go 程序
# -trimpath: 去掉源码绝对路径
# -ldflags: -s 去掉符号信息，-w 去掉调试信息，减小二进制体积
RUN if [ -z "$VERSION" ]; then \
        VERSION=$(grep -o 'v[0-9]\+\.[0-9]\+\.[0-9]\+' config/version.go | head -1); \
    fi && \
    if [ "$TARGETARCH" = "arm" ] && [ -n "$TARGETVARIANT" ]; then \
        export GOARM="${TARGETVARIANT#v}"; \
    fi && \
    CGO_ENABLED=0 GOOS=${TARGETOS} GOARCH=${TARGETARCH} \
    go build -trimpath \
    -ldflags "-s -w -X 'github.com/yumenaka/comigo/config.version=${VERSION}'" \
    -o /build/comigo \
    ./cmd/comi

# ============================================================================
# 第三阶段: 运行时镜像
# ============================================================================
FROM alpine:3.25

# 构建参数：版本号（从构建阶段传递）
ARG VERSION

# 镜像元数据
LABEL maintainer="Comigo Project" \
      description="Comigo - 漫画/书籍浏览服务器，支持多种格式" \
      version="${VERSION}"

# 安装运行时依赖
# ca-certificates: HTTPS 支持
# tzdata: 时区数据
# wget: 健康检查使用
RUN apk add --no-cache ca-certificates tzdata wget && \
    rm -rf /var/cache/apk/*

# 创建必要的目录
# 配置文件目录使用标准的 HomeDirectory 路径
RUN mkdir -p /data /root/.config/comigo

WORKDIR /app

# 从构建阶段复制二进制文件
# 注意：资源文件已通过 Go embed 内嵌到二进制文件中，无需单独复制 assets 目录
COPY --from=go-builder /build/comigo /app/comigo

# 设置可执行权限
RUN chmod +x /app/comigo

# 暴露端口
EXPOSE 1234

# 设置环境变量
ENV COMIGO_PORT=1234 \
    COMIGO_ENABLE_UPLOAD=true \
    COMIGO_LANGUAGE=auto

# 数据卷
VOLUME ["/data", "/root/.config/comigo"]

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:${COMIGO_PORT}/healthz || exit 1

# 启动命令
# Docker 没有可交互终端，默认禁用 TUI 并扫描 /data 目录。
CMD ["/app/comigo", "--no-tui", "/data"]

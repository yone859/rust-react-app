# Rustバックエンド + Next.jsフロントエンド用マルチステージDockerfile

# ステージ1: Rustバックエンドのビルド
FROM rust:1.75 as backend-builder

WORKDIR /app/backend

# キャッシュ効率化のため最初にCargoファイルをコピー
COPY backend/Cargo.toml backend/Cargo.lock ./

# 依存関係をキャッシュするためダミーのsrc/main.rsを作成
RUN mkdir src && echo "fn main() {}" > src/main.rs

# 依存関係のみビルド（このレイヤーはキャッシュされる）
RUN cargo build --release && rm -rf src

# 実際のバックエンドソースコードをコピー
COPY backend/src ./src
COPY backend/templates ./templates

# バックエンドアプリケーションをビルド
RUN touch src/main.rs && cargo build --release

# ステージ2: Next.jsフロントエンドのビルド
FROM node:18-alpine as frontend-builder

WORKDIR /app/frontend

# キャッシュ効率化のため最初にpackageファイルをコピー
COPY frontend/package*.json ./

# 依存関係をインストール
RUN npm install --omit=dev

# フロントエンドソースコードをコピー
COPY frontend/src ./src
COPY frontend/next.config.mjs frontend/tailwind.config.js frontend/postcss.config.mjs frontend/jsconfig.json ./

# フロントエンドアプリケーションをビルド
RUN npm run build

# ステージ3: 実行環境
FROM node:18-slim

# 必要な実行時依存関係をインストール
RUN apt-get update && apt-get install -y \
    ca-certificates \
    libssl3 \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# ビルダーステージからバックエンドバイナリをコピー
COPY --from=backend-builder /app/backend/target/release/work-experience-backend /app/
COPY --from=backend-builder /app/backend/templates ./templates

# ビルダーステージからフロントエンドビルドをコピー
COPY --from=frontend-builder /app/frontend/.next ./frontend/.next
COPY --from=frontend-builder /app/frontend/package.json ./frontend/
COPY --from=frontend-builder /app/frontend/node_modules ./frontend/node_modules

# nginx設定を削除（シンプルなセットアップには不要）
# RUN rm -f /etc/nginx/sites-enabled/default

# セキュリティのため非rootユーザーを作成
RUN useradd -r -s /bin/false appuser && chown -R appuser:appuser /app

# 起動スクリプトを作成
RUN echo '#!/bin/bash\n\
# Next.jsをプロダクションモードで起動\n\
cd /app/frontend && PORT=3000 npm start &\n\
\n\
# Rustバックエンドを起動\n\
cd /app && PORT=8080 ./work-experience-backend\n\
' > /app/start.sh && chmod +x /app/start.sh

# ポートを公開
EXPOSE 8080 3000

# プロダクション環境の設定
ENV RUST_LOG=info
ENV ENVIRONMENT=production
ENV NODE_ENV=production

# ヘルスチェック
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health && curl -f http://localhost:3000/ || exit 1

# 両方のアプリケーションを起動
CMD ["/app/start.sh"]
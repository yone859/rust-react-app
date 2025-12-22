# Backend-only Dockerfile
FROM rust:1.91.1

WORKDIR /app

# Copy Cargo files first for better caching
COPY Cargo.toml Cargo.lock ./

# Create dummy src/main.rs to cache dependencies
RUN mkdir src && echo "fn main() {}" > src/main.rs

# Build dependencies only (this layer will be cached)
RUN cargo build --release && rm -rf src

# Copy actual source code
COPY src ./src
COPY templates ./templates

# 開発用環境設定ファイルをコピーして.envにリネーム
COPY .env.dev ./.env

# Build the application
RUN touch src/main.rs && cargo build --release

# Expose port
EXPOSE 8080

# Set environment for production
ENV RUST_LOG=info
ENV ENVIRONMENT=production

# Start the application
CMD ["./target/release/work-experience-backend"]
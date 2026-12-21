# Unified build: React website + Rust API + Discord Gateway
FROM node:24-bookworm-slim AS web-build
WORKDIR /src/xyrin-web
COPY xyrin-web/package*.json ./
RUN npm install
COPY xyrin-web/ ./
RUN npm run build

FROM rust:1.88-bookworm AS rust-build
WORKDIR /src/xyrin-agent-rust
COPY xyrin-agent-rust/Cargo.toml ./
COPY xyrin-agent-rust/src ./src
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY --from=rust-build /src/xyrin-agent-rust/target/release/xyrin-agent-rust /usr/local/bin/xyrin-agent-rust
COPY --from=web-build /src/xyrin-web/dist /app/web
ENV PORT=10000
EXPOSE 10000
CMD ["xyrin-agent-rust"]

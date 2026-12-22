# ============================================================================
# CuraLink Client — Production Multi-Stage Dockerfile (Vite + Nginx)
# Build Context: Monorepo Root (.)
# Example:       docker build -f client/Dockerfile -t curalink-client .
# ============================================================================

# ----------------------------------------------------------------------------
# Stage 1: Builder (Install client deps & build Vite production bundle)
# ----------------------------------------------------------------------------
FROM node:20-slim AS builder

WORKDIR /app

# Optional build-time Vite variables (empty VITE_API_URL uses Nginx /api reverse proxy)
ARG VITE_API_URL=""
ARG VITE_GOOGLE_CLIENT_ID=""
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_GOOGLE_CLIENT_ID=${VITE_GOOGLE_CLIENT_ID}

# Copy workspace manifests first for Docker layer caching
COPY package.json package-lock.json ./
COPY client/package.json ./client/package.json
COPY server/package.json ./server/package.json

# Deterministic install for client workspace
RUN npm ci --workspace=client --include-workspace-root

# Copy client source and configs
COPY client/index.html ./client/index.html
COPY client/tsconfig.json ./client/tsconfig.json
COPY client/vite.config.ts ./client/vite.config.ts
COPY client/src ./client/src

# Compile TypeScript & build optimized Vite production bundle
RUN npm run --workspace=client build

# ----------------------------------------------------------------------------
# Stage 2: Nginx Static Runner (Tiny ~45MB Alpine image with SPA + /api proxy)
# ----------------------------------------------------------------------------
FROM nginx:1.27-alpine AS runner

# Remove default Nginx site config and install CuraLink SPA + API reverse proxy config
RUN rm -f /etc/nginx/conf.d/default.conf
COPY client/nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static Vite bundle
COPY --from=builder /app/client/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:80/ > /dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]

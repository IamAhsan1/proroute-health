# ============================================================================
# CuraLink API — Production Multi-Stage Dockerfile
# Build Context: Monorepo Root (.)
# Example:       docker build -f server/Dockerfile -t curalink-api .
# ============================================================================

# ----------------------------------------------------------------------------
# Stage 1: Builder (Install all server deps, generate Prisma Client, build TS)
# ----------------------------------------------------------------------------
FROM node:20-slim AS builder

WORKDIR /app

# OpenSSL is required by Prisma engines on Debian slim
RUN apt-get update -y && \
    apt-get install -y --no-install-recommends openssl ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy workspace manifests first to maximize Docker layer caching
COPY package.json package-lock.json tsconfig.base.json ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

# Deterministic install for server workspace (includes devDeps for tsc + prisma)
RUN npm ci --workspace=server --include-workspace-root

# Copy server schema & source code
COPY server/tsconfig.json ./server/tsconfig.json
COPY server/prisma ./server/prisma
COPY server/src ./server/src

# Generate Prisma Client and compile TypeScript to server/dist/
RUN npm run --workspace=server prisma:generate && \
    npm run --workspace=server build

# ----------------------------------------------------------------------------
# Stage 2: Production Dependencies (Pruned runtime node_modules only)
# ----------------------------------------------------------------------------
FROM node:20-slim AS prod-deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY server/package.json ./server/package.json
COPY client/package.json ./client/package.json

# Install ONLY runtime dependencies (excludes vitest, supertest, tsc, eslint)
RUN npm ci --workspace=server --omit=dev && \
    npm cache clean --force

# Copy generated Prisma Client and pinned Prisma CLI (for offline migrate deploy)
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma

# ----------------------------------------------------------------------------
# Stage 3: Production Runner (Minimal, Non-Root, Graceful Shutdown Ready)
# ----------------------------------------------------------------------------
FROM node:20-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install only OpenSSL & CA certs needed for Neon TLS + Prisma query engine
RUN apt-get update -y && \
    apt-get install -y --no-install-recommends openssl ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Copy production runtime artifacts from previous stages
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/server/package.json ./server/package.json
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/server/prisma ./server/prisma
COPY server/docker-entrypoint.sh ./server/docker-entrypoint.sh

# Normalize line endings (Windows CRLF protection) and set non-root ownership
RUN sed -i 's/\r$//' /app/server/docker-entrypoint.sh && \
    chmod +x /app/server/docker-entrypoint.sh && \
    chown -R node:node /app

# Security Hardening: never run production Node containers as root
USER node

EXPOSE 5000

# Container-native health probe hitting deep DB /health endpoint (zero curl needed)
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "const port = process.env.PORT || 5000; fetch('http://127.0.0.1:' + port + '/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["./server/docker-entrypoint.sh"]

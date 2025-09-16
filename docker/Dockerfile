# docker/Dockerfile
# syntax=docker/dockerfile:1.7-labs

# 1) Builder stage
FROM oven/bun:1.1.20-alpine AS builder
WORKDIR /app

# Install deps first (better cache)
COPY package.json bun.lock ./
RUN bun install --ci

# Copy source and configs
COPY tsconfig.json drizzle.config.ts ./
COPY src ./src
COPY drizzle ./drizzle

# Verify migration files were copied
RUN ls -la drizzle/
RUN find drizzle/ -name "*.sql" -exec echo "Found SQL file: {}" \;

# Build TypeScript
RUN bunx tsc -p tsconfig.json

# Verify build output exists
RUN ls -la dist/

# 2) Runner stage
FROM oven/bun:1.1.20-alpine AS runner
WORKDIR /app

# Install curl for healthcheck
RUN apk add --no-cache curl

# Create non-root user
RUN addgroup -S app && adduser -S app -G app

ENV NODE_ENV=production
ENV PORT=3000

# Install only production deps
COPY --chown=app:app package.json bun.lock ./

# Ensure the app user owns the workdir and can write to it
RUN chown -R app:app /app
USER app

RUN bun install --ci --production

# Copy compiled app and migrations
COPY --from=builder --chown=app:app /app/dist ./dist
COPY --from=builder --chown=app:app /app/drizzle ./drizzle

# Verify files were copied correctly
RUN ls -la dist/

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --retries=5 \
  CMD curl -fsS http://127.0.0.1:3000/health || exit 1

CMD ["bun", "run", "dist/src/server.js"]

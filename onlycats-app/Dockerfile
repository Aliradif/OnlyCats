# Multi-stage build for OnlyCats application
FROM node:18-alpine AS base

# Install dependencies needed for native modules
RUN apk add --no-cache \
    ffmpeg \
    vips-dev \
    python3 \
    make \
    g++

WORKDIR /app

# Copy package files
COPY server/package*.json ./server/
COPY src/package*.json ./src/ 2>/dev/null || echo "No frontend package.json found"

# Install server dependencies
WORKDIR /app/server
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM node:18-alpine AS production

# Install runtime dependencies
RUN apk add --no-cache ffmpeg vips

# Create app user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S onlycats -u 1001

WORKDIR /app

# Copy application files
COPY --chown=onlycats:nodejs server/ ./server/
COPY --chown=onlycats:nodejs src/ ./src/

# Copy installed dependencies
COPY --from=base --chown=onlycats:nodejs /app/server/node_modules ./server/node_modules

# Create necessary directories
RUN mkdir -p server/uploads server/logs && \
    chown -R onlycats:nodejs server/uploads server/logs

# Switch to non-root user
USER onlycats

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node server/scripts/healthcheck.js

# Set environment
ENV NODE_ENV=production
ENV PORT=5000

# Start the application
CMD ["node", "server/src/index.js"]
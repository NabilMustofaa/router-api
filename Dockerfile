# Stage 1: Build
FROM node:24-slim AS builder

# Install compilation tools for native node modules (better-sqlite3)
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json tsconfig.json ./
RUN npm install
COPY src ./src
RUN npm run build
RUN cp src/shared/config/rules.json dist/shared/config/rules.json

# Remove development dependencies, keeping only compiled native production dependencies
RUN npm prune --omit=dev

# Stage 2: Runtime
FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/app.js"]

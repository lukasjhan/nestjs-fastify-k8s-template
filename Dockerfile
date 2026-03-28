# Build stage
FROM node:24-alpine AS builder

RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml ./

RUN corepack install && pnpm install --frozen-lockfile

COPY . .

RUN pnpm build

# Production stage
FROM node:24-alpine AS production

RUN corepack enable

RUN addgroup --system --gid 1001 domain && \
    adduser --system --uid 1001 domain

WORKDIR /app

COPY --chown=domain:domain package.json pnpm-lock.yaml ./

RUN corepack install && pnpm install --frozen-lockfile --prod --ignore-scripts

COPY --from=builder --chown=domain:domain /app/dist ./dist

USER domain

EXPOSE 3000

CMD ["node", "dist/main"]

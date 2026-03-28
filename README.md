# NestJS Production-Ready Template

A production-ready NestJS template built on Fastify. Ships with observability (metrics, logging, tracing), Kubernetes health checks, and a multi-stage Docker build — so you can spin up a new microservice quickly.

## Tech Stack

| Category        | Technology                        |
| --------------- | --------------------------------- |
| Runtime         | Node.js 24                        |
| Framework       | NestJS 11                         |
| HTTP Server     | Fastify 5                         |
| Language        | TypeScript 5.7                    |
| Build           | SWC (via `@nestjs/cli`)           |
| Package Manager | pnpm                              |
| Logging         | Pino (nestjs-pino)                |
| Metrics         | Prometheus (prom-client)          |
| Tracing         | OpenTelemetry (OTLP/gRPC)         |
| Testing         | Jest 30 + Supertest               |
| Linting         | ESLint 9 (flat config) + Prettier |
| Container       | Docker (multi-stage, non-root)    |

## Features

### Observability

- **Structured Logging** — Pino-based JSON logging with request/response body capture and automatic redaction of sensitive headers (`authorization`, `x-api-key`, `cookie`)
- **Prometheus Metrics** — `GET /metrics` endpoint with automatic HTTP request duration histogram (`http_request_duration_seconds`)
- **Distributed Tracing** — OpenTelemetry SDK + OTLP gRPC exporter, `trace_id`/`span_id` automatically included in logs

### Health Checks (Kubernetes-compatible)

| Endpoint             | Purpose            | Checks              |
| -------------------- | ------------------ | ------------------- |
| `GET /domain/health` | Basic health check | -                   |
| `GET /domain/live`   | Liveness Probe     | Memory Heap (512MB) |
| `GET /domain/ready`  | Readiness Probe    | -                   |

### Security

- Fastify `trustProxy` enabled for correct client IP resolution behind reverse proxies
- Docker container runs as non-root user (`domain:1001`)
- Environment variables validated via class-validator

### Developer Experience

- Fast builds and HMR with SWC compiler
- Watch and debug modes
- ESLint flat config + Prettier auto-formatting
- E2E test boilerplate included

## Getting Started

### Prerequisites

- Node.js >= 24
- pnpm >= 10

### Installation

```bash
pnpm install
```

### Environment Variables

Copy `.env.example` to create your `.env` file.

```bash
cp .env.example .env
```

| Variable                      | Description                     | Default          |
| ----------------------------- | ------------------------------- | ---------------- |
| `PORT`                        | Server port                     | `3000`           |
| `STAGE`                       | Environment (`dev` / `prod`)    | `dev`            |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | OpenTelemetry Collector address | `localhost:4317` |
| `OTEL_SDK_DISABLED`           | Disable tracing                 | -                |

### Run

```bash
# Development (watch mode)
pnpm start:dev

# Production
pnpm build
pnpm start:prod
```

### Docker

```bash
docker build -t my-service .
docker run -p 3000:3000 --env-file .env my-service
```

## Scripts

| Script              | Description                    |
| ------------------- | ------------------------------ |
| `pnpm start:dev`    | Start dev server in watch mode |
| `pnpm start:debug`  | Start dev server in debug mode |
| `pnpm build`        | Production build               |
| `pnpm start:prod`   | Run the built app              |
| `pnpm test`         | Unit tests                     |
| `pnpm test:e2e`     | E2E tests                      |
| `pnpm test:cov`     | Test coverage report           |
| `pnpm lint`         | ESLint check + auto-fix        |
| `pnpm lint:check`   | ESLint check (no fix)          |
| `pnpm format`       | Prettier formatting            |
| `pnpm format:check` | Prettier format check          |

## Project Structure

```
src/
├── main.ts                 # App entrypoint (Fastify bootstrap)
├── app.module.ts           # Root module
├── env.validation.ts       # Environment variable validation
├── logger.config.ts        # Pino logger configuration
├── tracing.ts              # OpenTelemetry tracing initialization
└── modules/
    ├── health/             # Health checks (liveness/readiness)
    │   ├── health.module.ts
    │   └── health.controller.ts
    └── metrics/            # Prometheus HTTP metrics
        ├── metrics.module.ts
        └── http-metrics.interceptor.ts
```

## Customization

When starting a new project from this template:

1. **Change the global prefix** — Update `app.setGlobalPrefix('domain')` in `src/main.ts` to match your project
2. **Change the Docker user** — Rename the `domain` user in `Dockerfile` if needed
3. **Add modules** — Create domain modules under `src/modules/` and register them in `app.module.ts`
4. **Database** — Add an ORM (TypeORM, Prisma, etc.) and wire up a DB health indicator in `HealthModule`
5. **Authentication** — Set up guards with `@nestjs/passport`, `@nestjs/jwt`, etc.
6. **API Documentation** — Add Swagger UI via `@nestjs/swagger`

## License

[MIT](LICENSE)

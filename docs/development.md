# Development

## Prerequisites

- Node.js 20+
- pnpm 9+ (`corepack enable` or `npm i -g pnpm`)
- PostgreSQL 15+ (local install, or `docker run -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=iphone_showroom -p 5432:5432 postgres:16-alpine`)

## Setup

```bash
pnpm install

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local
# edit apps/api/.env: DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET

pnpm --filter api prisma:generate
pnpm --filter api prisma:migrate:dev
pnpm --filter api prisma:seed
```

The seed script creates one `ADMIN` user (email/password printed to the
console on first run), the store singleton row + one location, brand/category
rows, and a handful of sample products/variants so the showroom isn't empty on
first load.

## Running

```bash
pnpm dev            # turbo runs web (:3000), admin (:3001), api (:3333) together
pnpm --filter api dev
pnpm --filter web dev
pnpm --filter admin dev
```

## Build / lint / test

```bash
pnpm build
pnpm lint
pnpm test           # unit tests, all packages
pnpm --filter api test:e2e    # requires DATABASE_URL reachable

# Playwright browser install, once:
pnpm --filter web exec playwright install --with-deps chromium
pnpm --filter admin exec playwright install --with-deps chromium

# both require the full stack (api + web/admin) running against a seeded DB:
pnpm --filter web test:e2e
pnpm --filter admin test:e2e
```

## Environment variables

`apps/api/.env`:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/iphone_showroom
JWT_SECRET=change-me
JWT_ACCESS_TTL=15m
JWT_REFRESH_SECRET=change-me-too
JWT_REFRESH_TTL=7d
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
PORT=3333
NODE_ENV=development
MEDIA_UPLOAD_DIR=./uploads
```

Validated at boot via `apps/api/src/config/env.validation.ts` (zod) — the
process refuses to start with a missing/malformed required var instead of
failing on the first request that needs it.

`apps/web/.env.local` / `apps/admin/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3333/api/v1
```

## Repo commands quick reference

| Command | What |
|---|---|
| `pnpm --filter api prisma:studio` | Browse the DB |
| `pnpm --filter api prisma:migrate:dev --name x` | New migration |
| `pnpm --filter api prisma:seed` | Re-run seed (idempotent upserts) |
| `pnpm format` | Prettier write, whole repo |

## Directory map

See `docs/architecture.md` for the full rationale. Quick orientation:

- `apps/api/src/modules/*` — one folder per domain module
- `apps/api/src/common/*` — guards, filters, interceptors, decorators
- `apps/web/src/app/*` — App Router routes (public site)
- `apps/admin/src/app/*` — App Router routes (dashboard)
- `packages/types/src/*` — API DTO types shared by both frontends
- `packages/ui/src/*` — shared primitives (Button, Badge, Spinner, EmptyState)

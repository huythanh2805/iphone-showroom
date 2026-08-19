# iPhone Showroom

A premium used-iPhone showroom platform: a customer-facing site for browsing
quality-inspected devices, a staff admin dashboard, and the NestJS API behind
both. No cart, checkout, or customer accounts — customers contact the store
to buy.

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — system architecture and the reasoning behind it
- [`docs/database.md`](docs/database.md) — schema and the Product/Variant/Device modelling decision
- [`docs/api.md`](docs/api.md) — REST API contract
- [`docs/development.md`](docs/development.md) — local setup and commands

## Quick start

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
cp apps/admin/.env.example apps/admin/.env.local

pnpm --filter api prisma:generate
pnpm --filter api prisma:migrate:dev
pnpm --filter api prisma:seed

pnpm dev
```

- Web (customer showroom): http://localhost:3000
- Admin dashboard: http://localhost:3001
- API: http://localhost:3333/api/v1

The seed script prints an admin login on first run. See
[`docs/development.md`](docs/development.md) for full details, environment
variables, and per-app commands.

## Structure

```
apps/
  web/     Next.js — customer-facing showroom
  admin/   Next.js — staff dashboard
  api/     NestJS — REST API
packages/
  types/           shared API contract types
  ui/              shared UI primitives (Button, Badge, Spinner, EmptyState)
  eslint-config/   shared lint rules
  tsconfig/        shared base tsconfig(s)
prisma/            schema, migrations, seed
docs/              architecture & API documentation
```

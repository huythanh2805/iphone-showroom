# Architecture

## 1. What this platform is

A **digital showroom** for a used-iPhone store. Customers browse, inspect condition
details, and contact the store to buy offline (phone / Zalo / Messenger / in person).
There is intentionally **no cart, checkout, payment, shipping, or customer account**
in v1. The architecture must not assume these will never exist — it must not require
a rewrite when they do — but it must not be built today either.

## 2. Monorepo layout

```
apps/
  web/     Next.js — customer-facing showroom
  admin/   Next.js — staff dashboard
  api/     NestJS — REST API, single source of truth for data
packages/
  types/          shared TS types (API contracts) consumed by web + admin
  ui/              small set of truly shared, headless-ish UI primitives
  eslint-config/   shared lint rules
  tsconfig/        shared base tsconfig(s)
prisma/
  schema.prisma, migrations/, seed/
docs/
```

Tooling: **pnpm workspaces + Turborepo**. Chosen because both apps and the API share
TypeScript types and lint/tsconfig config; Turborepo gives cached, parallel
`build`/`lint`/`test` pipelines without hand-rolled scripts. No Nx — Nx's generators
and project graph are more machinery than three apps + four packages need.

Why two Next.js apps instead of one app with an `/admin` route group: the customer
site is public, SEO-critical, and must ship minimal JS. The admin app is
authenticated, SEO-irrelevant, and can afford heavier client-side interactivity
(tables, forms, drag/drop image ordering). Splitting them means the public bundle
never carries admin-only code, and the two can be deployed/scaled independently
(the admin app can even sit behind a different auth boundary, e.g. VPN, later).

## 3. Backend architecture

NestJS, feature-based modules under `src/modules/*`. Two module shapes are used
**on purpose**, not uniformly:

- **Simple modules** (`brands`, `categories`, `promotions`, `media`, `store`,
  `users`, `health`) — a single `controller + service + repository` per module.
  These have little to no business logic beyond CRUD + validation; a full
  Clean Architecture split would be ceremony with no payoff. This is a direct
  application of rule #1/#2 ("don't over-engineer" / "don't under-engineer") —
  complexity is applied only where the domain has real rules to protect.

- **`products`** is the one module with real domain logic (availability
  transitions, slug generation/uniqueness, price validation, condition/spec
  composition, variant lifecycle) and the highest rate of future change
  (device/IMEI tracking, multi-location stock). It gets the full layered split:

  ```
  products/
    domain/
      entities/            Product, ProductVariant as plain TS classes (no Prisma import)
      value-objects/        Slug, Money, ConditionGrade
      repositories/          IProductRepository, IProductVariantRepository (interfaces only)
    application/
      use-cases/             CreateProduct, PublishProduct, ListProducts, ...
      dto/                    input/output DTOs for use cases (not HTTP DTOs)
    infrastructure/
      persistence/
        prisma-product.repository.ts   implements IProductRepository
        product.mapper.ts               Prisma row <-> domain entity
    presentation/
      controllers/            public.controller.ts, admin.controller.ts
      dto/                     class-validator HTTP DTOs (request/response shape)
  ```

  Dependency direction: `presentation → application → domain ← infrastructure`.
  Controllers depend on use cases (application), use cases depend on repository
  *interfaces* (domain), and infrastructure provides the Prisma-backed
  implementation, bound in the module via `{ provide: IProductRepository, useClass:
  PrismaProductRepository }`. This is the Dependency Inversion example from the
  brief: `UseCase → IProductRepository → PrismaProductRepository`, never
  `UseCase → PrismaService` directly. The payoff: use cases are unit-testable with
  an in-memory fake repository, and Prisma could be swapped without touching
  domain/application code.

  Other modules inject `PrismaService` directly in their service — that coupling
  is fine there because there's no domain logic to protect from it.

### Common layer (`src/common`)

- `filters/http-exception.filter.ts` — catches everything, normalizes to the
  standard error envelope, strips stack traces/DB errors from the response body,
  logs the raw error server-side.
- `interceptors/response.interceptor.ts` — wraps every success response as
  `{ success, data, meta }`.
- `guards/jwt-auth.guard.ts`, `roles.guard.ts` — auth boundary + RBAC.
- `decorators/current-user.decorator.ts`, `roles.decorator.ts`, `public.decorator.ts`.
- `pipes` — relies on Nest's global `ValidationPipe` (whitelist + transform +
  forbidNonWhitelisted); no custom pipes needed yet.

### Why not a single `app.service.ts` / no logic in controllers

Controllers only: parse request → call a use case/service → return DTO. Every
business rule (e.g. "a variant can't be published without at least one image",
"slug must be unique per product") lives in `application` (products) or the
module's `service` (simple modules) — never in a controller method body, never
duplicated between admin and public controllers.

## 4. API surface

REST, versioned at `/api/v1`. Public read-only endpoints
(`/products`, `/brands`, `/categories`, `/promotions`, `/store`) are unauthenticated
and cached at the edge/CDN where possible. Admin endpoints live under
`/api/v1/admin/*`, require a valid JWT access token + role check, and are never
exposed to the public site. See `docs/api.md`.

## 5. Auth & authorization

JWT access token (short-lived, 15 min) + refresh token (long-lived, 7 days,
rotated on use, stored hashed in `RefreshToken` table so a stolen DB dump doesn't
yield usable tokens and a single refresh token can be revoked). Passwords hashed
with bcrypt (cost 12). Roles are a fixed enum for v1 — `ADMIN`, `STAFF`, `EDITOR` —
enforced via a `@Roles()` decorator + `RolesGuard`, not scattered `if` checks in
controllers.

Why an enum instead of a `Role`/`Permission` table: a 3-store-staff admin panel
has no product requirement for dynamically-defined permissions today, and a
permissions table nobody can configure from the UI is pure ceremony. The enum
lives in one place (`Role` in `schema.prisma` + a matching TS union), so adding
a role is a one-line, reviewable change. If per-permission ACLs are ever needed,
the guard's interface (`canActivate(context)`) doesn't change — only its
implementation and the schema would.

## 6. Database

PostgreSQL via Prisma. See `docs/database.md` for the full schema and the
model/variant/device reasoning. Headline decision: **Product vs. ProductVariant**.
`Product` is the phone *model* (iPhone 15 Pro, its brand/category/shared specs).
`ProductVariant` is the actual sellable, browsable unit (a specific
storage/color/condition/battery-health/price combination) — it's what has a slug,
appears in listings, and is what a customer clicks into. Device-level tracking
(IMEI, serial number) is deliberately **not** modelled yet; `docs/database.md`
shows the exact extension (a `Device` table under `ProductVariant`) so it's a
pure addition, not a migration that touches existing tables, when the business
needs per-unit inventory.

## 7. Frontend architecture (web + admin)

Next.js App Router, mobile-first Tailwind. Default to **Server Components**;
`"use client"` only for actual interactivity (filters that update the URL,
image gallery/lightbox, admin forms/tables, the mobile nav toggle). Data fetching
happens in Server Components via a thin typed API client
(`packages/types` for the shapes, a small `fetch` wrapper per app) — no
client-side data-fetching library is introduced for content that Server
Components can fetch directly. Product listing filters are encoded in the URL
(`?brand=apple&storage=256gb&condition=like-new`) so pages stay shareable,
bookmarkable, and crawlable, and so the filter state survives a refresh without
any client store.

The admin app is allowed more client-side state (tables with client-side sort/
filter, multi-step forms) because it's authenticated and not indexed — it still
defaults Server Components for the page shell and static chrome.

## 8. Cross-cutting decisions log

| Decision | Alternative considered | Why this |
|---|---|---|
| pnpm + Turborepo | Nx | Nx's project graph/generators are overkill for 3 apps |
| Two Next.js apps (web/admin) | One app with route groups | Public bundle must not carry admin JS; independent auth/deploy boundary |
| Layered Clean Architecture only in `products` | Apply to every module | Other modules have no domain logic worth protecting; would be ceremony |
| Role enum, no Permission table | Full RBAC with dynamic permissions | No product requirement for configurable ACLs; enum is reviewable and simple |
| No soft delete by default | Soft-delete everything | `isPublished` + `availability` already model "hidden from customers"; deleting a genuinely mis-entered draft product should actually delete it |
| Refresh tokens hashed & stored, rotated on use | Stateless refresh (no DB row) | Needed for revocation (staff offboarding, stolen device) |
| Filters via URL search params | Client-side filter state (Zustand/Context) | SEO + shareable links + works without JS |
| No cart/checkout/order tables in v1 | Build a minimal order flow now "for later" | Explicit product requirement: contact-to-buy only. Schema documented as extensible, not pre-built |

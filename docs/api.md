# API

Base URL: `/api/v1`. JSON only. All responses use a single envelope shape so
clients never branch on "is this the old format or the new one."

## Response envelope

Success:

```json
{
  "success": true,
  "data": { "...": "..." },
  "meta": { "page": 1, "limit": 20, "total": 137, "totalPages": 7 }
}
```

`meta` is omitted (not `null`) when not applicable (e.g. a single-resource GET).

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "storageGb must be a positive integer",
    "details": [ { "field": "storageGb", "message": "must be a positive integer" } ]
  }
}
```

Built by the global `HttpExceptionFilter` — no controller/service ever
constructs this shape by hand, and no stack trace, SQL, or internal message
ever reaches the body. Unhandled exceptions are logged server-side and returned
as `{ code: "INTERNAL_ERROR", message: "Something went wrong" }` with a 500.

Standard error codes: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401),
`FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409), `INTERNAL_ERROR` (500).

## Pagination, filtering, sorting (public product listing)

```
GET /api/v1/products
  ?page=1&limit=20
  &brand=apple
  &category=iphone
  &storage=256gb            (repeatable: storage=128gb&storage=256gb)
  &condition=like-new       (repeatable)
  &minPrice=10000000&maxPrice=25000000
  &availability=in-stock
  &q=iphone+15+pro           free-text search (name/series)
  &sort=price_asc            price_asc | price_desc | newest | featured
```

Query params are the same vocabulary the frontend puts in the URL
(`/products?brand=apple&storage=256gb&condition=like-new`), so the listing page
is a thin pass-through from `searchParams` to the API — no translation layer to
keep in sync.

## Endpoints

### Public

```
GET  /api/v1/products                 paginated, filtered, sorted list of published variants
GET  /api/v1/products/:slug           one variant, full detail (product + variant + images + specs + condition)
GET  /api/v1/brands                   active brands
GET  /api/v1/categories               active categories
GET  /api/v1/promotions               active promotions (within date range)
GET  /api/v1/store                    store info + all active locations + hours
GET  /api/v1/store/gallery            showroom gallery images
GET  /api/v1/health                   liveness/readiness
```

### Auth

```
POST /api/v1/auth/login               { email, password } -> access + refresh token
POST /api/v1/auth/refresh             { refreshToken } -> new access + refresh token (rotated)
POST /api/v1/auth/logout              revokes the given refresh token
```

### Admin (JWT required; role noted per group)

```
GET    /api/v1/admin/products                    ADMIN, STAFF, EDITOR
POST   /api/v1/admin/products                     ADMIN, STAFF, EDITOR
GET    /api/v1/admin/products/:id
PATCH  /api/v1/admin/products/:id
DELETE /api/v1/admin/products/:id                  ADMIN, STAFF
PATCH  /api/v1/admin/products/:id/publish           ADMIN, STAFF

POST   /api/v1/admin/products/:id/variants
PATCH  /api/v1/admin/variants/:id
DELETE /api/v1/admin/variants/:id                   ADMIN, STAFF
PATCH  /api/v1/admin/variants/:id/publish
PATCH  /api/v1/admin/variants/:id/availability

POST   /api/v1/admin/variants/:id/images
PATCH  /api/v1/admin/variants/:id/images/:imageId    (reorder / set primary)
DELETE /api/v1/admin/variants/:id/images/:imageId

GET/POST/PATCH/DELETE /api/v1/admin/brands           ADMIN, STAFF
GET/POST/PATCH/DELETE /api/v1/admin/categories       ADMIN, STAFF
GET/POST/PATCH/DELETE /api/v1/admin/promotions       ADMIN, STAFF, EDITOR

POST   /api/v1/admin/media                          upload, returns Media row
DELETE /api/v1/admin/media/:id                       ADMIN

GET/PATCH /api/v1/admin/store                        ADMIN
GET/POST/PATCH/DELETE /api/v1/admin/store/locations   ADMIN
PATCH  /api/v1/admin/store/locations/:id/hours        ADMIN
GET/POST/DELETE /api/v1/admin/store/gallery           ADMIN, STAFF

GET/POST/PATCH/DELETE /api/v1/admin/users             ADMIN only
```

`EDITOR` is intentionally excluded from destructive product/brand/category
operations (delete) and from user management — it's a content-entry role.
`STAFF` covers day-to-day product/promotion upkeep. `ADMIN` has full access.
Enforced by `@Roles(Role.ADMIN, Role.STAFF)` on the controller method, checked
by `RolesGuard` — never an inline `if (user.role !== 'ADMIN')` in a handler.

## DTOs, not Prisma models

Every response is a hand-shaped DTO (`class-transformer` + `@Expose()`, or a
plain mapping function for simple modules). `passwordHash`, `tokenHash`, IMEI
(when it exists), and any internal-only field are never on a response class,
so there is no accidental-leak surface even if a field is later added to the
Prisma model. Admin list/detail DTOs and public DTOs are **separate classes**
even when similar, because "what an admin can see" and "what a customer can
see" are allowed to diverge without a shared type forcing them back in sync
(e.g. admin sees `quantityAvailable` and internal notes; public sees only
`availability`).

## Versioning

`/api/v1` via Nest's URI versioning (`app.enableVersioning({ type:
VersioningType.URI, defaultVersion: '1' })`). A breaking change ships as `/v2`
alongside `/v1`, not a mutation of existing contracts.

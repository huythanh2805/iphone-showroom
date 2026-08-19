# Database

PostgreSQL + Prisma. UUID primary keys everywhere (`@default(uuid())`) — safe to
generate client-side, don't leak sequential counts (device volume is competitively
sensitive for a resale shop).

## Entity overview

```
Role (enum)            ADMIN | STAFF | EDITOR
User                    admin/staff accounts (not customers — there is no customer account system)
RefreshToken            hashed refresh tokens, one row per active session

Brand                   Apple only today, modelled for future brands
Category                flat product grouping (iPhone, Accessories, ...)
Product                 a phone MODEL: name, brand, category, shared specs
ProductSpecification    key/value technical spec rows scoped to a Product
ProductVariant          a SELLABLE unit: storage + color + condition + battery + price
ProductConditionItem    key/value condition/inspection rows scoped to a Variant
ProductImage            photos, scoped to a Variant (used-market buyers want real photos)

Promotion               store-wide banner/announcement
PromotionProduct        join table: which variants a promotion highlights

Media                   uploaded file registry (backs ProductImage, gallery, logos, banners)

Store                   singleton store-wide brand info (name, socials, default SEO)
StoreLocation           one row per physical location (supports multi-location from day 1)
StoreBusinessHour       opening hours, scoped to a StoreLocation
StoreGalleryImage       showroom photos, scoped to a StoreLocation
```

## Why `Product` / `ProductVariant` / (future) `Device`

The brief explicitly asks for this distinction to be reasoned about before coding.

- **`Product`** = the phone *model*. "iPhone 15 Pro" — brand, category, series,
  shared technical specs (chip, screen size, camera system). This almost never
  changes once entered and is shared by every configuration of that phone.
- **`ProductVariant`** = what the store actually has to sell right now: a
  specific storage + color + condition grade + battery health + price. **This is
  the unit customers browse, filter, and land on** — it owns the slug
  (`iphone-15-pro-256gb-blue-like-new`), the images, the condition checklist, and
  the availability status. Modelling storage/color/condition on `Product`
  directly (flattening model+variant into one row, as a naive e-commerce schema
  might) would force one row per configuration with the model's specs
  duplicated on every row, and would have no natural home for "same phone,
  currently two units in stock at different battery health."
- **`Device`** (documented, **not implemented in v1**) = a specific physical
  unit with IMEI/serial. Not built now because the store does not yet manage
  IMEI-level inventory and the brief explicitly says not to build this
  complexity speculatively. The extension path, when needed:

  ```prisma
  model Device {
    id            String    @id @default(uuid())
    variantId     String
    variant       ProductVariant @relation(fields: [variantId], references: [id])
    imeiHash      String    @unique   // hashed, never returned by any API
    serialNumber  String?
    internalNotes String?
    status        DeviceStatus @default(AVAILABLE)
    createdAt     DateTime  @default(now())
  }
  ```

  `ProductVariant.quantityAvailable` (an `Int`, default `1`) is the v1 stand-in
  for "how many of this exact configuration are in stock." When `Device` lands,
  `quantityAvailable` becomes a derived count (`Devices where status=AVAILABLE`)
  instead of a hand-set field — a pure addition, no migration touches
  `Product`, `ProductVariant`, or any public API response shape. IMEI is
  explicitly excluded from every DTO per the brief ("never expose sensitive
  device identifiers publicly").

## Configurable condition & specs (not hardcoded columns)

Both `ProductConditionItem` (per-variant: "Exterior 99%", "Face ID: Working",
"iCloud: Clean") and `ProductSpecification` (per-product: "Chip: A17 Pro",
"Display: 6.1" Super Retina XDR") are **label/value rows with a sort order**,
not fixed columns. This is a direct requirement ("exact fields should be
configurable/extensible rather than hardcoded into the frontend") — the admin
can add a new inspection point (e.g. "MagSafe: Working") without a schema
migration or a frontend deploy. `ProductVariant.conditionGrade` remains a fixed
enum (`LIKE_NEW | EXCELLENT | GOOD | FAIR`) specifically because it is
filtered/sorted on and needs an index and a stable set of values for the
listing UI's filter chips.

## Prisma schema (authoritative — mirrors `prisma/schema.prisma`)

```prisma
enum Role {
  ADMIN
  STAFF
  EDITOR
}

enum ConditionGrade {
  LIKE_NEW
  EXCELLENT
  GOOD
  FAIR
}

enum Availability {
  IN_STOCK
  RESERVED
  SOLD
  DISCONTINUED
}

model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String
  name          String
  role          Role     @default(STAFF)
  isActive      Boolean  @default(true)
  refreshTokens RefreshToken[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model RefreshToken {
  id         String    @id @default(uuid())
  userId     String
  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  tokenHash  String    @unique
  userAgent  String?
  expiresAt  DateTime
  revokedAt  DateTime?
  createdAt  DateTime  @default(now())

  @@index([userId])
}

model Brand {
  id        String    @id @default(uuid())
  name      String
  slug      String    @unique
  logoMediaId String?
  logoMedia Media?    @relation(fields: [logoMediaId], references: [id])
  isActive  Boolean   @default(true)
  products  Product[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}

model Category {
  id          String    @id @default(uuid())
  name        String
  slug        String    @unique
  description String?
  isActive    Boolean   @default(true)
  products    Product[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Product {
  id             String        @id @default(uuid())
  brandId        String
  brand          Brand         @relation(fields: [brandId], references: [id])
  categoryId     String
  category       Category      @relation(fields: [categoryId], references: [id])
  name           String
  series         String?
  slug           String        @unique
  description    String?
  isFeatured     Boolean       @default(false)
  isPublished    Boolean       @default(false)
  specifications ProductSpecification[]
  variants       ProductVariant[]
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  @@index([brandId])
  @@index([categoryId])
  @@index([isPublished])
}

model ProductSpecification {
  id        String  @id @default(uuid())
  productId String
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  group     String
  label     String
  value     String
  sortOrder Int     @default(0)

  @@index([productId])
}

model ProductVariant {
  id               String         @id @default(uuid())
  productId        String
  product          Product        @relation(fields: [productId], references: [id], onDelete: Cascade)
  slug             String         @unique
  sku              String?        @unique
  storageGb        Int
  color            String
  conditionGrade   ConditionGrade
  batteryHealthPct Int
  price            Decimal        @db.Decimal(12, 0)
  originalPrice    Decimal?       @db.Decimal(12, 0)
  warrantyMonths   Int            @default(0)
  availability     Availability   @default(IN_STOCK)
  quantityAvailable Int           @default(1)
  isPublished      Boolean        @default(false)
  images           ProductImage[]
  conditionItems   ProductConditionItem[]
  promotions       PromotionProduct[]
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt

  @@index([productId])
  @@index([availability])
  @@index([conditionGrade])
  @@index([isPublished])
  @@index([price])
}

model ProductConditionItem {
  id        String         @id @default(uuid())
  variantId String
  variant   ProductVariant @relation(fields: [variantId], references: [id], onDelete: Cascade)
  label     String
  value     String
  sortOrder Int            @default(0)

  @@index([variantId])
}

model ProductImage {
  id        String         @id @default(uuid())
  variantId String
  variant   ProductVariant @relation(fields: [variantId], references: [id], onDelete: Cascade)
  mediaId   String
  media     Media          @relation(fields: [mediaId], references: [id])
  altText   String?
  isPrimary Boolean        @default(false)
  sortOrder Int            @default(0)

  @@index([variantId])
}

model Promotion {
  id          String   @id @default(uuid())
  title       String
  slug        String   @unique
  description String?
  bannerMediaId String?
  bannerMedia Media?   @relation(fields: [bannerMediaId], references: [id])
  linkUrl     String?
  startDate   DateTime
  endDate     DateTime
  isActive    Boolean  @default(true)
  sortOrder   Int      @default(0)
  products    PromotionProduct[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@index([isActive])
}

model PromotionProduct {
  promotionId String
  promotion   Promotion      @relation(fields: [promotionId], references: [id], onDelete: Cascade)
  variantId   String
  variant     ProductVariant @relation(fields: [variantId], references: [id], onDelete: Cascade)

  @@id([promotionId, variantId])
}

model Media {
  id           String   @id @default(uuid())
  url          String
  storageKey   String
  mimeType     String
  sizeBytes    Int
  width        Int?
  height       Int?
  altText      String?
  createdAt    DateTime @default(now())
  brands       Brand[]
  promotions   Promotion[]
  productImages ProductImage[]
  galleryImages StoreGalleryImage[]
  stores       Store[]
}

model Store {
  id                 String   @id @default(uuid())
  name               String
  tagline            String?
  description        String?
  logoMediaId        String?
  logoMedia          Media?   @relation(fields: [logoMediaId], references: [id])
  phone              String?
  zaloLink           String?
  messengerLink      String?
  facebookLink       String?
  instagramLink      String?
  defaultSeoTitle    String?
  defaultSeoDescription String?
  updatedAt          DateTime @updatedAt
}

model StoreLocation {
  id            String   @id @default(uuid())
  name          String
  addressLine   String
  ward          String?
  city          String
  phone         String?
  latitude      Float?
  longitude     Float?
  mapEmbedUrl   String?
  isPrimary     Boolean  @default(false)
  isActive      Boolean  @default(true)
  businessHours StoreBusinessHour[]
  galleryImages StoreGalleryImage[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model StoreBusinessHour {
  id         String        @id @default(uuid())
  locationId String
  location   StoreLocation @relation(fields: [locationId], references: [id], onDelete: Cascade)
  dayOfWeek  Int           // 0 = Sunday .. 6 = Saturday
  openTime   String?       // "09:00", null when isClosed
  closeTime  String?
  isClosed   Boolean       @default(false)

  @@unique([locationId, dayOfWeek])
}

model StoreGalleryImage {
  id         String        @id @default(uuid())
  locationId String?
  location   StoreLocation? @relation(fields: [locationId], references: [id], onDelete: SetNull)
  mediaId    String
  media      Media         @relation(fields: [mediaId], references: [id])
  caption    String?
  sortOrder  Int           @default(0)
}
```

## Indexing & query notes

- Listing queries filter on `isPublished`, `availability`, `conditionGrade`,
  `brandId`, `categoryId`, and sort/filter on `price` — all indexed.
- `slug` is unique and indexed implicitly (unique constraint) on `Product` and
  `ProductVariant`; the public detail route looks up by variant slug.
- `PromotionProduct` uses a composite primary key instead of a surrogate `id` —
  it's a pure join table with no attributes of its own.

## Soft delete

Not used. `Product`/`ProductVariant` visibility is controlled by `isPublished`
and `Availability`; a genuinely wrong entry can be hard-deleted. Cascade deletes
are used for owned child rows (`ProductImage`, `ProductConditionItem`,
`ProductSpecification`, `PromotionProduct`) since they have no meaning without
their parent.

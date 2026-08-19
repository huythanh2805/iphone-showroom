import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ProductVariantDetailDto, StoreInfoDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { ApiError, apiGet } from "@/lib/api";
import { formatConditionGrade, formatPrice } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ConditionChecklist } from "@/components/product/ConditionChecklist";
import { ContactButtons } from "@/components/product/ContactButtons";
import { ProductCard } from "@/components/product/ProductCard";

interface ProductDetailPageProps {
  params: { slug: string };
}

async function getVariant(slug: string): Promise<ProductVariantDetailDto | null> {
  try {
    return await apiGet<ProductVariantDetailDto>(`/products/${slug}`, undefined, { revalidate: 60 });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

async function getStoreInfo(): Promise<StoreInfoDto | null> {
  try {
    return await apiGet<StoreInfoDto>("/store", undefined, { revalidate: 300 });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const variant = await getVariant(params.slug);
  if (!variant) {
    return { title: "Product not found" };
  }

  const title = `${variant.product.name} ${variant.storageGb}GB ${variant.color} — ${formatConditionGrade(variant.conditionGrade)}`;
  const description = `${formatPrice(variant.price)} · ${variant.batteryHealthPct}% battery health · ${variant.warrantyMonths}-month warranty. ${variant.product.description ?? ""}`.trim();
  const image = variant.images[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/products/${variant.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/products/${variant.slug}`,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [variant, store] = await Promise.all([getVariant(params.slug), getStoreInfo()]);

  if (!variant) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${variant.product.name} ${variant.storageGb}GB ${variant.color}`,
    description: variant.product.description ?? undefined,
    image: variant.images.map((img) => img.url),
    brand: { "@type": "Brand", name: variant.product.brand.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: variant.price,
      availability:
        variant.availability === "IN_STOCK"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${variant.slug}`,
    },
  };

  return (
    <div className="container-page py-10">
      {/* eslint-disable-next-line react/no-danger */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={variant.images} productName={variant.product.name} />

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {variant.product.brand.name} · {variant.product.category.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ink sm:text-3xl">
            {variant.product.name} {variant.storageGb}GB
          </h1>
          <p className="mt-1 text-sm text-muted">{variant.color}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="accent">{formatConditionGrade(variant.conditionGrade)}</Badge>
            <Badge tone={variant.availability === "IN_STOCK" ? "success" : "neutral"}>
              {variant.availability === "IN_STOCK" ? "In Stock" : variant.availability.replace("_", " ")}
            </Badge>
            {variant.warrantyMonths > 0 ? (
              <Badge tone="neutral">{variant.warrantyMonths}-month warranty</Badge>
            ) : null}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-ink">{formatPrice(variant.price)}</span>
            {variant.originalPrice && variant.originalPrice > variant.price ? (
              <span className="text-base text-muted line-through">{formatPrice(variant.originalPrice)}</span>
            ) : null}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 rounded-card border border-border bg-surface p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted">Storage</dt>
              <dd className="font-medium text-ink">{variant.storageGb}GB</dd>
            </div>
            <div>
              <dt className="text-muted">Color</dt>
              <dd className="font-medium text-ink">{variant.color}</dd>
            </div>
            <div>
              <dt className="text-muted">Battery Health</dt>
              <dd className="font-medium text-ink">{variant.batteryHealthPct}%</dd>
            </div>
          </dl>

          <ContactButtons store={store} />

          {variant.product.description ? (
            <p className="mt-6 text-sm leading-relaxed text-muted">{variant.product.description}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <ConditionChecklist items={variant.conditionItems} />

        {variant.product.specifications.length > 0 ? (
          <div className="rounded-card border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-ink">Specifications</h2>
            <dl className="mt-4 space-y-3">
              {variant.product.specifications.map((spec) => (
                <div
                  key={`${spec.group}-${spec.label}`}
                  className="flex items-center justify-between border-b border-border pb-2 text-sm"
                >
                  <dt className="text-muted">{spec.label}</dt>
                  <dd className="font-medium text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>

      {variant.relatedVariants.length > 0 ? (
        <div className="mt-14">
          <h2 className="text-lg font-semibold text-ink">Other configurations</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {variant.relatedVariants.map((related) => (
              <ProductCard key={related.id} variant={related} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

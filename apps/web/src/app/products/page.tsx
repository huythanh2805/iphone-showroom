import type { Metadata } from "next";
import type { BrandSummary, ProductVariantSummaryDto } from "@repo/types";
import { EmptyState } from "@repo/ui";
import { apiGet, apiGetPaginated } from "@/lib/api";
import { toArrayParam, toSingleParam, conditionSlugToGrade } from "@/lib/query";
import { ProductFilters } from "@/components/product/ProductFilters";
import { ProductCard } from "@/components/product/ProductCard";
import { Pagination } from "@/components/product/Pagination";

export const metadata: Metadata = {
  title: "Shop Used iPhones",
  description: "Browse quality-inspected used iPhones filtered by brand, storage, condition, and price.",
};

interface ProductsPageProps {
  searchParams: Record<string, string | string[] | undefined>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const brandSlugs = toArrayParam(searchParams.brand);
  const conditionSlugs = toArrayParam(searchParams.condition);
  const storageSlugs = toArrayParam(searchParams.storage);
  const page = Number(toSingleParam(searchParams.page) ?? "1") || 1;
  const q = toSingleParam(searchParams.q);
  const sort = toSingleParam(searchParams.sort);
  const minPrice = toSingleParam(searchParams.minPrice);
  const maxPrice = toSingleParam(searchParams.maxPrice);

  const [{ items: variants, meta }, brands] = await Promise.all([
    apiGetPaginated<ProductVariantSummaryDto>("/products", {
      page,
      limit: 20,
      brand: brandSlugs,
      condition: conditionSlugs.map(conditionSlugToGrade),
      storage: storageSlugs.map((s) => s.replace(/gb|tb/i, "")),
      q,
      sort,
      minPrice,
      maxPrice,
    }),
    apiGet<BrandSummary[]>("/brands", undefined, { revalidate: 300 }),
  ]);

  const currentSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (!value) continue;
    for (const v of Array.isArray(value) ? value : [value]) {
      currentSearchParams.append(key, v);
    }
  }
  currentSearchParams.delete("page");

  return (
    <div className="container-page py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Shop Used iPhones</h1>
        <p className="mt-2 text-sm text-muted">{meta.total} quality-inspected iPhones available</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <ProductFilters
            brands={brands}
            current={{
              brand: brandSlugs,
              condition: conditionSlugs,
              storage: storageSlugs,
              minPrice,
              maxPrice,
              q,
              sort,
            }}
          />
        </aside>

        <div>
          {variants.length === 0 ? (
            <EmptyState
              title="No iPhones match these filters"
              description="Try widening your price range or clearing a filter."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {variants.map((variant) => (
                <ProductCard key={variant.id} variant={variant} />
              ))}
            </div>
          )}

          <Pagination meta={meta} basePath="/products" searchParams={currentSearchParams} />
        </div>
      </div>
    </div>
  );
}

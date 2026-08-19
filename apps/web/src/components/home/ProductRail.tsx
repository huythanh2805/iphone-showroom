import Link from "next/link";
import type { ProductVariantSummaryDto } from "@repo/types";
import { ProductCard } from "@/components/product/ProductCard";

/** Shared by FeaturedProducts and LatestArrivals — same layout, different query. */
export function ProductRail({
  title,
  description,
  variants,
  viewAllHref,
}: {
  title: string;
  description?: string;
  variants: ProductVariantSummaryDto[];
  viewAllHref: string;
}) {
  if (variants.length === 0) return null;

  return (
    <section className="container-page py-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">{title}</h2>
          {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
        </div>
        <Link href={viewAllHref} className="text-sm font-medium text-accent hover:underline">
          View all
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {variants.map((variant) => (
          <ProductCard key={variant.id} variant={variant} />
        ))}
      </div>
    </section>
  );
}

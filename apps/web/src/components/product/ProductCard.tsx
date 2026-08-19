import Image from "next/image";
import Link from "next/link";
import type { ProductVariantSummaryDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { formatConditionGrade, formatPrice } from "@/lib/format";

export function ProductCard({ variant }: { variant: ProductVariantSummaryDto }) {
  const isSold = variant.availability === "SOLD";
  const originalPrice = variant.originalPrice;
  const hasDiscount = originalPrice != null && originalPrice > variant.price;

  return (
    <Link
      href={`/products/${variant.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-shadow hover:shadow-card"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-background">
        {variant.primaryImageUrl ? (
          <Image
            src={variant.primaryImageUrl}
            alt={`${variant.productName} ${variant.storageGb}GB ${variant.color}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">No image</div>
        )}
        {isSold ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Badge tone="neutral">Sold</Badge>
          </div>
        ) : null}
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge tone="accent">{formatConditionGrade(variant.conditionGrade)}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{variant.brand.name}</p>
        <h3 className="text-sm font-semibold text-ink">{variant.productName}</h3>
        <p className="text-xs text-muted">
          {variant.storageGb}GB · {variant.color} · Battery {variant.batteryHealthPct}%
        </p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-semibold text-ink">{formatPrice(variant.price)}</span>
          {hasDiscount ? (
            <span className="text-xs text-muted line-through">{formatPrice(originalPrice)}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

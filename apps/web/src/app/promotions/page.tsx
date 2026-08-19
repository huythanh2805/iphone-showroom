import type { Metadata } from "next";
import Image from "next/image";
import type { PromotionDto } from "@repo/types";
import { EmptyState } from "@repo/ui";
import { apiGet } from "@/lib/api";

export const metadata: Metadata = {
  title: "Promotions",
  description: "Current offers and promotions at our showroom.",
};

export default async function PromotionsPage() {
  const promotions = await apiGet<PromotionDto[]>("/promotions", undefined, { revalidate: 120 });

  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">Promotions</h1>

      {promotions.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No active promotions" description="Check back soon for new offers." />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {promotions.map((promotion) => (
            <article key={promotion.id} className="overflow-hidden rounded-card border border-border bg-surface">
              {promotion.bannerUrl ? (
                <div className="relative aspect-[16/9] w-full">
                  <Image src={promotion.bannerUrl} alt={promotion.title} fill className="object-cover" />
                </div>
              ) : null}
              <div className="p-5">
                <h2 className="text-base font-semibold text-ink">{promotion.title}</h2>
                {promotion.description ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{promotion.description}</p>
                ) : null}
                <p className="mt-3 text-xs text-muted">
                  Valid {new Date(promotion.startDate).toLocaleDateString()} –{" "}
                  {new Date(promotion.endDate).toLocaleDateString()}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

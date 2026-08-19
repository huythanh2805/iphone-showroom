import Image from "next/image";
import Link from "next/link";
import type { PromotionDto } from "@repo/types";

export function PromotionsSection({ promotions }: { promotions: PromotionDto[] }) {
  if (promotions.length === 0) return null;

  return (
    <section className="border-y border-border bg-surface">
      <div className="container-page py-14">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">Current Promotions</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {promotions.map((promotion) => (
            <Link
              key={promotion.id}
              href={promotion.linkUrl ?? "/promotions"}
              className="group flex overflow-hidden rounded-card border border-border bg-background"
            >
              {promotion.bannerUrl ? (
                <div className="relative aspect-[4/3] w-40 shrink-0 sm:w-48">
                  <Image src={promotion.bannerUrl} alt={promotion.title} fill className="object-cover" />
                </div>
              ) : null}
              <div className="flex flex-col justify-center p-5">
                <p className="text-sm font-semibold text-ink group-hover:underline">{promotion.title}</p>
                {promotion.description ? (
                  <p className="mt-1 text-xs text-muted line-clamp-2">{promotion.description}</p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

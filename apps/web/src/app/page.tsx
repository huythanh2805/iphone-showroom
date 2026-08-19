import type {
  ProductVariantSummaryDto,
  PromotionDto,
  StoreGalleryImageDto,
  StoreInfoDto,
} from "@repo/types";
import { apiGet, apiGetPaginated } from "@/lib/api";
import { Hero } from "@/components/home/Hero";
import { ProductRail } from "@/components/home/ProductRail";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ConditionSection } from "@/components/home/ConditionSection";
import { PromotionsSection } from "@/components/home/PromotionsSection";
import { StoreExperience } from "@/components/home/StoreExperience";
import { Reviews } from "@/components/home/Reviews";
import { LocationSection } from "@/components/home/LocationSection";
import { CtaSection } from "@/components/home/CtaSection";

async function safeFetch<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [store, featured, latest, promotions, gallery] = await Promise.all([
    safeFetch<StoreInfoDto | null>(apiGet("/store", undefined, { revalidate: 300 }), null),
    safeFetch<{ items: ProductVariantSummaryDto[] }>(
      apiGetPaginated("/products", { sort: "featured", limit: 8 }),
      { items: [] },
    ),
    safeFetch<{ items: ProductVariantSummaryDto[] }>(
      apiGetPaginated("/products", { sort: "newest", limit: 8 }),
      { items: [] },
    ),
    safeFetch<PromotionDto[]>(apiGet("/promotions", undefined, { revalidate: 120 }), []),
    safeFetch<StoreGalleryImageDto[]>(apiGet("/store/gallery", undefined, { revalidate: 300 }), []),
  ]);

  return (
    <>
      <Hero store={store} />
      <ProductRail
        title="Featured iPhones"
        description="Hand-picked by our team"
        variants={featured.items}
        viewAllHref="/products?sort=featured"
      />
      <WhyChooseUs />
      <ConditionSection />
      <ProductRail
        title="Latest Arrivals"
        description="Just inspected and listed"
        variants={latest.items}
        viewAllHref="/products?sort=newest"
      />
      <PromotionsSection promotions={promotions} />
      <StoreExperience images={gallery} />
      <Reviews />
      <LocationSection store={store} />
      <CtaSection store={store} />
    </>
  );
}

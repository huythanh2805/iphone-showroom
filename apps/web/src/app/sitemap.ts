import type { MetadataRoute } from "next";
import type { ProductVariantSummaryDto } from "@repo/types";
import { apiGetPaginated } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

async function getAllVariantSlugs(): Promise<string[]> {
  const slugs: string[] = [];
  let page = 1;
  const limit = 100;

  for (let i = 0; i < 20; i += 1) {
    const { items, meta } = await apiGetPaginated<ProductVariantSummaryDto>("/products", { page, limit });
    slugs.push(...items.map((item) => item.slug));
    if (page >= meta.totalPages) break;
    page += 1;
  }

  return slugs;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/products`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/store`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/promotions`, changeFrequency: "daily", priority: 0.5 },
  ];

  const slugs = await getAllVariantSlugs().catch(() => []);
  const productRoutes: MetadataRoute.Sitemap = slugs.map((slug) => ({
    url: `${SITE_URL}/products/${slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}

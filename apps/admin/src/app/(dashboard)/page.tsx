import type { Metadata } from "next";
import Link from "next/link";
import type { AdminProductSummaryResponseDto, PromotionResponseDto } from "@repo/types";
import { apiGet, apiGetPaginated } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = getCurrentUser();
  const [{ meta: productMeta }, promotions] = await Promise.all([
    apiGetPaginated<AdminProductSummaryResponseDto>("/admin/products?page=1&limit=1"),
    apiGet<PromotionResponseDto[]>("/admin/promotions"),
  ]);

  const publishedCount = await apiGetPaginated<AdminProductSummaryResponseDto>(
    "/admin/products?page=1&limit=1&isPublished=true",
  );

  const activePromotions = promotions.filter((p) => p.isActive).length;

  const stats = [
    { label: "Total Products", value: productMeta.total, href: "/products" },
    { label: "Published Products", value: publishedCount.meta.total, href: "/products?isPublished=true" },
    { label: "Active Promotions", value: activePromotions, href: "/promotions" },
  ];

  return (
    <div>
      <PageHeader title={`Welcome${user ? `, ${user.name}` : ""}`} description="Here's what's happening in your showroom." />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="card block hover:shadow-card">
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{stat.label}</p>
            <p className="mt-2 text-3xl font-semibold text-ink">{stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="card mt-6">
        <h2 className="text-sm font-semibold text-ink">Quick Links</h2>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <Link href="/products/new" className="text-accent hover:underline">
            + Add a product
          </Link>
          <Link href="/promotions" className="text-accent hover:underline">
            Manage promotions
          </Link>
          <Link href="/store" className="text-accent hover:underline">
            Update store info
          </Link>
        </div>
      </div>
    </div>
  );
}

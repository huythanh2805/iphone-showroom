import type { Metadata } from "next";
import type { BrandResponseDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateBrandForm } from "./BrandForm";
import { BrandRow } from "./BrandRow";

export const metadata: Metadata = { title: "Brands" };

export default async function BrandsPage() {
  const brands = await apiGet<BrandResponseDto[]>("/admin/brands");

  return (
    <div>
      <PageHeader title="Brands" description="Manage the device brands sold in your showroom." />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <CreateBrandForm />

        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="px-4 py-3 font-medium text-muted">Name</th>
                <th className="px-4 py-3 font-medium text-muted">Description</th>
                <th className="px-4 py-3 font-medium text-muted">Status</th>
                <th className="px-4 py-3 font-medium text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {brands.map((brand) => (
                <BrandRow key={brand.id} brand={brand} />
              ))}
            </tbody>
          </table>
          {brands.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">No brands yet. Add your first one.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

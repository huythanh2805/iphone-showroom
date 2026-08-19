import type { Metadata } from "next";
import type { BrandResponseDto, CategoryResponseDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateProductForm } from "@/components/products/ProductForm";

export const metadata: Metadata = { title: "Add Product" };

export default async function NewProductPage() {
  const [brands, categories] = await Promise.all([
    apiGet<BrandResponseDto[]>("/admin/brands"),
    apiGet<CategoryResponseDto[]>("/admin/categories"),
  ]);

  return (
    <div>
      <PageHeader title="Add Product" description="Create a new iPhone model. You can add variants after saving." />
      <CreateProductForm brands={brands} categories={categories} />
    </div>
  );
}

import type { Metadata } from "next";
import type { AdminProductDetailResponseDto, BrandResponseDto, CategoryResponseDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { EditProductForm } from "@/components/products/EditProductForm";
import { ProductStatusPanel } from "@/components/products/ProductStatusPanel";
import { VariantCard } from "@/components/products/VariantCard";
import { AddVariantForm } from "@/components/products/AddVariantForm";

export const metadata: Metadata = { title: "Edit Product" };

interface ProductDetailPageProps {
  params: { id: string };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const [product, brands, categories] = await Promise.all([
    apiGet<AdminProductDetailResponseDto>(`/admin/products/${params.id}`),
    apiGet<BrandResponseDto[]>("/admin/brands"),
    apiGet<CategoryResponseDto[]>("/admin/categories"),
  ]);

  return (
    <div>
      <PageHeader title={product.name} description={`/products/${product.slug}`} />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <EditProductForm product={product} brands={brands} categories={categories} />
        <ProductStatusPanel product={product} />
      </div>

      <div className="mt-10">
        <h2 className="mb-4 text-lg font-semibold text-ink">Variants</h2>
        <div className="space-y-4">
          {product.variants.map((variant) => (
            <VariantCard key={variant.id} variant={variant} productId={product.id} />
          ))}
          <AddVariantForm productId={product.id} />
        </div>
      </div>
    </div>
  );
}

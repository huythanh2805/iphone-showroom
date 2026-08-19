import type { Metadata } from "next";
import Link from "next/link";
import type { AdminProductSummaryResponseDto } from "@repo/types";
import { Badge, Button } from "@repo/ui";
import { apiGetPaginated } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { DataTable, type Column } from "@/components/ui/DataTable";

export const metadata: Metadata = { title: "Products" };

interface ProductsPageProps {
  searchParams: { search?: string; page?: string };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const page = Number(searchParams.page ?? "1") || 1;
  const search = searchParams.search ?? "";

  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search) params.set("search", search);

  const { items: products, meta } = await apiGetPaginated<AdminProductSummaryResponseDto>(
    `/admin/products?${params.toString()}`,
  );

  const columns: Column<AdminProductSummaryResponseDto>[] = [
    {
      header: "Product",
      render: (product) => (
        <Link href={`/products/${product.id}`} className="font-medium text-ink hover:underline">
          {product.name}
        </Link>
      ),
    },
    { header: "Brand", render: (product) => product.brandName },
    { header: "Category", render: (product) => product.categoryName },
    {
      header: "Variants",
      render: (product) => `${product.publishedVariantCount}/${product.variantCount} published`,
    },
    {
      header: "Status",
      render: (product) => (
        <div className="flex gap-1.5">
          <Badge tone={product.isPublished ? "success" : "neutral"}>
            {product.isPublished ? "Published" : "Draft"}
          </Badge>
          {product.isFeatured ? <Badge tone="accent">Featured</Badge> : null}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${meta.total} product models`}
        action={
          <Link href="/products/new">
            <Button>Add Product</Button>
          </Link>
        }
      />

      <form className="mb-4 max-w-sm">
        <input
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="input"
        />
      </form>

      <DataTable
        columns={columns}
        rows={products}
        emptyTitle="No products yet"
        emptyDescription="Add your first iPhone model to get started."
      />

      {meta.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 ? (
            <Link
              href={`/products?page=${page - 1}${search ? `&search=${search}` : ""}`}
              className="text-accent hover:underline"
            >
              Previous
            </Link>
          ) : null}
          <span className="text-muted">
            Page {meta.page} of {meta.totalPages}
          </span>
          {page < meta.totalPages ? (
            <Link
              href={`/products?page=${page + 1}${search ? `&search=${search}` : ""}`}
              className="text-accent hover:underline"
            >
              Next
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

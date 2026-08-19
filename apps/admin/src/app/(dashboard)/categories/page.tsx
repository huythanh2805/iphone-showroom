import type { Metadata } from "next";
import type { CategoryResponseDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { CreateCategoryForm } from "./CategoryForm";
import { CategoryRow } from "./CategoryRow";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await apiGet<CategoryResponseDto[]>("/admin/categories");

  return (
    <div>
      <PageHeader title="Categories" description="Group products for browsing and filtering." />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <CreateCategoryForm />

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
              {categories.map((category) => (
                <CategoryRow key={category.id} category={category} />
              ))}
            </tbody>
          </table>
          {categories.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted">No categories yet. Add your first one.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

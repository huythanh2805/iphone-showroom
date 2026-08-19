"use client";

import { useFormState } from "react-dom";
import type { BrandResponseDto, CategoryResponseDto } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createProductAction, type FormState } from "@/lib/actions/products.actions";
import { SpecificationsEditor, type SpecRow } from "./SpecificationsEditor";

const initialState: FormState = {};

export function CreateProductForm({
  brands,
  categories,
}: {
  brands: BrandResponseDto[];
  categories: CategoryResponseDto[];
}) {
  const [state, formAction] = useFormState(createProductAction, initialState);

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      <div className="card space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Product Name
          </label>
          <input id="name" name="name" required className="input mt-2" placeholder="iPhone 15 Pro" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="brandId" className="label">
              Brand
            </label>
            <select id="brandId" name="brandId" required className="input mt-2">
              <option value="">Select brand</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="categoryId" className="label">
              Category
            </label>
            <select id="categoryId" name="categoryId" required className="input mt-2">
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="series" className="label">
            Series
          </label>
          <input id="series" name="series" className="input mt-2" placeholder="iPhone 15" />
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <textarea id="description" name="description" rows={4} className="input mt-2" />
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="isFeatured" className="h-4 w-4" />
          Feature on homepage
        </label>
      </div>

      <div className="card">
        <SpecificationsEditor initial={[] as SpecRow[]} />
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

      <SubmitButton size="lg">Create Product</SubmitButton>
    </form>
  );
}

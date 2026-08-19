"use client";

import { useFormState } from "react-dom";
import type { AdminProductDetailResponseDto, BrandResponseDto, CategoryResponseDto } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { updateProductAction, type FormState } from "@/lib/actions/products.actions";
import { SpecificationsEditor } from "./SpecificationsEditor";

const initialState: FormState = {};

export function EditProductForm({
  product,
  brands,
  categories,
}: {
  product: AdminProductDetailResponseDto;
  brands: BrandResponseDto[];
  categories: CategoryResponseDto[];
}) {
  const [state, formAction] = useFormState(updateProductAction, initialState);

  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={product.id} />

      <div className="card space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Product Name
          </label>
          <input id="name" name="name" defaultValue={product.name} required className="input mt-2" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="brandId" className="label">
              Brand
            </label>
            <select id="brandId" name="brandId" defaultValue={product.brandId} required className="input mt-2">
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
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product.categoryId}
              required
              className="input mt-2"
            >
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
          <input id="series" name="series" defaultValue={product.series ?? ""} className="input mt-2" />
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            defaultValue={product.description ?? ""}
            rows={4}
            className="input mt-2"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" name="isFeatured" defaultChecked={product.isFeatured} className="h-4 w-4" />
          Feature on homepage
        </label>
      </div>

      <div className="card">
        <SpecificationsEditor initial={product.specifications} />
      </div>

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

      <SubmitButton>Save Changes</SubmitButton>
    </form>
  );
}

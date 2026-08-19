"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import type { BrandResponseDto } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createBrandAction, updateBrandAction, type FormState } from "@/lib/actions/brands.actions";

const initialState: FormState = {};

export function CreateBrandForm() {
  const [state, formAction] = useFormState(createBrandAction, initialState);

  return (
    <form action={formAction} className="card space-y-4">
      <h2 className="text-sm font-semibold text-ink">Add Brand</h2>
      <div>
        <label htmlFor="name" className="label">
          Name
        </label>
        <input id="name" name="name" required className="input mt-2" placeholder="Apple" />
      </div>
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea id="description" name="description" rows={2} className="input mt-2" />
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Add Brand</SubmitButton>
    </form>
  );
}

export function EditBrandForm({ brand, onDone }: { brand: BrandResponseDto; onDone: () => void }) {
  const [state, formAction] = useFormState(updateBrandAction, initialState);

  useEffect(() => {
    if (state !== initialState && !state.error) {
      onDone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-border bg-background p-4">
      <input type="hidden" name="id" value={brand.id} />
      <div>
        <label className="label">Name</label>
        <input name="name" defaultValue={brand.name} required className="input mt-2" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea name="description" defaultValue={brand.description ?? ""} rows={2} className="input mt-2" />
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input type="checkbox" name="isActive" defaultChecked={brand.isActive} className="h-4 w-4" />
        Active
      </label>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <div className="flex gap-2">
        <SubmitButton size="sm">Save</SubmitButton>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-surface"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

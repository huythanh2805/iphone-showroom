"use client";

import { useEffect } from "react";
import { useFormState } from "react-dom";
import type { CategoryResponseDto } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import {
  createCategoryAction,
  updateCategoryAction,
} from "@/lib/actions/categories.actions";
import type { FormState } from "@/lib/actions/brands.actions";

const initialState: FormState = {};

export function CreateCategoryForm() {
  const [state, formAction] = useFormState(createCategoryAction, initialState);

  return (
    <form action={formAction} className="card space-y-4">
      <h2 className="text-sm font-semibold text-ink">Add Category</h2>
      <div>
        <label htmlFor="name" className="label">
          Name
        </label>
        <input id="name" name="name" required className="input mt-2" placeholder="iPhone" />
      </div>
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea id="description" name="description" rows={2} className="input mt-2" />
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Add Category</SubmitButton>
    </form>
  );
}

export function EditCategoryForm({
  category,
  onDone,
}: {
  category: CategoryResponseDto;
  onDone: () => void;
}) {
  const [state, formAction] = useFormState(updateCategoryAction, initialState);

  useEffect(() => {
    if (state !== initialState && !state.error) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form action={formAction} className="space-y-3 rounded-lg border border-border bg-background p-4">
      <input type="hidden" name="id" value={category.id} />
      <div>
        <label className="label">Name</label>
        <input name="name" defaultValue={category.name} required className="input mt-2" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea name="description" defaultValue={category.description ?? ""} rows={2} className="input mt-2" />
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input type="checkbox" name="isActive" defaultChecked={category.isActive} className="h-4 w-4" />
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

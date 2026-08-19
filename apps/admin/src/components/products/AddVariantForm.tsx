"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { ConditionGrade, ConditionGradeLabel } from "@repo/types";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createVariantAction, type FormState } from "@/lib/actions/products.actions";
import { ConditionItemsEditor } from "./ConditionItemsEditor";

const initialState: FormState = {};

export function AddVariantForm({ productId }: { productId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction] = useFormState(createVariantAction, initialState);

  useEffect(() => {
    if (state !== initialState && !state.error) setIsOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full rounded-card border border-dashed border-border py-4 text-sm font-medium text-accent hover:bg-surface"
      >
        + Add Variant
      </button>
    );
  }

  return (
    <form action={formAction} className="card space-y-4">
      <input type="hidden" name="productId" value={productId} />
      <h3 className="text-sm font-semibold text-ink">New Variant</h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className="label">Storage (GB)</label>
          <input name="storageGb" type="number" required className="input mt-2" placeholder="256" />
        </div>
        <div>
          <label className="label">Color</label>
          <input name="color" required className="input mt-2" placeholder="Natural Titanium" />
        </div>
        <div>
          <label className="label">Condition</label>
          <select name="conditionGrade" required className="input mt-2" defaultValue="">
            <option value="" disabled>
              Select
            </option>
            {Object.values(ConditionGrade).map((grade) => (
              <option key={grade} value={grade}>
                {ConditionGradeLabel[grade]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Battery %</label>
          <input name="batteryHealthPct" type="number" min={0} max={100} required className="input mt-2" />
        </div>
        <div>
          <label className="label">Price (VND)</label>
          <input name="price" type="number" required className="input mt-2" />
        </div>
        <div>
          <label className="label">Original Price</label>
          <input name="originalPrice" type="number" className="input mt-2" />
        </div>
        <div>
          <label className="label">Warranty (months)</label>
          <input name="warrantyMonths" type="number" defaultValue={0} className="input mt-2" />
        </div>
        <div>
          <label className="label">SKU</label>
          <input name="sku" className="input mt-2" />
        </div>
      </div>

      <ConditionItemsEditor />

      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

      <div className="flex gap-2">
        <SubmitButton size="sm">Add Variant</SubmitButton>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-background"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

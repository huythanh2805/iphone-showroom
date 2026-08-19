"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { createPromotionAction, type FormState } from "@/lib/actions/promotions.actions";

const initialState: FormState = {};

export function CreatePromotionForm() {
  const [state, formAction] = useFormState(createPromotionAction, initialState);

  return (
    <form action={formAction} className="card space-y-4">
      <h2 className="text-sm font-semibold text-ink">New Promotion</h2>
      <div>
        <label className="label">Title</label>
        <input name="title" required className="input mt-2" placeholder="Back to School Sale" />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea name="description" rows={2} className="input mt-2" />
      </div>
      <div>
        <label className="label">Link URL (optional)</label>
        <input name="linkUrl" className="input mt-2" placeholder="/products?brand=apple" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Start Date</label>
          <input name="startDate" type="date" required className="input mt-2" />
        </div>
        <div>
          <label className="label">End Date</label>
          <input name="endDate" type="date" required className="input mt-2" />
        </div>
      </div>
      {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}
      <SubmitButton>Create Promotion</SubmitButton>
    </form>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import type { AdminVariantResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { ConditionGrade, ConditionGradeLabel } from "@repo/types";
import { formatPrice } from "@/lib/format";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { SubmitButton } from "@/components/ui/SubmitButton";
import {
  deleteVariantAction,
  publishVariantAction,
  updateAvailabilityAction,
  updateVariantAction,
  type FormState,
} from "@/lib/actions/products.actions";
import { ConditionItemsEditor } from "./ConditionItemsEditor";
import { VariantImageManager } from "./VariantImageManager";

const AVAILABILITY_OPTIONS = ["IN_STOCK", "RESERVED", "SOLD", "DISCONTINUED"];
const initialState: FormState = {};

export function VariantCard({ variant, productId }: { variant: AdminVariantResponseDto; productId: string }) {
  const [isEditing, setIsEditing] = useState(false);
  const [state, formAction] = useFormState(updateVariantAction, initialState);

  useEffect(() => {
    if (state !== initialState && !state.error) setIsEditing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">
            {variant.storageGb}GB · {variant.color}
          </p>
          <p className="text-xs text-muted">
            {ConditionGradeLabel[variant.conditionGrade]} · Battery {variant.batteryHealthPct}% ·{" "}
            {formatPrice(variant.price)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone={variant.isPublished ? "success" : "neutral"}>
            {variant.isPublished ? "Published" : "Draft"}
          </Badge>
          <Badge tone={variant.availability === "IN_STOCK" ? "success" : "neutral"}>
            {variant.availability.replace("_", " ")}
          </Badge>
        </div>
      </div>

      <VariantImageManager variantId={variant.id} productId={productId} images={variant.images} />

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
        <form action={publishVariantAction}>
          <input type="hidden" name="id" value={variant.id} />
          <input type="hidden" name="productId" value={productId} />
          <input type="hidden" name="isPublished" value={(!variant.isPublished).toString()} />
          <button
            type="submit"
            disabled={!variant.isPublished && variant.images.length === 0}
            className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            title={
              !variant.isPublished && variant.images.length === 0
                ? "Add at least one image before publishing"
                : undefined
            }
          >
            {variant.isPublished ? "Unpublish" : "Publish"}
          </button>
        </form>

        <form action={updateAvailabilityAction} className="flex items-center gap-2">
          <input type="hidden" name="id" value={variant.id} />
          <input type="hidden" name="productId" value={productId} />
          <select
            name="availability"
            defaultValue={variant.availability}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
          >
            {AVAILABILITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option.replace("_", " ")}
              </option>
            ))}
          </select>
        </form>

        <button
          type="button"
          onClick={() => setIsEditing((v) => !v)}
          className="text-xs font-medium text-accent hover:underline"
        >
          {isEditing ? "Cancel" : "Edit Details"}
        </button>

        <DeleteButton
          action={deleteVariantAction}
          hiddenFields={{ id: variant.id, productId }}
          label="Delete"
          confirmMessage={`Delete the ${variant.storageGb}GB ${variant.color} variant?`}
        />
      </div>

      {isEditing ? (
        <form action={formAction} className="space-y-4 border-t border-border pt-4">
          <input type="hidden" name="id" value={variant.id} />
          <input type="hidden" name="productId" value={productId} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="label">Storage (GB)</label>
              <input name="storageGb" type="number" defaultValue={variant.storageGb} className="input mt-2" />
            </div>
            <div>
              <label className="label">Color</label>
              <input name="color" defaultValue={variant.color} className="input mt-2" />
            </div>
            <div>
              <label className="label">Condition</label>
              <select name="conditionGrade" defaultValue={variant.conditionGrade} className="input mt-2">
                {Object.values(ConditionGrade).map((grade) => (
                  <option key={grade} value={grade}>
                    {ConditionGradeLabel[grade]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Battery %</label>
              <input
                name="batteryHealthPct"
                type="number"
                min={0}
                max={100}
                defaultValue={variant.batteryHealthPct}
                className="input mt-2"
              />
            </div>
            <div>
              <label className="label">Price (VND)</label>
              <input name="price" type="number" defaultValue={variant.price} className="input mt-2" />
            </div>
            <div>
              <label className="label">Original Price</label>
              <input
                name="originalPrice"
                type="number"
                defaultValue={variant.originalPrice ?? ""}
                className="input mt-2"
              />
            </div>
            <div>
              <label className="label">Warranty (months)</label>
              <input
                name="warrantyMonths"
                type="number"
                defaultValue={variant.warrantyMonths}
                className="input mt-2"
              />
            </div>
            <div>
              <label className="label">SKU</label>
              <input name="sku" defaultValue={variant.sku ?? ""} className="input mt-2" />
            </div>
            <div>
              <label className="label">Quantity Available</label>
              <input
                name="quantityAvailable"
                type="number"
                min={0}
                defaultValue={variant.quantityAvailable}
                className="input mt-2"
              />
            </div>
          </div>

          <ConditionItemsEditor initial={variant.conditionItems} />

          {state.error ? <p className="text-sm text-red-600">{state.error}</p> : null}

          <SubmitButton size="sm">Save Variant</SubmitButton>
        </form>
      ) : null}
    </div>
  );
}

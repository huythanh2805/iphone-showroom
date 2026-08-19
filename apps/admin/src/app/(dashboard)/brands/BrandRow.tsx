"use client";

import { useState } from "react";
import type { BrandResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteBrandAction } from "@/lib/actions/brands.actions";
import { EditBrandForm } from "./BrandForm";

export function BrandRow({ brand }: { brand: BrandResponseDto }) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <tr>
        <td colSpan={4} className="px-4 py-3">
          <EditBrandForm brand={brand} onDone={() => setIsEditing(false)} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-border last:border-none hover:bg-background/60">
      <td className="px-4 py-3 font-medium text-ink">{brand.name}</td>
      <td className="px-4 py-3 text-muted">{brand.description ?? "—"}</td>
      <td className="px-4 py-3">
        <Badge tone={brand.isActive ? "success" : "neutral"}>{brand.isActive ? "Active" : "Inactive"}</Badge>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-accent hover:underline"
          >
            Edit
          </button>
          <DeleteButton
            action={deleteBrandAction}
            hiddenFields={{ id: brand.id }}
            confirmMessage={`Delete brand "${brand.name}"? Products using it must be removed first.`}
          />
        </div>
      </td>
    </tr>
  );
}

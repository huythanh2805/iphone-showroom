"use client";

import { useState } from "react";
import type { CategoryResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteCategoryAction } from "@/lib/actions/categories.actions";
import { EditCategoryForm } from "./CategoryForm";

export function CategoryRow({ category }: { category: CategoryResponseDto }) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <tr>
        <td colSpan={4} className="px-4 py-3">
          <EditCategoryForm category={category} onDone={() => setIsEditing(false)} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-b border-border last:border-none hover:bg-background/60">
      <td className="px-4 py-3 font-medium text-ink">{category.name}</td>
      <td className="px-4 py-3 text-muted">{category.description ?? "—"}</td>
      <td className="px-4 py-3">
        <Badge tone={category.isActive ? "success" : "neutral"}>
          {category.isActive ? "Active" : "Inactive"}
        </Badge>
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
            action={deleteCategoryAction}
            hiddenFields={{ id: category.id }}
            confirmMessage={`Delete category "${category.name}"? Products using it must be removed first.`}
          />
        </div>
      </td>
    </tr>
  );
}

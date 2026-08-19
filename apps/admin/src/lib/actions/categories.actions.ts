"use server";

import { revalidatePath } from "next/cache";
import type { CategoryResponseDto } from "@repo/types";
import { apiDelete, apiPatch, apiPost, ApiError } from "../api";
import type { FormState } from "./brands.actions";

export async function createCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    return { error: "Name is required" };
  }

  try {
    await apiPost<CategoryResponseDto>("/admin/categories", { name, description: description || undefined });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create category" };
  }

  revalidatePath("/categories");
  return {};
}

export async function updateCategoryAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const isActive = formData.get("isActive") === "on";

  try {
    await apiPatch<CategoryResponseDto>(`/admin/categories/${id}`, {
      name: name || undefined,
      description,
      isActive,
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update category" };
  }

  revalidatePath("/categories");
  return {};
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/categories/${id}`).catch(() => undefined);
  revalidatePath("/categories");
}

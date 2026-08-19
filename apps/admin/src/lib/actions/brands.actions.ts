"use server";

import { revalidatePath } from "next/cache";
import type { BrandResponseDto } from "@repo/types";
import { apiDelete, apiPatch, apiPost, ApiError } from "../api";

export interface FormState {
  error?: string;
}

export async function createBrandAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    return { error: "Name is required" };
  }

  try {
    await apiPost<BrandResponseDto>("/admin/brands", { name, description: description || undefined });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create brand" };
  }

  revalidatePath("/brands");
  return {};
}

export async function updateBrandAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const isActive = formData.get("isActive") === "on";

  try {
    await apiPatch<BrandResponseDto>(`/admin/brands/${id}`, {
      name: name || undefined,
      description,
      isActive,
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update brand" };
  }

  revalidatePath("/brands");
  return {};
}

export async function deleteBrandAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/brands/${id}`).catch(() => undefined);
  revalidatePath("/brands");
}

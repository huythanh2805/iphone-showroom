"use server";

import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost, ApiError } from "../api";

export interface FormState {
  error?: string;
}

export async function createPromotionAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const linkUrl = String(formData.get("linkUrl") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");

  if (!title || !startDate || !endDate) {
    return { error: "Title, start date, and end date are required" };
  }

  try {
    await apiPost("/admin/promotions", {
      title,
      description: description || undefined,
      linkUrl: linkUrl || undefined,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create promotion" };
  }

  revalidatePath("/promotions");
  return {};
}

export async function togglePromotionAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";
  await apiPatch(`/admin/promotions/${id}`, { isActive }).catch(() => undefined);
  revalidatePath("/promotions");
}

export async function deletePromotionAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/promotions/${id}`).catch(() => undefined);
  revalidatePath("/promotions");
}

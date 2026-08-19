"use server";

import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost, ApiError } from "../api";

export interface FormState {
  error?: string;
}

export async function createUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "STAFF");

  if (!email || !name || password.length < 8) {
    return { error: "Email, name, and an 8+ character password are required" };
  }

  try {
    await apiPost("/admin/users", { email, name, password, role });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create user" };
  }

  revalidatePath("/users");
  return {};
}

export async function toggleUserActiveAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const isActive = formData.get("isActive") === "true";
  await apiPatch(`/admin/users/${id}`, { isActive }).catch(() => undefined);
  revalidatePath("/users");
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/users/${id}`).catch(() => undefined);
  revalidatePath("/users");
}

"use server";

import { revalidatePath } from "next/cache";
import type { MediaResponseDto } from "@repo/types";
import { apiDelete, apiUpload, ApiError } from "../api";

export interface FormState {
  error?: string;
}

export async function uploadMediaAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Please choose a file" };
  }

  try {
    const uploadForm = new FormData();
    uploadForm.set("file", file);
    await apiUpload<MediaResponseDto>("/admin/media", uploadForm);
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Upload failed" };
  }

  revalidatePath("/media");
  return {};
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/media/${id}`).catch(() => undefined);
  revalidatePath("/media");
}

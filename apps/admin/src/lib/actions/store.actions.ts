"use server";

import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost, apiUpload, ApiError } from "../api";

export interface FormState {
  error?: string;
}

export async function updateStoreAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const fields = [
    "name",
    "tagline",
    "description",
    "phone",
    "zaloLink",
    "messengerLink",
    "facebookLink",
    "instagramLink",
    "defaultSeoTitle",
    "defaultSeoDescription",
  ] as const;

  const payload: Record<string, string> = {};
  for (const field of fields) {
    payload[field] = String(formData.get(field) ?? "").trim();
  }

  try {
    await apiPatch("/admin/store", payload);
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update store info" };
  }

  revalidatePath("/store");
  return {};
}

export async function createLocationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const addressLine = String(formData.get("addressLine") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();

  if (!name || !addressLine || !city) {
    return { error: "Name, address, and city are required" };
  }

  try {
    await apiPost("/admin/store/locations", {
      name,
      addressLine,
      city,
      ward: String(formData.get("ward") ?? "").trim() || undefined,
      phone: String(formData.get("phone") ?? "").trim() || undefined,
      mapEmbedUrl: String(formData.get("mapEmbedUrl") ?? "").trim() || undefined,
      isPrimary: formData.get("isPrimary") === "on",
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create location" };
  }

  revalidatePath("/store/locations");
  return {};
}

export async function updateLocationAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");

  try {
    await apiPatch(`/admin/store/locations/${id}`, {
      name: String(formData.get("name") ?? "").trim() || undefined,
      addressLine: String(formData.get("addressLine") ?? "").trim() || undefined,
      city: String(formData.get("city") ?? "").trim() || undefined,
      ward: String(formData.get("ward") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      mapEmbedUrl: String(formData.get("mapEmbedUrl") ?? "").trim(),
      isPrimary: formData.get("isPrimary") === "on",
      isActive: formData.get("isActive") === "on",
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update location" };
  }

  revalidatePath("/store/locations");
  return {};
}

export async function deleteLocationAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/store/locations/${id}`).catch(() => undefined);
  revalidatePath("/store/locations");
}

export async function updateHoursAction(formData: FormData): Promise<void> {
  const locationId = String(formData.get("locationId") ?? "");
  const hours = Array.from({ length: 7 }, (_, dayOfWeek) => {
    const isClosed = formData.get(`closed_${dayOfWeek}`) === "on";
    return {
      dayOfWeek,
      isClosed,
      openTime: isClosed ? undefined : String(formData.get(`open_${dayOfWeek}`) ?? "09:00"),
      closeTime: isClosed ? undefined : String(formData.get(`close_${dayOfWeek}`) ?? "20:00"),
    };
  });

  await apiPatch(`/admin/store/locations/${locationId}/hours`, { hours }).catch(() => undefined);
  revalidatePath("/store/locations");
}

export async function addGalleryImageAction(formData: FormData): Promise<void> {
  const file = formData.get("file");
  const locationId = String(formData.get("locationId") ?? "");

  if (file instanceof File && file.size > 0) {
    const uploadForm = new FormData();
    uploadForm.set("file", file);
    const media = await apiUpload<{ id: string }>("/admin/media", uploadForm);
    await apiPost("/admin/store/gallery", { mediaId: media.id, locationId: locationId || undefined });
  }

  revalidatePath("/store/gallery");
}

export async function removeGalleryImageAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/store/gallery/${id}`).catch(() => undefined);
  revalidatePath("/store/gallery");
}

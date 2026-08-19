"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { apiDelete, apiPatch, apiPost, apiUpload, ApiError } from "../api";

export interface FormState {
  error?: string;
}

function parseSpecifications(formData: FormData): { group: string; label: string; value: string; sortOrder: number }[] {
  const groups = formData.getAll("spec_group");
  const labels = formData.getAll("spec_label");
  const values = formData.getAll("spec_value");

  const specs: { group: string; label: string; value: string; sortOrder: number }[] = [];
  for (let i = 0; i < labels.length; i += 1) {
    const label = String(labels[i] ?? "").trim();
    const value = String(values[i] ?? "").trim();
    const group = String(groups[i] ?? "General").trim() || "General";
    if (label && value) {
      specs.push({ group, label, value, sortOrder: i });
    }
  }
  return specs;
}

function parseConditionItems(formData: FormData): { label: string; value: string; sortOrder: number }[] {
  const labels = formData.getAll("condition_label");
  const values = formData.getAll("condition_value");

  const items: { label: string; value: string; sortOrder: number }[] = [];
  for (let i = 0; i < labels.length; i += 1) {
    const label = String(labels[i] ?? "").trim();
    const value = String(values[i] ?? "").trim();
    if (label && value) {
      items.push({ label, value, sortOrder: i });
    }
  }
  return items;
}

export async function createProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const brandId = String(formData.get("brandId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const series = String(formData.get("series") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const isFeatured = formData.get("isFeatured") === "on";

  if (!name || !brandId || !categoryId) {
    return { error: "Name, brand, and category are required" };
  }

  let productId: string;
  try {
    const product = await apiPost<{ id: string }>("/admin/products", {
      name,
      brandId,
      categoryId,
      series: series || undefined,
      description: description || undefined,
      isFeatured,
      specifications: parseSpecifications(formData),
    });
    productId = product.id;
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create product" };
  }

  revalidatePath("/products");
  redirect(`/products/${productId}`);
}

export async function updateProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const brandId = String(formData.get("brandId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const series = String(formData.get("series") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const isFeatured = formData.get("isFeatured") === "on";

  try {
    await apiPatch(`/admin/products/${id}`, {
      name: name || undefined,
      brandId: brandId || undefined,
      categoryId: categoryId || undefined,
      series,
      description,
      isFeatured,
      specifications: parseSpecifications(formData),
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update product" };
  }

  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
  return {};
}

export async function publishProductAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const isPublished = formData.get("isPublished") === "true";
  await apiPatch(`/admin/products/${id}/publish`, { isPublished }).catch(() => undefined);
  revalidatePath(`/products/${id}`);
  revalidatePath("/products");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  await apiDelete(`/admin/products/${id}`).catch(() => undefined);
  revalidatePath("/products");
  redirect("/products");
}

export async function createVariantAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const productId = String(formData.get("productId") ?? "");
  const color = String(formData.get("color") ?? "").trim();
  const storageGb = Number(formData.get("storageGb"));
  const conditionGrade = String(formData.get("conditionGrade") ?? "");
  const batteryHealthPct = Number(formData.get("batteryHealthPct"));
  const price = Number(formData.get("price"));
  const originalPriceRaw = String(formData.get("originalPrice") ?? "");
  const warrantyMonths = Number(formData.get("warrantyMonths") ?? 0);
  const sku = String(formData.get("sku") ?? "").trim();

  if (!color || !storageGb || !conditionGrade || Number.isNaN(batteryHealthPct) || Number.isNaN(price)) {
    return { error: "Please fill in all required variant fields" };
  }

  try {
    await apiPost(`/admin/products/${productId}/variants`, {
      color,
      storageGb,
      conditionGrade,
      batteryHealthPct,
      price,
      originalPrice: originalPriceRaw ? Number(originalPriceRaw) : undefined,
      warrantyMonths: Number.isNaN(warrantyMonths) ? 0 : warrantyMonths,
      sku: sku || undefined,
      conditionItems: parseConditionItems(formData),
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to create variant" };
  }

  revalidatePath(`/products/${productId}`);
  return {};
}

export async function updateVariantAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const color = String(formData.get("color") ?? "").trim();
  const storageGb = Number(formData.get("storageGb"));
  const conditionGrade = String(formData.get("conditionGrade") ?? "");
  const batteryHealthPct = Number(formData.get("batteryHealthPct"));
  const price = Number(formData.get("price"));
  const originalPriceRaw = String(formData.get("originalPrice") ?? "");
  const warrantyMonths = Number(formData.get("warrantyMonths") ?? 0);
  const sku = String(formData.get("sku") ?? "").trim();
  const quantityAvailable = Number(formData.get("quantityAvailable") ?? 1);

  try {
    await apiPatch(`/admin/variants/${id}`, {
      color: color || undefined,
      storageGb: storageGb || undefined,
      conditionGrade: conditionGrade || undefined,
      batteryHealthPct: Number.isNaN(batteryHealthPct) ? undefined : batteryHealthPct,
      price: Number.isNaN(price) ? undefined : price,
      originalPrice: originalPriceRaw ? Number(originalPriceRaw) : null,
      warrantyMonths: Number.isNaN(warrantyMonths) ? undefined : warrantyMonths,
      sku,
      quantityAvailable: Number.isNaN(quantityAvailable) ? undefined : quantityAvailable,
      conditionItems: parseConditionItems(formData),
    });
  } catch (error) {
    return { error: error instanceof ApiError ? error.message : "Failed to update variant" };
  }

  revalidatePath(`/products/${productId}`);
  return {};
}

export async function publishVariantAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const isPublished = formData.get("isPublished") === "true";
  await apiPatch(`/admin/variants/${id}/publish`, { isPublished }).catch(() => undefined);
  revalidatePath(`/products/${productId}`);
}

export async function updateAvailabilityAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const availability = String(formData.get("availability") ?? "IN_STOCK");
  await apiPatch(`/admin/variants/${id}/availability`, { availability }).catch(() => undefined);
  revalidatePath(`/products/${productId}`);
}

export async function deleteVariantAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const productId = String(formData.get("productId") ?? "");
  await apiDelete(`/admin/variants/${id}`).catch(() => undefined);
  revalidatePath(`/products/${productId}`);
}

export async function addVariantImageAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get("variantId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  const file = formData.get("file");

  if (file instanceof File && file.size > 0) {
    const uploadForm = new FormData();
    uploadForm.set("file", file);
    const media = await apiUpload<{ id: string }>("/admin/media", uploadForm);
    await apiPost(`/admin/variants/${variantId}/images`, { mediaId: media.id });
  }

  revalidatePath(`/products/${productId}`);
}

export async function removeVariantImageAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get("variantId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  await apiDelete(`/admin/variants/${variantId}/images/${imageId}`).catch(() => undefined);
  revalidatePath(`/products/${productId}`);
}

export async function setPrimaryImageAction(formData: FormData): Promise<void> {
  const variantId = String(formData.get("variantId") ?? "");
  const imageId = String(formData.get("imageId") ?? "");
  const productId = String(formData.get("productId") ?? "");
  await apiPatch(`/admin/variants/${variantId}/images/${imageId}/primary`).catch(() => undefined);
  revalidatePath(`/products/${productId}`);
}

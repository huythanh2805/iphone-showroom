import "server-only";
import { redirect } from "next/navigation";
import type { ApiResponse, PaginationMeta } from "@repo/types";
import { clearSession, getAccessToken } from "./session";

export const API_URL = process.env.API_URL ?? "http://localhost:3333/api/v1";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: { field?: string; message: string }[],
  ) {
    super(message);
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  cache?: RequestCache;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = getAccessToken();

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: options.cache ?? "no-store",
  });

  if (response.status === 401) {
    clearSession();
    redirect("/login");
  }

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    throw new ApiError(json.error.message, response.status, json.error.code, json.error.details);
  }

  return json.data;
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path, { method: "GET" });
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "POST", body });
}

export function apiPatch<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "PATCH", body });
}

export function apiDelete<T = void>(path: string): Promise<T> {
  return request<T>(path, { method: "DELETE" });
}

export async function apiGetPaginated<T>(path: string): Promise<{ items: T[]; meta: PaginationMeta }> {
  const token = getAccessToken();
  const response = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  if (response.status === 401) {
    clearSession();
    redirect("/login");
  }

  const json = (await response.json()) as ApiResponse<T[]>;
  if (!json.success) {
    throw new ApiError(json.error.message, response.status, json.error.code, json.error.details);
  }

  return { items: json.data, meta: json.meta ?? { page: 1, limit: json.data.length, total: json.data.length, totalPages: 1 } };
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
    cache: "no-store",
  });

  if (response.status === 401) {
    clearSession();
    redirect("/login");
  }

  const json = (await response.json()) as ApiResponse<T>;
  if (!json.success) {
    throw new ApiError(json.error.message, response.status, json.error.code, json.error.details);
  }

  return json.data;
}

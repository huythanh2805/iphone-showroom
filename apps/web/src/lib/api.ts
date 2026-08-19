import type { ApiResponse, PaginationMeta } from "@repo/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3333/api/v1";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}

/**
 * Thin server-side fetch wrapper. Deliberately not a client-data-fetching
 * library (SWR/React Query) — every caller is a Server Component that can
 * just `await` this, so there is no client cache to manage.
 */
export async function apiGet<T>(
  path: string,
  searchParams?: Record<string, string | number | string[] | undefined>,
  options?: { revalidate?: number },
): Promise<T> {
  const url = new URL(`${API_URL}${path}`);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) url.searchParams.append(key, v);
      } else {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    next: { revalidate: options?.revalidate ?? 60 },
  });

  const body = (await response.json()) as ApiResponse<T>;

  if (!body.success) {
    throw new ApiError(body.error.message, response.status, body.error.code);
  }

  return body.data;
}

export async function apiGetPaginated<T>(
  path: string,
  searchParams?: Record<string, string | number | string[] | undefined>,
  options?: { revalidate?: number },
): Promise<{ items: T[]; meta: PaginationMeta }> {
  const url = new URL(`${API_URL}${path}`);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value === undefined) continue;
      if (Array.isArray(value)) {
        for (const v of value) url.searchParams.append(key, v);
      } else {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const response = await fetch(url.toString(), {
    next: { revalidate: options?.revalidate ?? 60 },
  });
  const body = (await response.json()) as ApiResponse<T[]>;

  if (!body.success) {
    throw new ApiError(body.error.message, response.status, body.error.code);
  }

  return { items: body.data, meta: body.meta ?? { page: 1, limit: body.data.length, total: body.data.length, totalPages: 1 } };
}

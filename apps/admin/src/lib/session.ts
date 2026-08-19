import "server-only";
import { cookies } from "next/headers";
import type { AuthUserDto } from "@repo/types";

const ACCESS_TOKEN_COOKIE = "admin_access_token";
const REFRESH_TOKEN_COOKIE = "admin_refresh_token";
const USER_COOKIE = "admin_user";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setSession(input: { accessToken: string; refreshToken: string; user: AuthUserDto }): void {
  const store = cookies();
  store.set(ACCESS_TOKEN_COOKIE, input.accessToken, { ...COOKIE_OPTIONS, maxAge: 60 * 15 });
  store.set(REFRESH_TOKEN_COOKIE, input.refreshToken, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 7 });
  store.set(USER_COOKIE, JSON.stringify(input.user), { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 24 * 7 });
}

export function clearSession(): void {
  const store = cookies();
  store.delete(ACCESS_TOKEN_COOKIE);
  store.delete(REFRESH_TOKEN_COOKIE);
  store.delete(USER_COOKIE);
}

export function getAccessToken(): string | undefined {
  return cookies().get(ACCESS_TOKEN_COOKIE)?.value;
}

export function getRefreshToken(): string | undefined {
  return cookies().get(REFRESH_TOKEN_COOKIE)?.value;
}

/**
 * The user cookie is httpOnly (not readable by client JS) but not signed —
 * it is only ever used to render a name/role in the UI, never for an
 * authorization decision. Every real authorization check happens on the API
 * against the bearer token, which the API independently verifies.
 */
export function getCurrentUser(): AuthUserDto | null {
  const raw = cookies().get(USER_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUserDto;
  } catch {
    return null;
  }
}

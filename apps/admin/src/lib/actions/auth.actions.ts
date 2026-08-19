"use server";

import { redirect } from "next/navigation";
import type { ApiResponse, LoginResponseDto } from "@repo/types";
import { API_URL } from "../api";
import { clearSession, getRefreshToken, setSession } from "../session";

export interface LoginFormState {
  error?: string;
}

export async function loginAction(_prev: LoginFormState, formData: FormData): Promise<LoginFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  const json = (await response.json()) as ApiResponse<LoginResponseDto>;

  if (!json.success) {
    return { error: json.error.message };
  }

  setSession(json.data);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  const refreshToken = getRefreshToken();
  clearSession();

  if (refreshToken) {
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    }).catch(() => undefined);
  }

  redirect("/login");
}

import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-card border border-border bg-surface p-8 shadow-card">
        <p className="text-lg font-semibold text-ink">iPhone Showroom Admin</p>
        <p className="mt-1 text-sm text-muted">Sign in to manage the store</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}

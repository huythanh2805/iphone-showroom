import type { AuthUserDto } from "@repo/types";
import { logoutAction } from "@/lib/actions/auth.actions";

export function Topbar({ user }: { user: AuthUserDto | null }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 md:px-8">
      <span className="text-sm font-semibold text-ink md:hidden">iPhone Showroom</span>
      <div />
      <div className="flex items-center gap-4">
        {user ? (
          <div className="text-right">
            <p className="text-sm font-medium text-ink">{user.name}</p>
            <p className="text-xs text-muted">{user.role}</p>
          </div>
        ) : null}
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:bg-background"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}

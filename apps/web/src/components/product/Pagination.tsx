import Link from "next/link";
import type { PaginationMeta } from "@repo/types";

function buildHref(basePath: string, searchParams: URLSearchParams, page: number): string {
  const params = new URLSearchParams(searchParams);
  params.set("page", String(page));
  return `${basePath}?${params.toString()}`;
}

export function Pagination({
  meta,
  basePath,
  searchParams,
}: {
  meta: PaginationMeta;
  basePath: string;
  searchParams: URLSearchParams;
}) {
  if (meta.totalPages <= 1) {
    return null;
  }

  const hasPrev = meta.page > 1;
  const hasNext = meta.page < meta.totalPages;

  return (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pagination">
      {hasPrev ? (
        <Link
          href={buildHref(basePath, searchParams, meta.page - 1)}
          className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
        >
          Previous
        </Link>
      ) : (
        <span className="rounded-full border border-border px-4 py-2 text-sm text-muted opacity-50">
          Previous
        </span>
      )}

      <span className="text-sm text-muted">
        Page {meta.page} of {meta.totalPages}
      </span>

      {hasNext ? (
        <Link
          href={buildHref(basePath, searchParams, meta.page + 1)}
          className="rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
        >
          Next
        </Link>
      ) : (
        <span className="rounded-full border border-border px-4 py-2 text-sm text-muted opacity-50">
          Next
        </span>
      )}
    </nav>
  );
}

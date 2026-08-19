import Link from "next/link";
import { Button } from "@repo/ui";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-sm font-medium uppercase tracking-wide text-muted">404</p>
      <h1 className="text-2xl font-semibold text-ink">We couldn&apos;t find that page</h1>
      <p className="max-w-sm text-sm text-muted">
        The iPhone you&apos;re looking for may have sold or the link is out of date.
      </p>
      <Link href="/products">
        <Button>Browse iPhones</Button>
      </Link>
    </div>
  );
}

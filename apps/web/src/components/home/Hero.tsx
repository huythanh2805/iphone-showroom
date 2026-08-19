import Link from "next/link";
import { Button } from "@repo/ui";
import type { StoreInfoDto } from "@repo/types";
import Image from "next/image";

export function Hero({ store }: { store: StoreInfoDto | null }) {
  return (
    <section className="border-b border-border bg-surface">
      <div className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Quality-Inspected · Warrantied
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Premium used iPhones, inspected down to the last detail.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-muted">
            {store?.tagline ??
              "Every iPhone we sell passes a 40+ point inspection covering battery health, display, cameras, and more — so you can buy pre-owned with total confidence."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products">
              <Button size="lg">Shop iPhones</Button>
            </Link>
            <Link href="/store">
              <Button variant="secondary" size="lg">
                Visit Our Store
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card border border-border bg-background">
          <div className="flex h-full items-center justify-center text-sm text-muted">
            <Image
              src="/images/showroom.jpg"
              alt="Showroom"
              fill
              className="object-cover"
              sizes="100vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

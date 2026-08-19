import Link from "next/link";
import type { StoreInfoDto } from "@repo/types";
import { Button } from "@repo/ui";

export function LocationSection({ store }: { store: StoreInfoDto | null }) {
  const location = store?.locations.find((l) => l.isPrimary) ?? store?.locations[0];
  if (!location) return null;

  return (
    <section className="container-page py-14">
      <div className="grid gap-8 overflow-hidden rounded-card border border-border lg:grid-cols-2">
        <div className="p-8">
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">Visit the Showroom</h2>
          <p className="mt-3 text-sm text-muted">{location.name}</p>
          <address className="mt-1 text-sm not-italic text-muted">
            {location.addressLine}
            {location.ward ? `, ${location.ward}` : ""}, {location.city}
          </address>
          {location.phone ? (
            <p className="mt-1 text-sm text-muted">
              <a href={`tel:${location.phone}`} className="hover:text-ink">
                {location.phone}
              </a>
            </p>
          ) : null}
          <div className="mt-6">
            <Link href="/store">
              <Button variant="secondary">Directions & Hours</Button>
            </Link>
          </div>
        </div>

        <div className="relative min-h-[240px] bg-background">
          {location.mapEmbedUrl ? (
            <iframe
              src={location.mapEmbedUrl}
              title="Store location map"
              loading="lazy"
              className="h-full w-full border-0"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">Map unavailable</div>
          )}
        </div>
      </div>
    </section>
  );
}

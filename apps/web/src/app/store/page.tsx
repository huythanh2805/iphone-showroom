import type { Metadata } from "next";
import Image from "next/image";
import type { StoreGalleryImageDto, StoreInfoDto } from "@repo/types";
import { apiGet } from "@/lib/api";
import { ContactButtons } from "@/components/product/ContactButtons";

export const metadata: Metadata = {
  title: "Visit Our Store",
  description: "Store hours, location, and how to reach us.",
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function StorePage() {
  const [store, gallery] = await Promise.all([
    apiGet<StoreInfoDto>("/store", undefined, { revalidate: 300 }),
    apiGet<StoreGalleryImageDto[]>("/store/gallery", undefined, { revalidate: 300 }),
  ]);

  const jsonLd = store.locations[0]
    ? {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: store.name,
        telephone: store.phone ?? undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: store.locations[0].addressLine,
          addressLocality: store.locations[0].city,
        },
      }
    : null;

  return (
    <div className="container-page py-10">
      {jsonLd ? (
        // eslint-disable-next-line react/no-danger
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}

      <h1 className="text-2xl font-semibold text-ink sm:text-3xl">{store.name}</h1>
      {store.description ? <p className="mt-2 max-w-2xl text-sm text-muted">{store.description}</p> : null}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {store.locations.map((location) => (
          <div key={location.id} className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-lg font-semibold text-ink">{location.name}</h2>
            <address className="mt-2 text-sm not-italic text-muted">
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

            <table className="mt-4 w-full text-sm">
              <tbody>
                {location.businessHours
                  .slice()
                  .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
                  .map((hour) => (
                    <tr key={hour.dayOfWeek} className="border-b border-border last:border-none">
                      <td className="py-1.5 text-muted">{DAY_NAMES[hour.dayOfWeek]}</td>
                      <td className="py-1.5 text-right font-medium text-ink">
                        {hour.isClosed ? "Closed" : `${hour.openTime} – ${hour.closeTime}`}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>

            {location.mapEmbedUrl ? (
              <div className="mt-4 aspect-video overflow-hidden rounded-lg border border-border">
                <iframe
                  src={location.mapEmbedUrl}
                  title={`Map for ${location.name}`}
                  loading="lazy"
                  className="h-full w-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : null}
          </div>
        ))}

        <div className="rounded-card border border-border bg-surface p-6">
          <h2 className="text-lg font-semibold text-ink">Get in Touch</h2>
          <p className="mt-2 text-sm text-muted">
            Have a question about a specific model? Reach out and we&apos;ll help you find the right fit.
          </p>
          <ContactButtons store={store} />
        </div>
      </div>

      {gallery.length > 0 ? (
        <div className="mt-14">
          <h2 className="text-lg font-semibold text-ink">Store Gallery</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {gallery.map((image) => (
              <div key={image.id} className="relative aspect-square overflow-hidden rounded-card border border-border">
                <Image src={image.url} alt={image.caption ?? "Store photo"} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

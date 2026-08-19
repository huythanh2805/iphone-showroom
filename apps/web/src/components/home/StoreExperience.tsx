import Image from "next/image";
import type { StoreGalleryImageDto } from "@repo/types";

export function StoreExperience({ images }: { images: StoreGalleryImageDto[] }) {
  if (images.length === 0) return null;

  return (
    <section className="container-page py-14">
      <h2 className="text-xl font-semibold text-ink sm:text-2xl">The Showroom Experience</h2>
      <p className="mt-2 max-w-lg text-sm text-muted">
        Come see and test every device in person before you buy — no pressure, no rush.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {images.slice(0, 8).map((image) => (
          <div key={image.id} className="relative aspect-square overflow-hidden rounded-card border border-border">
            <Image src={image.url} alt={image.caption ?? "Store photo"} fill className="object-cover" />
          </div>
        ))}
      </div>
    </section>
  );
}

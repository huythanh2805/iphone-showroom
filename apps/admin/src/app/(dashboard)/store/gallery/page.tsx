import type { Metadata } from "next";
import Image from "next/image";
import type { StoreGalleryImageDto } from "@repo/types";
import { EmptyState } from "@repo/ui";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { addGalleryImageAction, removeGalleryImageAction } from "@/lib/actions/store.actions";

export const metadata: Metadata = { title: "Store Gallery" };

export default async function StoreGalleryPage() {
  const gallery = await apiGet<StoreGalleryImageDto[]>("/admin/store/gallery");

  return (
    <div>
      <PageHeader title="Store Gallery" description="Photos of the showroom shown on the homepage and store page." />

      <form action={addGalleryImageAction} className="card mb-6 flex flex-wrap items-center gap-3">
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          required
          className="text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-background file:px-4 file:py-2 file:text-sm file:font-medium"
        />
        <SubmitButton size="sm">Add Photo</SubmitButton>
      </form>

      {gallery.length === 0 ? (
        <EmptyState title="No gallery photos yet" />
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
          {gallery.map((image) => (
            <div key={image.id} className="group relative aspect-square overflow-hidden rounded-card border border-border">
              <Image src={image.url} alt={image.caption ?? ""} fill className="object-cover" />
              <div className="absolute inset-0 flex items-end justify-end p-1.5 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
                <DeleteButton action={removeGalleryImageAction} hiddenFields={{ id: image.id }} label="Delete" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

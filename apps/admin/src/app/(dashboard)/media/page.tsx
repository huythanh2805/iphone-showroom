import type { Metadata } from "next";
import Image from "next/image";
import type { MediaResponseDto } from "@repo/types";
import { EmptyState } from "@repo/ui";
import { apiGet } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteMediaAction } from "@/lib/actions/media.actions";
import { UploadForm } from "./UploadForm";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  const media = await apiGet<MediaResponseDto[]>("/admin/media");

  return (
    <div>
      <PageHeader title="Media Library" description="Upload images for products, promotions, and the gallery." />

      <div className="mb-6">
        <UploadForm />
      </div>

      {media.length === 0 ? (
        <EmptyState title="No media uploaded yet" />
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
          {media.map((item) => (
            <div key={item.id} className="group relative aspect-square overflow-hidden rounded-card border border-border">
              <Image src={item.url} alt={item.altText ?? ""} fill className="object-cover" />
              <div className="absolute inset-0 flex items-end justify-end bg-black/0 p-1.5 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
                <DeleteButton
                  action={deleteMediaAction}
                  hiddenFields={{ id: item.id }}
                  label="Delete"
                  confirmMessage="Delete this image? It will be removed from anywhere it's used."
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

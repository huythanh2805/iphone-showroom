"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";
import type { AdminVariantImageDto } from "@repo/types";
import {
  addVariantImageAction,
  removeVariantImageAction,
  setPrimaryImageAction,
} from "@/lib/actions/products.actions";

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-background disabled:opacity-60"
    >
      {pending ? "Uploading..." : "Upload"}
    </button>
  );
}

export function VariantImageManager({
  variantId,
  productId,
  images,
}: {
  variantId: string;
  productId: string;
  images: AdminVariantImageDto[];
}) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {images
          .slice()
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((image) => (
            <div key={image.id} className="group relative aspect-square overflow-hidden rounded-lg border border-border">
              <Image src={image.url} alt={image.altText ?? ""} fill className="object-cover" />
              {image.isPrimary ? (
                <span className="absolute left-1 top-1 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-medium text-white">
                  Primary
                </span>
              ) : (
                <form action={setPrimaryImageAction} className="absolute left-1 top-1">
                  <input type="hidden" name="variantId" value={variantId} />
                  <input type="hidden" name="productId" value={productId} />
                  <input type="hidden" name="imageId" value={image.id} />
                  <button
                    type="submit"
                    className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-ink opacity-0 group-hover:opacity-100"
                  >
                    Set Primary
                  </button>
                </form>
              )}
              <form action={removeVariantImageAction} className="absolute bottom-1 right-1">
                <input type="hidden" name="variantId" value={variantId} />
                <input type="hidden" name="productId" value={productId} />
                <input type="hidden" name="imageId" value={image.id} />
                <button
                  type="submit"
                  className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-medium text-red-600 opacity-0 group-hover:opacity-100"
                >
                  Remove
                </button>
              </form>
            </div>
          ))}
      </div>

      <form action={addVariantImageAction} className="mt-3 flex items-center gap-2">
        <input type="hidden" name="variantId" value={variantId} />
        <input type="hidden" name="productId" value={productId} />
        <input
          type="file"
          name="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          required
          className="text-xs text-muted file:mr-2 file:rounded-full file:border-0 file:bg-background file:px-3 file:py-1.5 file:text-xs file:font-medium"
        />
        <UploadButton />
      </form>
    </div>
  );
}

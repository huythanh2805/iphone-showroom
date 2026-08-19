import type { AdminProductDetailResponseDto } from "@repo/types";
import { Badge } from "@repo/ui";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteProductAction, publishProductAction } from "@/lib/actions/products.actions";

export function ProductStatusPanel({ product }: { product: AdminProductDetailResponseDto }) {
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">Status</span>
        <Badge tone={product.isPublished ? "success" : "neutral"}>
          {product.isPublished ? "Published" : "Draft"}
        </Badge>
      </div>

      <form action={publishProductAction}>
        <input type="hidden" name="id" value={product.id} />
        <input type="hidden" name="isPublished" value={(!product.isPublished).toString()} />
        <button
          type="submit"
          className="w-full rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background"
        >
          {product.isPublished ? "Unpublish" : "Publish"}
        </button>
      </form>

      <p className="text-xs text-muted">
        A product model publishes independently of its variants — a variant only appears in the showroom
        once both the product and the variant are published and it has at least one image.
      </p>

      <div className="border-t border-border pt-4">
        <DeleteButton
          action={deleteProductAction}
          hiddenFields={{ id: product.id }}
          label="Delete Product"
          confirmMessage={`Delete "${product.name}" and all its variants? This cannot be undone.`}
        />
      </div>
    </div>
  );
}

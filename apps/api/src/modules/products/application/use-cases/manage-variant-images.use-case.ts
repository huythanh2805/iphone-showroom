import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { VariantImageProps } from "../../domain/entities/product-variant.entity";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

/**
 * Groups the three small commands that operate on a variant's image
 * collection. They share the same "variant must exist" precondition and
 * conceptually form one responsibility (curating a variant's gallery), so
 * splitting them into three separate use-case classes would be ceremony
 * without payoff.
 */
@Injectable()
export class ManageVariantImagesUseCase {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async add(
    variantId: string,
    input: { mediaId: string; altText?: string },
  ): Promise<VariantImageProps> {
    await this.ensureExists(variantId);
    return this.variants.addImage(variantId, {
      mediaId: input.mediaId,
      altText: input.altText ?? null,
    });
  }

  async remove(variantId: string, imageId: string): Promise<void> {
    await this.ensureExists(variantId);
    await this.variants.removeImage(variantId, imageId);
  }

  async setPrimary(variantId: string, imageId: string): Promise<void> {
    await this.ensureExists(variantId);
    await this.variants.setPrimaryImage(variantId, imageId);
  }

  async reorder(variantId: string, orderedImageIds: string[]): Promise<void> {
    await this.ensureExists(variantId);
    await this.variants.reorderImages(variantId, orderedImageIds);
  }

  private async ensureExists(variantId: string): Promise<void> {
    const variant = await this.variants.findById(variantId);
    if (!variant) {
      throw new NotFoundException("Variant not found");
    }
  }
}

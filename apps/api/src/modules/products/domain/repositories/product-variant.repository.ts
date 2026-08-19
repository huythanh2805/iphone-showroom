import {
  ProductVariant,
  VariantImageProps,
} from "../entities/product-variant.entity";

export const PRODUCT_VARIANT_REPOSITORY = Symbol("PRODUCT_VARIANT_REPOSITORY");

export interface IProductVariantRepository {
  findById(id: string): Promise<ProductVariant | null>;
  findBySlug(slug: string): Promise<ProductVariant | null>;
  findByProductId(productId: string): Promise<ProductVariant[]>;
  existsSlug(slug: string): Promise<boolean>;
  create(variant: ProductVariant): Promise<void>;
  update(variant: ProductVariant): Promise<void>;
  delete(id: string): Promise<void>;

  addImage(
    variantId: string,
    image: { mediaId: string; altText: string | null },
  ): Promise<VariantImageProps>;
  removeImage(variantId: string, imageId: string): Promise<void>;
  setPrimaryImage(variantId: string, imageId: string): Promise<void>;
  reorderImages(variantId: string, orderedImageIds: string[]): Promise<void>;
}

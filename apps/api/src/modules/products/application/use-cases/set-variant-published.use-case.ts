import {
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

@Injectable()
export class SetVariantPublishedUseCase {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(id: string, published: boolean): Promise<ProductVariant> {
    const variant = await this.variants.findById(id);
    if (!variant) {
      throw new NotFoundException("Variant not found");
    }

    try {
      variant.setPublished(published);
    } catch (error) {
      throw new UnprocessableEntityException((error as Error).message);
    }

    await this.variants.update(variant);
    return variant;
  }
}

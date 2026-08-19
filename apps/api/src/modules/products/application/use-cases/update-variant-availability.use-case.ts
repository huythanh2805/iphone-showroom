import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  Availability,
  ProductVariant,
} from "../../domain/entities/product-variant.entity";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

@Injectable()
export class UpdateVariantAvailabilityUseCase {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(
    id: string,
    availability: Availability,
  ): Promise<ProductVariant> {
    const variant = await this.variants.findById(id);
    if (!variant) {
      throw new NotFoundException("Variant not found");
    }
    variant.setAvailability(availability);
    await this.variants.update(variant);
    return variant;
  }
}

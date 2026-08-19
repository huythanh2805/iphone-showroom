import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

@Injectable()
export class DeleteVariantUseCase {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const variant = await this.variants.findById(id);
    if (!variant) {
      throw new NotFoundException("Variant not found");
    }
    await this.variants.delete(id);
  }
}

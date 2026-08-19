import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import { Money } from "../../domain/value-objects/money";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";
import { UpdateVariantInput } from "../dto/product-command.dto";

@Injectable()
export class UpdateVariantUseCase {
  constructor(
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(
    id: string,
    input: UpdateVariantInput,
  ): Promise<ProductVariant> {
    const existing = await this.variants.findById(id);
    if (!existing) {
      throw new NotFoundException("Variant not found");
    }

    const props = existing.toProps();
    const updated = ProductVariant.reconstruct({
      ...props,
      color: input.color?.trim() ?? props.color,
      storageGb: input.storageGb ?? props.storageGb,
      conditionGrade: input.conditionGrade ?? props.conditionGrade,
      batteryHealthPct: input.batteryHealthPct ?? props.batteryHealthPct,
      price:
        input.price !== undefined ? Money.create(input.price) : props.price,
      originalPrice:
        input.originalPrice !== undefined
          ? input.originalPrice === null
            ? null
            : Money.create(input.originalPrice)
          : props.originalPrice,
      warrantyMonths: input.warrantyMonths ?? props.warrantyMonths,
      sku: input.sku !== undefined ? input.sku : props.sku,
      quantityAvailable: input.quantityAvailable ?? props.quantityAvailable,
      conditionItems: input.conditionItems ?? props.conditionItems,
    });

    await this.variants.update(updated);
    return updated;
  }
}

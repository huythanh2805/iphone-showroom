import { randomUUID } from "node:crypto";
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";
import { CreateVariantInput } from "../dto/product-command.dto";

@Injectable()
export class CreateVariantUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(input: CreateVariantInput): Promise<ProductVariant> {
    const product = await this.products.findById(input.productId);
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const productSlug = product.slug.toString();
    let variant = ProductVariant.create({
      id: randomUUID(),
      productSlug,
      ...input,
    });

    let suffix = 1;
    while (await this.variants.existsSlug(variant.toProps().slug.toString())) {
      suffix += 1;
      if (suffix > 50) {
        throw new ConflictException("Could not generate a unique variant slug");
      }
      variant = ProductVariant.create({
        id: variant.toProps().id,
        productSlug: `${productSlug}-${suffix}`,
        ...input,
      });
    }

    await this.variants.create(variant);
    return variant;
  }
}

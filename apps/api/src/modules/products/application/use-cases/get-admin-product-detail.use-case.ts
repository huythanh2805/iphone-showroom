import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Product } from "../../domain/entities/product.entity";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";
import {
  PRODUCT_VARIANT_REPOSITORY,
  type IProductVariantRepository,
} from "../../domain/repositories/product-variant.repository";

export interface AdminProductDetail {
  product: Product;
  variants: ProductVariant[];
}

@Injectable()
export class GetAdminProductDetailUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
    @Inject(PRODUCT_VARIANT_REPOSITORY)
    private readonly variants: IProductVariantRepository,
  ) {}

  async execute(id: string): Promise<AdminProductDetail> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    const variants = await this.variants.findByProductId(id);
    return { product, variants };
  }
}

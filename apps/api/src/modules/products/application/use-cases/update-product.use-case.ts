import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Product } from "../../domain/entities/product.entity";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";
import { UpdateProductInput } from "../dto/product-command.dto";

@Injectable()
export class UpdateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
  ) {}

  async execute(id: string, input: UpdateProductInput): Promise<Product> {
    const existing = await this.products.findById(id);
    if (!existing) {
      throw new NotFoundException("Product not found");
    }

    const props = existing.toProps();
    const updated = Product.reconstruct({
      ...props,
      name: input.name?.trim() ?? props.name,
      series: input.series !== undefined ? input.series : props.series,
      description:
        input.description !== undefined ? input.description : props.description,
      isFeatured: input.isFeatured ?? props.isFeatured,
      brandId: input.brandId ?? props.brandId,
      categoryId: input.categoryId ?? props.categoryId,
      specifications: input.specifications ?? props.specifications,
    });

    await this.products.update(updated);
    return updated;
  }
}

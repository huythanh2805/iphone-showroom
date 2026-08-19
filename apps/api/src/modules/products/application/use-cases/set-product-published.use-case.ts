import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { Product } from "../../domain/entities/product.entity";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";

@Injectable()
export class SetProductPublishedUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
  ) {}

  async execute(id: string, published: boolean): Promise<Product> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    product.setPublished(published);
    await this.products.update(product);
    return product;
  }
}

import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";

@Injectable()
export class DeleteProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    await this.products.delete(id);
  }
}

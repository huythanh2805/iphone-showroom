import { randomUUID } from "node:crypto";
import { ConflictException, Inject, Injectable } from "@nestjs/common";
import { Product } from "../../domain/entities/product.entity";
import {
  PRODUCT_REPOSITORY,
  type IProductRepository,
} from "../../domain/repositories/product.repository";
import { CreateProductInput } from "../dto/product-command.dto";

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly products: IProductRepository,
  ) {}

  async execute(input: CreateProductInput): Promise<Product> {
    const product = Product.create({ id: randomUUID(), ...input });

    let slug = product.slug.toString();
    let suffix = 1;
    while (await this.products.existsSlug(slug)) {
      slug = `${product.slug.toString()}-${++suffix}`;
      if (suffix > 50) {
        throw new ConflictException("Could not generate a unique slug");
      }
    }

    const finalProduct =
      slug === product.slug.toString()
        ? product
        : Product.create({ id: product.toProps().id, ...input, slug });

    await this.products.create(finalProduct);
    return finalProduct;
  }
}

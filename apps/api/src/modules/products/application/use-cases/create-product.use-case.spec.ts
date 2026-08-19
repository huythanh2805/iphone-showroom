import { Product } from "../../domain/entities/product.entity";
import { IProductRepository } from "../../domain/repositories/product.repository";
import { CreateProductUseCase } from "./create-product.use-case";

class InMemoryProductRepository implements IProductRepository {
  private readonly bySlug = new Map<string, Product>();
  private readonly byId = new Map<string, Product>();

  async findById(id: string): Promise<Product | null> {
    return this.byId.get(id) ?? null;
  }

  async findBySlug(slug: string): Promise<Product | null> {
    return this.bySlug.get(slug) ?? null;
  }

  async existsSlug(slug: string): Promise<boolean> {
    return this.bySlug.has(slug);
  }

  async create(product: Product): Promise<void> {
    this.byId.set(product.id, product);
    this.bySlug.set(product.slug.toString(), product);
  }

  async update(product: Product): Promise<void> {
    this.byId.set(product.id, product);
  }

  async delete(id: string): Promise<void> {
    this.byId.delete(id);
  }
}

describe("CreateProductUseCase", () => {
  it("creates a product with a slug derived from its name", async () => {
    const repository = new InMemoryProductRepository();
    const useCase = new CreateProductUseCase(repository);

    const product = await useCase.execute({
      brandId: "brand-1",
      categoryId: "category-1",
      name: "iPhone 15 Pro",
    });

    expect(product.slug.toString()).toBe("iphone-15-pro");
    expect(await repository.existsSlug("iphone-15-pro")).toBe(true);
  });

  it("appends a numeric suffix when the slug is already taken", async () => {
    const repository = new InMemoryProductRepository();
    const useCase = new CreateProductUseCase(repository);

    await useCase.execute({
      brandId: "brand-1",
      categoryId: "category-1",
      name: "iPhone 14",
    });
    const second = await useCase.execute({
      brandId: "brand-1",
      categoryId: "category-1",
      name: "iPhone 14",
    });

    expect(second.slug.toString()).toBe("iphone-14-2");
  });
});

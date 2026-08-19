import {
  Product as PrismaProduct,
  ProductSpecification as PrismaSpec,
} from "@prisma/client";
import { Product } from "../../domain/entities/product.entity";
import { Slug } from "../../domain/value-objects/slug";

export type PrismaProductWithSpecs = PrismaProduct & {
  specifications: PrismaSpec[];
};

export class ProductMapper {
  static toDomain(row: PrismaProductWithSpecs): Product {
    return Product.reconstruct({
      id: row.id,
      brandId: row.brandId,
      categoryId: row.categoryId,
      name: row.name,
      series: row.series,
      slug: Slug.create(row.slug),
      description: row.description,
      isFeatured: row.isFeatured,
      isPublished: row.isPublished,
      specifications: row.specifications
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => ({
          group: s.group,
          label: s.label,
          value: s.value,
          sortOrder: s.sortOrder,
        })),
    });
  }
}

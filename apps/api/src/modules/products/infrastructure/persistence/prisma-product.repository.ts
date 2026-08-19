import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/database/prisma.service";
import { Product } from "../../domain/entities/product.entity";
import { IProductRepository } from "../../domain/repositories/product.repository";
import { ProductMapper } from "./product.mapper";

const include = { specifications: true } as const;

@Injectable()
export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Product | null> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include,
    });
    return row ? ProductMapper.toDomain(row) : null;
  }

  async findBySlug(slug: string): Promise<Product | null> {
    const row = await this.prisma.product.findUnique({
      where: { slug },
      include,
    });
    return row ? ProductMapper.toDomain(row) : null;
  }

  async existsSlug(slug: string): Promise<boolean> {
    const row = await this.prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    return row !== null;
  }

  async create(product: Product): Promise<void> {
    const props = product.toProps();
    await this.prisma.product.create({
      data: {
        id: props.id,
        brandId: props.brandId,
        categoryId: props.categoryId,
        name: props.name,
        series: props.series,
        slug: props.slug.toString(),
        description: props.description,
        isFeatured: props.isFeatured,
        isPublished: props.isPublished,
        specifications: {
          create: props.specifications.map((s) => ({
            group: s.group,
            label: s.label,
            value: s.value,
            sortOrder: s.sortOrder,
          })),
        },
      },
    });
  }

  async update(product: Product): Promise<void> {
    const props = product.toProps();
    await this.prisma.$transaction([
      this.prisma.productSpecification.deleteMany({
        where: { productId: props.id },
      }),
      this.prisma.product.update({
        where: { id: props.id },
        data: {
          brandId: props.brandId,
          categoryId: props.categoryId,
          name: props.name,
          series: props.series,
          description: props.description,
          isFeatured: props.isFeatured,
          isPublished: props.isPublished,
          specifications: {
            create: props.specifications.map((s) => ({
              group: s.group,
              label: s.label,
              value: s.value,
              sortOrder: s.sortOrder,
            })),
          },
        },
      }),
    ]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }
}

import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "@/database/prisma.service";
import {
  AdminProductListFilters,
  AdminProductSummaryRow,
  IProductCatalogQuery,
  ProductListFilters,
  VariantDetailRow,
  VariantSummaryRow,
} from "../../domain/repositories/product-catalog.query";

@Injectable()
export class PrismaProductCatalogQuery implements IProductCatalogQuery {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    filters: ProductListFilters,
  ): Promise<{ items: VariantSummaryRow[]; total: number }> {
    const where = this.buildWhere(filters);
    const orderBy = this.buildOrderBy(filters.sort);
    const skip = (filters.page - 1) * filters.limit;

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.productVariant.findMany({
        where,
        orderBy,
        skip,
        take: filters.limit,
        include: this.summaryInclude(),
      }),
      this.prisma.productVariant.count({ where }),
    ]);

    return { items: rows.map(this.toSummaryRow), total };
  }

  async getDetailBySlug(
    slug: string,
    publishedOnly: boolean,
  ): Promise<VariantDetailRow | null> {
    const row = await this.prisma.productVariant.findUnique({
      where: { slug },
      include: {
        product: {
          include: {
            brand: { include: { logoMedia: true } },
            category: true,
            specifications: true,
          },
        },
        images: { include: { media: true }, orderBy: { sortOrder: "asc" } },
        conditionItems: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (
      !row ||
      (publishedOnly && (!row.isPublished || !row.product.isPublished))
    ) {
      return null;
    }

    return {
      ...this.toSummaryRow(row),
      warrantyMonths: row.warrantyMonths,
      quantityAvailable: row.quantityAvailable,
      productId: row.product.id,
      productSlug: row.product.slug,
      series: row.product.series,
      description: row.product.description,
      categoryId: row.product.categoryId,
      categoryName: row.product.category.name,
      categorySlug: row.product.category.slug,
      images: row.images.map((img) => ({
        id: img.id,
        url: img.media.url,
        altText: img.altText,
        isPrimary: img.isPrimary,
      })),
      conditionItems: row.conditionItems.map((item) => ({
        label: item.label,
        value: item.value,
      })),
      specifications: row.product.specifications
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((s) => ({ group: s.group, label: s.label, value: s.value })),
    };
  }

  async listRelated(
    productId: string,
    excludeVariantId: string,
    take: number,
  ): Promise<VariantSummaryRow[]> {
    const rows = await this.prisma.productVariant.findMany({
      where: {
        productId,
        id: { not: excludeVariantId },
        isPublished: true,
        product: { isPublished: true },
      },
      take,
      include: this.summaryInclude(),
      orderBy: { createdAt: "asc" },
    });
    return rows.map(this.toSummaryRow);
  }

  async listAdmin(
    filters: AdminProductListFilters,
  ): Promise<{ items: AdminProductSummaryRow[]; total: number }> {
    const where: Prisma.ProductWhereInput = {
      ...(filters.search
        ? { name: { contains: filters.search, mode: "insensitive" as const } }
        : {}),
      ...(filters.isPublished !== undefined
        ? { isPublished: filters.isPublished }
        : {}),
      ...(filters.brandId ? { brandId: filters.brandId } : {}),
      ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
        orderBy: { createdAt: "desc" },
        include: {
          brand: true,
          category: true,
          variants: { select: { isPublished: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        brandName: row.brand.name,
        categoryName: row.category.name,
        isPublished: row.isPublished,
        isFeatured: row.isFeatured,
        variantCount: row.variants.length,
        publishedVariantCount: row.variants.filter((v) => v.isPublished).length,
        createdAt: row.createdAt,
      })),
      total,
    };
  }

  private summaryInclude() {
    return {
      product: { include: { brand: { include: { logoMedia: true } } } },
      images: { where: { isPrimary: true }, include: { media: true }, take: 1 },
    } satisfies Prisma.ProductVariantInclude;
  }

  private toSummaryRow(row: {
    id: string;
    slug: string;
    storageGb: number;
    color: string;
    conditionGrade: string;
    batteryHealthPct: number;
    price: Prisma.Decimal;
    originalPrice: Prisma.Decimal | null;
    availability: string;
    isPublished: boolean;
    createdAt: Date;
    product: {
      id: string;
      name: string;
      isFeatured: boolean;
      brand: {
        id: string;
        name: string;
        slug: string;
        logoMedia: { url: string } | null;
      };
    };
    images: { media: { url: string } }[];
  }): VariantSummaryRow {
    return {
      id: row.id,
      slug: row.slug,
      productName: row.product.name,
      brandId: row.product.brand.id,
      brandName: row.product.brand.name,
      brandSlug: row.product.brand.slug,
      brandLogoUrl: row.product.brand.logoMedia?.url ?? null,
      storageGb: row.storageGb,
      color: row.color,
      conditionGrade: row.conditionGrade as VariantSummaryRow["conditionGrade"],
      batteryHealthPct: row.batteryHealthPct,
      price: Number(row.price),
      originalPrice:
        row.originalPrice != null ? Number(row.originalPrice) : null,
      availability: row.availability as VariantSummaryRow["availability"],
      isPublished: row.isPublished,
      isFeatured: row.product.isFeatured,
      primaryImageUrl: row.images[0]?.media.url ?? null,
      createdAt: row.createdAt,
    };
  }

  private buildWhere(
    filters: ProductListFilters,
  ): Prisma.ProductVariantWhereInput {
    const where: Prisma.ProductVariantWhereInput = {
      ...(filters.publishedOnly
        ? { isPublished: true, product: { isPublished: true } }
        : {}),
      ...(filters.storageGb?.length
        ? { storageGb: { in: filters.storageGb } }
        : {}),
      ...(filters.conditionGrades?.length
        ? { conditionGrade: { in: filters.conditionGrades } }
        : {}),
      ...(filters.availability ? { availability: filters.availability } : {}),
      ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
        ? {
            price: {
              ...(filters.minPrice !== undefined
                ? { gte: filters.minPrice }
                : {}),
              ...(filters.maxPrice !== undefined
                ? { lte: filters.maxPrice }
                : {}),
            },
          }
        : {}),
    };

    const productWhere: Prisma.ProductWhereInput = {
      ...(filters.brandSlugs?.length
        ? { brand: { slug: { in: filters.brandSlugs } } }
        : {}),
      ...(filters.categorySlug
        ? { category: { slug: filters.categorySlug } }
        : {}),
      ...(filters.search
        ? {
            OR: [
              {
                name: {
                  contains: filters.search,
                  mode: "insensitive" as const,
                },
              },
              {
                series: {
                  contains: filters.search,
                  mode: "insensitive" as const,
                },
              },
            ],
          }
        : {}),
    };

    if (Object.keys(productWhere).length > 0) {
      where.product = { ...(where.product as object), ...productWhere };
    }

    return where;
  }

  private buildOrderBy(
    sort?: ProductListFilters["sort"],
  ): Prisma.ProductVariantOrderByWithRelationInput {
    switch (sort) {
      case "price_asc":
        return { price: "asc" };
      case "price_desc":
        return { price: "desc" };
      case "featured":
        return { product: { isFeatured: "desc" } };
      case "newest":
      default:
        return { createdAt: "desc" };
    }
  }
}

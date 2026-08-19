import { Injectable } from "@nestjs/common";
import { PrismaService } from "@/database/prisma.service";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import { type VariantImageProps } from "../../domain/entities/product-variant.entity";
import { IProductVariantRepository } from "../../domain/repositories/product-variant.repository";
import { ProductVariantMapper } from "./product-variant.mapper";

const include = {
  images: { include: { media: true } },
  conditionItems: true,
} as const;

@Injectable()
export class PrismaProductVariantRepository implements IProductVariantRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<ProductVariant | null> {
    const row = await this.prisma.productVariant.findUnique({
      where: { id },
      include,
    });
    return row ? ProductVariantMapper.toDomain(row) : null;
  }

  async findBySlug(slug: string): Promise<ProductVariant | null> {
    const row = await this.prisma.productVariant.findUnique({
      where: { slug },
      include,
    });
    return row ? ProductVariantMapper.toDomain(row) : null;
  }

  async findByProductId(productId: string): Promise<ProductVariant[]> {
    const rows = await this.prisma.productVariant.findMany({
      where: { productId },
      include,
      orderBy: { createdAt: "asc" },
    });
    return rows.map(ProductVariantMapper.toDomain);
  }

  async existsSlug(slug: string): Promise<boolean> {
    const row = await this.prisma.productVariant.findUnique({
      where: { slug },
      select: { id: true },
    });
    return row !== null;
  }

  async create(variant: ProductVariant): Promise<void> {
    const props = variant.toProps();
    await this.prisma.productVariant.create({
      data: {
        id: props.id,
        productId: props.productId,
        slug: props.slug.toString(),
        sku: props.sku,
        storageGb: props.storageGb,
        color: props.color,
        conditionGrade: props.conditionGrade,
        batteryHealthPct: props.batteryHealthPct,
        price: props.price.amount,
        originalPrice: props.originalPrice?.amount ?? null,
        warrantyMonths: props.warrantyMonths,
        availability: props.availability,
        quantityAvailable: props.quantityAvailable,
        isPublished: props.isPublished,
        conditionItems: {
          create: props.conditionItems.map((item) => ({
            label: item.label,
            value: item.value,
            sortOrder: item.sortOrder,
          })),
        },
      },
    });
  }

  async update(variant: ProductVariant): Promise<void> {
    const props = variant.toProps();
    await this.prisma.$transaction([
      this.prisma.productConditionItem.deleteMany({
        where: { variantId: props.id },
      }),
      this.prisma.productVariant.update({
        where: { id: props.id },
        data: {
          sku: props.sku,
          storageGb: props.storageGb,
          color: props.color,
          conditionGrade: props.conditionGrade,
          batteryHealthPct: props.batteryHealthPct,
          price: props.price.amount,
          originalPrice: props.originalPrice?.amount ?? null,
          warrantyMonths: props.warrantyMonths,
          availability: props.availability,
          quantityAvailable: props.quantityAvailable,
          isPublished: props.isPublished,
          conditionItems: {
            create: props.conditionItems.map((item) => ({
              label: item.label,
              value: item.value,
              sortOrder: item.sortOrder,
            })),
          },
        },
      }),
    ]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.productVariant.delete({ where: { id } });
  }

  async addImage(
    variantId: string,
    image: { mediaId: string; altText: string | null },
  ): Promise<VariantImageProps> {
    const existingCount = await this.prisma.productImage.count({
      where: { variantId },
    });
    const created = await this.prisma.productImage.create({
      data: {
        variantId,
        mediaId: image.mediaId,
        altText: image.altText,
        isPrimary: existingCount === 0,
        sortOrder: existingCount,
      },
      include: { media: true },
    });
    return {
      id: created.id,
      mediaId: created.mediaId,
      url: created.media.url,
      altText: created.altText,
      isPrimary: created.isPrimary,
      sortOrder: created.sortOrder,
    };
  }

  async removeImage(variantId: string, imageId: string): Promise<void> {
    await this.prisma.productImage.deleteMany({
      where: { id: imageId, variantId },
    });
    const remaining = await this.prisma.productImage.findMany({
      where: { variantId },
      orderBy: { sortOrder: "asc" },
    });
    const [first] = remaining;
    if (first && !remaining.some((img) => img.isPrimary)) {
      await this.prisma.productImage.update({
        where: { id: first.id },
        data: { isPrimary: true },
      });
    }
  }

  async setPrimaryImage(variantId: string, imageId: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.productImage.updateMany({
        where: { variantId },
        data: { isPrimary: false },
      }),
      this.prisma.productImage.updateMany({
        where: { id: imageId, variantId },
        data: { isPrimary: true },
      }),
    ]);
  }

  async reorderImages(
    variantId: string,
    orderedImageIds: string[],
  ): Promise<void> {
    await this.prisma.$transaction(
      orderedImageIds.map((imageId, index) =>
        this.prisma.productImage.updateMany({
          where: { id: imageId, variantId },
          data: { sortOrder: index },
        }),
      ),
    );
  }
}

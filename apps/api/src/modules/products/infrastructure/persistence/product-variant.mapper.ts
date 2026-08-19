import {
  ProductConditionItem as PrismaConditionItem,
  ProductImage as PrismaImage,
  ProductVariant as PrismaVariant,
  Media as PrismaMedia,
} from "@prisma/client";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import { Money } from "../../domain/value-objects/money";
import { Slug } from "../../domain/value-objects/slug";
import { isConditionGrade } from "../../domain/value-objects/condition-grade";

export type PrismaVariantWithRelations = PrismaVariant & {
  images: (PrismaImage & { media: PrismaMedia })[];
  conditionItems: PrismaConditionItem[];
};

export class ProductVariantMapper {
  static toDomain(row: PrismaVariantWithRelations): ProductVariant {
    if (!isConditionGrade(row.conditionGrade)) {
      throw new Error(`Unknown condition grade: ${row.conditionGrade}`);
    }

    return ProductVariant.reconstruct({
      id: row.id,
      productId: row.productId,
      slug: Slug.create(row.slug),
      sku: row.sku,
      storageGb: row.storageGb,
      color: row.color,
      conditionGrade: row.conditionGrade,
      batteryHealthPct: row.batteryHealthPct,
      price: Money.create(Number(row.price)),
      originalPrice:
        row.originalPrice != null
          ? Money.create(Number(row.originalPrice))
          : null,
      warrantyMonths: row.warrantyMonths,
      availability: row.availability,
      quantityAvailable: row.quantityAvailable,
      isPublished: row.isPublished,
      images: row.images
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((img) => ({
          id: img.id,
          mediaId: img.mediaId,
          url: img.media.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder,
        })),
      conditionItems: row.conditionItems
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => ({
          id: item.id,
          label: item.label,
          value: item.value,
          sortOrder: item.sortOrder,
        })),
    });
  }
}

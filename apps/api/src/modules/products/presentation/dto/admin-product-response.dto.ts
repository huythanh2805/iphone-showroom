import { Product } from "../../domain/entities/product.entity";
import { ProductVariant } from "../../domain/entities/product-variant.entity";
import { AdminProductSummaryRow } from "../../domain/repositories/product-catalog.query";

export class AdminProductSummaryResponseDto {
  id!: string;
  name!: string;
  slug!: string;
  brandName!: string;
  categoryName!: string;
  isPublished!: boolean;
  isFeatured!: boolean;
  variantCount!: number;
  publishedVariantCount!: number;
  createdAt!: Date;
}

export function toAdminProductSummaryDto(
  row: AdminProductSummaryRow,
): AdminProductSummaryResponseDto {
  return { ...row };
}

export class AdminVariantResponseDto {
  id!: string;
  slug!: string;
  sku!: string | null;
  storageGb!: number;
  color!: string;
  conditionGrade!: string;
  batteryHealthPct!: number;
  price!: number;
  originalPrice!: number | null;
  warrantyMonths!: number;
  availability!: string;
  quantityAvailable!: number;
  isPublished!: boolean;
  images!: {
    id: string;
    url: string;
    altText: string | null;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  conditionItems!: {
    id?: string;
    label: string;
    value: string;
    sortOrder: number;
  }[];
}

export function toAdminVariantDto(
  variant: ProductVariant,
): AdminVariantResponseDto {
  const props = variant.toProps();
  return {
    id: props.id,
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
    images: props.images,
    conditionItems: props.conditionItems,
  };
}

export class AdminProductDetailResponseDto {
  id!: string;
  brandId!: string;
  categoryId!: string;
  name!: string;
  slug!: string;
  series!: string | null;
  description!: string | null;
  isFeatured!: boolean;
  isPublished!: boolean;
  specifications!: {
    group: string;
    label: string;
    value: string;
    sortOrder: number;
  }[];
  variants!: AdminVariantResponseDto[];
}

export function toAdminProductDetailDto(
  product: Product,
  variants: ProductVariant[],
): AdminProductDetailResponseDto {
  const props = product.toProps();
  return {
    id: props.id,
    brandId: props.brandId,
    categoryId: props.categoryId,
    name: props.name,
    slug: props.slug.toString(),
    series: props.series,
    description: props.description,
    isFeatured: props.isFeatured,
    isPublished: props.isPublished,
    specifications: props.specifications,
    variants: variants.map(toAdminVariantDto),
  };
}

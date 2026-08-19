import {
  VariantDetailRow,
  VariantSummaryRow,
} from "../../domain/repositories/product-catalog.query";

export class BrandSummaryDto {
  id!: string;
  name!: string;
  slug!: string;
  logoUrl!: string | null;
}

export class VariantSummaryResponseDto {
  id!: string;
  slug!: string;
  productName!: string;
  brand!: BrandSummaryDto;
  storageGb!: number;
  color!: string;
  conditionGrade!: string;
  batteryHealthPct!: number;
  price!: number;
  originalPrice!: number | null;
  availability!: string;
  primaryImageUrl!: string | null;
  isFeatured!: boolean;
}

export function toVariantSummaryDto(
  row: VariantSummaryRow,
): VariantSummaryResponseDto {
  return {
    id: row.id,
    slug: row.slug,
    productName: row.productName,
    brand: {
      id: row.brandId,
      name: row.brandName,
      slug: row.brandSlug,
      logoUrl: row.brandLogoUrl,
    },
    storageGb: row.storageGb,
    color: row.color,
    conditionGrade: row.conditionGrade,
    batteryHealthPct: row.batteryHealthPct,
    price: row.price,
    originalPrice: row.originalPrice,
    availability: row.availability,
    primaryImageUrl: row.primaryImageUrl,
    isFeatured: row.isFeatured,
  };
}

export class VariantDetailResponseDto {
  id!: string;
  slug!: string;
  storageGb!: number;
  color!: string;
  conditionGrade!: string;
  batteryHealthPct!: number;
  price!: number;
  originalPrice!: number | null;
  warrantyMonths!: number;
  availability!: string;
  images!: {
    id: string;
    url: string;
    altText: string | null;
    isPrimary: boolean;
  }[];
  conditionItems!: { label: string; value: string }[];
  product!: {
    id: string;
    name: string;
    slug: string;
    series: string | null;
    description: string | null;
    brand: BrandSummaryDto;
    category: { id: string; name: string; slug: string };
    specifications: { group: string; label: string; value: string }[];
  };
  relatedVariants!: VariantSummaryResponseDto[];
}

export function toVariantDetailDto(
  row: VariantDetailRow,
  related: VariantSummaryRow[],
): VariantDetailResponseDto {
  return {
    id: row.id,
    slug: row.slug,
    storageGb: row.storageGb,
    color: row.color,
    conditionGrade: row.conditionGrade,
    batteryHealthPct: row.batteryHealthPct,
    price: row.price,
    originalPrice: row.originalPrice,
    warrantyMonths: row.warrantyMonths,
    availability: row.availability,
    images: row.images,
    conditionItems: row.conditionItems,
    product: {
      id: row.productId,
      name: row.productName,
      slug: row.productSlug,
      series: row.series,
      description: row.description,
      brand: {
        id: row.brandId,
        name: row.brandName,
        slug: row.brandSlug,
        logoUrl: row.brandLogoUrl,
      },
      category: {
        id: row.categoryId,
        name: row.categoryName,
        slug: row.categorySlug,
      },
      specifications: row.specifications,
    },
    relatedVariants: related.map(toVariantSummaryDto),
  };
}

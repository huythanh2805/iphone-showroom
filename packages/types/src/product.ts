import type { Availability, ConditionGrade } from "./enums";

export interface BrandSummary {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface ProductSpecificationDto {
  group: string;
  label: string;
  value: string;
}

export interface ProductConditionItemDto {
  label: string;
  value: string;
}

export interface ProductImageDto {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
}

/** A single browsable/sellable card in the listing grid. */
export interface ProductVariantSummaryDto {
  id: string;
  slug: string;
  productName: string;
  brand: BrandSummary;
  storageGb: number;
  color: string;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: number;
  originalPrice: number | null;
  availability: Availability;
  primaryImageUrl: string | null;
  isFeatured: boolean;
}

/** Full detail page payload. */
export interface ProductVariantDetailDto {
  id: string;
  slug: string;
  storageGb: number;
  color: string;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: number;
  originalPrice: number | null;
  warrantyMonths: number;
  availability: Availability;
  images: ProductImageDto[];
  conditionItems: ProductConditionItemDto[];
  product: {
    id: string;
    name: string;
    slug: string;
    series: string | null;
    description: string | null;
    brand: BrandSummary;
    category: CategorySummary;
    specifications: ProductSpecificationDto[];
  };
  relatedVariants: ProductVariantSummaryDto[];
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  brand?: string[];
  category?: string;
  storage?: string[];
  condition?: ConditionGrade[];
  minPrice?: number;
  maxPrice?: number;
  availability?: Availability;
  q?: string;
  sort?: "price_asc" | "price_desc" | "newest" | "featured";
}

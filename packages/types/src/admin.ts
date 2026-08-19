import type { Availability, ConditionGrade } from "./enums";

export interface BrandResponseDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  isActive: boolean;
}

export interface CategoryResponseDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
}

export interface MediaResponseDto {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
}

export interface AdminProductSummaryResponseDto {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  isPublished: boolean;
  isFeatured: boolean;
  variantCount: number;
  publishedVariantCount: number;
  createdAt: string;
}

export interface AdminVariantImageDto {
  id: string;
  mediaId: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface AdminConditionItemDto {
  id?: string;
  label: string;
  value: string;
  sortOrder: number;
}

export interface AdminVariantResponseDto {
  id: string;
  slug: string;
  sku: string | null;
  storageGb: number;
  color: string;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: number;
  originalPrice: number | null;
  warrantyMonths: number;
  availability: Availability;
  quantityAvailable: number;
  isPublished: boolean;
  images: AdminVariantImageDto[];
  conditionItems: AdminConditionItemDto[];
}

export interface AdminProductDetailResponseDto {
  id: string;
  brandId: string;
  categoryId: string;
  name: string;
  slug: string;
  series: string | null;
  description: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  specifications: { group: string; label: string; value: string; sortOrder: number }[];
  variants: AdminVariantResponseDto[];
}

export interface PromotionResponseDto {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  bannerUrl: string | null;
  linkUrl: string | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  highlightedVariantIds: string[];
}

export interface UserResponseDto {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

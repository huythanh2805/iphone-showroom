import { Availability } from "../entities/product-variant.entity";
import { ConditionGrade } from "../value-objects/condition-grade";

export const PRODUCT_CATALOG_QUERY = Symbol("PRODUCT_CATALOG_QUERY");

export interface ProductListFilters {
  page: number;
  limit: number;
  brandSlugs?: string[];
  categorySlug?: string;
  storageGb?: number[];
  conditionGrades?: ConditionGrade[];
  minPrice?: number;
  maxPrice?: number;
  availability?: Availability;
  search?: string;
  sort?: "price_asc" | "price_desc" | "newest" | "featured";
  publishedOnly: boolean;
}

export interface VariantSummaryRow {
  id: string;
  slug: string;
  productName: string;
  brandId: string;
  brandName: string;
  brandSlug: string;
  brandLogoUrl: string | null;
  storageGb: number;
  color: string;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: number;
  originalPrice: number | null;
  availability: Availability;
  isPublished: boolean;
  isFeatured: boolean;
  primaryImageUrl: string | null;
  createdAt: Date;
}

export interface VariantDetailRow extends VariantSummaryRow {
  warrantyMonths: number;
  quantityAvailable: number;
  productId: string;
  productSlug: string;
  series: string | null;
  description: string | null;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  images: {
    id: string;
    url: string;
    altText: string | null;
    isPrimary: boolean;
  }[];
  conditionItems: { label: string; value: string }[];
  specifications: { group: string; label: string; value: string }[];
}

/**
 * Read-only, denormalized query port for the catalog listing/detail pages.
 * Kept separate from IProductRepository (a CQRS-lite split): listing/search
 * needs cross-aggregate joins (brand, category, primary image) and pagination
 * that don't belong on a single-aggregate write repository, and hydrating a
 * full Product+Variant domain graph for a 20-row listing page would be pure
 * overhead with no behavior the list view actually uses.
 */
export interface AdminProductListFilters {
  page: number;
  limit: number;
  search?: string;
  isPublished?: boolean;
  brandId?: string;
  categoryId?: string;
}

export interface AdminProductSummaryRow {
  id: string;
  name: string;
  slug: string;
  brandName: string;
  categoryName: string;
  isPublished: boolean;
  isFeatured: boolean;
  variantCount: number;
  publishedVariantCount: number;
  createdAt: Date;
}

export interface IProductCatalogQuery {
  list(
    filters: ProductListFilters,
  ): Promise<{ items: VariantSummaryRow[]; total: number }>;
  getDetailBySlug(
    slug: string,
    publishedOnly: boolean,
  ): Promise<VariantDetailRow | null>;
  listRelated(
    productId: string,
    excludeVariantId: string,
    take: number,
  ): Promise<VariantSummaryRow[]>;
  listAdmin(
    filters: AdminProductListFilters,
  ): Promise<{ items: AdminProductSummaryRow[]; total: number }>;
}

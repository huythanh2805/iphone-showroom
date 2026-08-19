import { ConditionGrade } from "../../domain/value-objects/condition-grade";
import { Availability } from "../../domain/entities/product-variant.entity";

export interface CreateProductInput {
  brandId: string;
  categoryId: string;
  name: string;
  series?: string;
  description?: string;
  isFeatured?: boolean;
  specifications?: {
    group: string;
    label: string;
    value: string;
    sortOrder: number;
  }[];
}

export interface UpdateProductInput {
  name?: string;
  series?: string;
  description?: string;
  isFeatured?: boolean;
  categoryId?: string;
  brandId?: string;
  specifications?: {
    group: string;
    label: string;
    value: string;
    sortOrder: number;
  }[];
}

export interface CreateVariantInput {
  productId: string;
  color: string;
  storageGb: number;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: number;
  originalPrice?: number;
  warrantyMonths?: number;
  sku?: string;
  conditionItems?: { label: string; value: string; sortOrder: number }[];
}

export interface UpdateVariantInput {
  color?: string;
  storageGb?: number;
  conditionGrade?: ConditionGrade;
  batteryHealthPct?: number;
  price?: number;
  originalPrice?: number | null;
  warrantyMonths?: number;
  sku?: string;
  quantityAvailable?: number;
  conditionItems?: { label: string; value: string; sortOrder: number }[];
}

export type { Availability };

import { Money } from "../value-objects/money";
import { Slug } from "../value-objects/slug";
import { ConditionGrade } from "../value-objects/condition-grade";

export type Availability = "IN_STOCK" | "RESERVED" | "SOLD" | "DISCONTINUED";

export interface VariantImageProps {
  id: string;
  mediaId: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ConditionItemProps {
  id?: string;
  label: string;
  value: string;
  sortOrder: number;
}

export interface ProductVariantProps {
  id: string;
  productId: string;
  slug: Slug;
  sku: string | null;
  storageGb: number;
  color: string;
  conditionGrade: ConditionGrade;
  batteryHealthPct: number;
  price: Money;
  originalPrice: Money | null;
  warrantyMonths: number;
  availability: Availability;
  quantityAvailable: number;
  isPublished: boolean;
  images: VariantImageProps[];
  conditionItems: ConditionItemProps[];
}

/**
 * The actual sellable, browsable unit — a specific storage/color/condition/
 * battery-health/price combination of a Product. Owns the rules that protect
 * showroom trust: a variant cannot go live without at least one photo, and
 * battery health / storage must be physically plausible.
 */
export class ProductVariant {
  private constructor(private props: ProductVariantProps) {}

  static create(input: {
    id: string;
    productId: string;
    productSlug: string;
    color: string;
    storageGb: number;
    conditionGrade: ConditionGrade;
    batteryHealthPct: number;
    price: number;
    originalPrice?: number | null;
    warrantyMonths?: number;
    sku?: string | null;
    conditionItems?: ConditionItemProps[];
  }): ProductVariant {
    if (input.storageGb <= 0) {
      throw new Error("storageGb must be a positive number");
    }
    if (input.batteryHealthPct < 0 || input.batteryHealthPct > 100) {
      throw new Error("batteryHealthPct must be between 0 and 100");
    }
    if (input.color.trim().length === 0) {
      throw new Error("color is required");
    }

    const price = Money.create(input.price);
    const originalPrice =
      input.originalPrice != null && input.originalPrice !== undefined
        ? Money.create(input.originalPrice)
        : null;

    const colorSlug = input.color.toLowerCase().trim().replace(/\s+/g, "-");
    const slug = Slug.create(
      `${input.productSlug}-${input.storageGb}gb-${colorSlug}`,
    );

    return new ProductVariant({
      id: input.id,
      productId: input.productId,
      slug,
      sku: input.sku ?? null,
      storageGb: input.storageGb,
      color: input.color.trim(),
      conditionGrade: input.conditionGrade,
      batteryHealthPct: input.batteryHealthPct,
      price,
      originalPrice,
      warrantyMonths: input.warrantyMonths ?? 0,
      availability: "IN_STOCK",
      quantityAvailable: 1,
      isPublished: false,
      images: [],
      conditionItems: input.conditionItems ?? [],
    });
  }

  static reconstruct(props: ProductVariantProps): ProductVariant {
    return new ProductVariant(props);
  }

  get id(): string {
    return this.props.id;
  }

  get isPublished(): boolean {
    return this.props.isPublished;
  }

  /**
   * A used-phone listing without a real photo undermines the showroom's
   * trust promise — publishing is blocked until at least one image exists.
   */
  canPublish(): boolean {
    return this.props.images.length > 0;
  }

  setPublished(published: boolean): void {
    if (published && !this.canPublish()) {
      throw new Error("Cannot publish a variant with no images");
    }
    this.props.isPublished = published;
  }

  setAvailability(availability: Availability): void {
    this.props.availability = availability;
  }

  toProps(): ProductVariantProps {
    return { ...this.props };
  }
}

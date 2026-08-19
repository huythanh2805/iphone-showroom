import { Slug } from "../value-objects/slug";

export interface ProductSpecificationProps {
  group: string;
  label: string;
  value: string;
  sortOrder: number;
}

export interface ProductProps {
  id: string;
  brandId: string;
  categoryId: string;
  name: string;
  series: string | null;
  slug: Slug;
  description: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  specifications: ProductSpecificationProps[];
}

/**
 * The phone MODEL — shared identity/specs for every configuration of, e.g.,
 * "iPhone 15 Pro". See docs/database.md for why this is distinct from
 * ProductVariant.
 */
export class Product {
  private constructor(private props: ProductProps) {}

  static create(input: {
    id: string;
    brandId: string;
    categoryId: string;
    name: string;
    series?: string | null;
    slug?: string;
    description?: string | null;
    isFeatured?: boolean;
    specifications?: ProductSpecificationProps[];
  }): Product {
    if (input.name.trim().length < 2) {
      throw new Error("Product name must be at least 2 characters");
    }
    return new Product({
      id: input.id,
      brandId: input.brandId,
      categoryId: input.categoryId,
      name: input.name.trim(),
      series: input.series ?? null,
      slug: input.slug ? Slug.create(input.slug) : Slug.fromName(input.name),
      description: input.description ?? null,
      isFeatured: input.isFeatured ?? false,
      isPublished: false,
      specifications: input.specifications ?? [],
    });
  }

  static reconstruct(props: ProductProps): Product {
    return new Product(props);
  }

  get id(): string {
    return this.props.id;
  }

  get slug(): Slug {
    return this.props.slug;
  }

  get isPublished(): boolean {
    return this.props.isPublished;
  }

  setPublished(published: boolean): void {
    this.props.isPublished = published;
  }

  toProps(): ProductProps {
    return { ...this.props };
  }
}

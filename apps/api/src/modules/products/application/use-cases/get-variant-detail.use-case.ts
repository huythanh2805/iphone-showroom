import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import {
  PRODUCT_CATALOG_QUERY,
  type IProductCatalogQuery,
  type VariantDetailRow,
  type VariantSummaryRow,
} from "../../domain/repositories/product-catalog.query";

export interface VariantDetailResult {
  variant: VariantDetailRow;
  related: VariantSummaryRow[];
}

@Injectable()
export class GetVariantDetailUseCase {
  constructor(
    @Inject(PRODUCT_CATALOG_QUERY)
    private readonly catalog: IProductCatalogQuery,
  ) {}

  async execute(slug: string): Promise<VariantDetailResult> {
    const variant = await this.catalog.getDetailBySlug(slug, true);
    if (!variant) {
      throw new NotFoundException("Product not found");
    }
    const related = await this.catalog.listRelated(
      variant.productId,
      variant.id,
      4,
    );
    return { variant, related };
  }
}

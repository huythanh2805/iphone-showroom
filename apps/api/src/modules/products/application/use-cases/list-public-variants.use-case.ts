import { Inject, Injectable } from "@nestjs/common";
import {
  PRODUCT_CATALOG_QUERY,
  type IProductCatalogQuery,
  type ProductListFilters,
  type VariantSummaryRow,
} from "../../domain/repositories/product-catalog.query";

export type PublicListFilters = Omit<ProductListFilters, "publishedOnly">;

@Injectable()
export class ListPublicVariantsUseCase {
  constructor(
    @Inject(PRODUCT_CATALOG_QUERY)
    private readonly catalog: IProductCatalogQuery,
  ) {}

  execute(
    filters: PublicListFilters,
  ): Promise<{ items: VariantSummaryRow[]; total: number }> {
    return this.catalog.list({ ...filters, publishedOnly: true });
  }
}

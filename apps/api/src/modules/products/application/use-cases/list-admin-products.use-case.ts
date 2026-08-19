import { Inject, Injectable } from "@nestjs/common";
import {
  PRODUCT_CATALOG_QUERY,
  type AdminProductListFilters,
  type AdminProductSummaryRow,
  type IProductCatalogQuery,
} from "../../domain/repositories/product-catalog.query";

@Injectable()
export class ListAdminProductsUseCase {
  constructor(
    @Inject(PRODUCT_CATALOG_QUERY)
    private readonly catalog: IProductCatalogQuery,
  ) {}

  execute(
    filters: AdminProductListFilters,
  ): Promise<{ items: AdminProductSummaryRow[]; total: number }> {
    return this.catalog.listAdmin(filters);
  }
}

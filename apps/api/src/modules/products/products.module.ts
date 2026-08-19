import { Module } from "@nestjs/common";
import { PRODUCT_CATALOG_QUERY } from "./domain/repositories/product-catalog.query";
import { PRODUCT_REPOSITORY } from "./domain/repositories/product.repository";
import { PRODUCT_VARIANT_REPOSITORY } from "./domain/repositories/product-variant.repository";
import { PrismaProductCatalogQuery } from "./infrastructure/persistence/prisma-product-catalog.query";
import { PrismaProductRepository } from "./infrastructure/persistence/prisma-product.repository";
import { PrismaProductVariantRepository } from "./infrastructure/persistence/prisma-product-variant.repository";
import { CreateProductUseCase } from "./application/use-cases/create-product.use-case";
import { CreateVariantUseCase } from "./application/use-cases/create-variant.use-case";
import { DeleteProductUseCase } from "./application/use-cases/delete-product.use-case";
import { DeleteVariantUseCase } from "./application/use-cases/delete-variant.use-case";
import { GetAdminProductDetailUseCase } from "./application/use-cases/get-admin-product-detail.use-case";
import { GetVariantDetailUseCase } from "./application/use-cases/get-variant-detail.use-case";
import { ListAdminProductsUseCase } from "./application/use-cases/list-admin-products.use-case";
import { ListPublicVariantsUseCase } from "./application/use-cases/list-public-variants.use-case";
import { ManageVariantImagesUseCase } from "./application/use-cases/manage-variant-images.use-case";
import { SetProductPublishedUseCase } from "./application/use-cases/set-product-published.use-case";
import { SetVariantPublishedUseCase } from "./application/use-cases/set-variant-published.use-case";
import { UpdateProductUseCase } from "./application/use-cases/update-product.use-case";
import { UpdateVariantAvailabilityUseCase } from "./application/use-cases/update-variant-availability.use-case";
import { UpdateVariantUseCase } from "./application/use-cases/update-variant.use-case";
import { ProductsController } from "./presentation/controllers/products.controller";
import { ProductsAdminController } from "./presentation/controllers/products-admin.controller";
import { VariantsAdminController } from "./presentation/controllers/variants-admin.controller";

@Module({
  controllers: [
    ProductsController,
    ProductsAdminController,
    VariantsAdminController,
  ],
  providers: [
    { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
    {
      provide: PRODUCT_VARIANT_REPOSITORY,
      useClass: PrismaProductVariantRepository,
    },
    { provide: PRODUCT_CATALOG_QUERY, useClass: PrismaProductCatalogQuery },
    CreateProductUseCase,
    UpdateProductUseCase,
    SetProductPublishedUseCase,
    DeleteProductUseCase,
    ListAdminProductsUseCase,
    GetAdminProductDetailUseCase,
    ListPublicVariantsUseCase,
    GetVariantDetailUseCase,
    CreateVariantUseCase,
    UpdateVariantUseCase,
    SetVariantPublishedUseCase,
    UpdateVariantAvailabilityUseCase,
    DeleteVariantUseCase,
    ManageVariantImagesUseCase,
  ],
})
export class ProductsModule {}

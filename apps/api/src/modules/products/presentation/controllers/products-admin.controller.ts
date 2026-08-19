import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from "@nestjs/common";
import { IsOptional, IsString } from "class-validator";
import { Role } from "@prisma/client";
import { Roles } from "@/common/decorators/roles.decorator";
import {
  paginate,
  PaginationQueryDto,
  type Paginated,
} from "@/common/dto/pagination-query.dto";
import { CreateProductUseCase } from "../../application/use-cases/create-product.use-case";
import { CreateVariantUseCase } from "../../application/use-cases/create-variant.use-case";
import { DeleteProductUseCase } from "../../application/use-cases/delete-product.use-case";
import { GetAdminProductDetailUseCase } from "../../application/use-cases/get-admin-product-detail.use-case";
import { ListAdminProductsUseCase } from "../../application/use-cases/list-admin-products.use-case";
import { SetProductPublishedUseCase } from "../../application/use-cases/set-product-published.use-case";
import { UpdateProductUseCase } from "../../application/use-cases/update-product.use-case";
import {
  AdminProductDetailResponseDto,
  AdminProductSummaryResponseDto,
  AdminVariantResponseDto,
} from "../dto/admin-product-response.dto";
import {
  toAdminProductDetailDto,
  toAdminProductSummaryDto,
  toAdminVariantDto,
} from "../dto/admin-product-response.dto";
import {
  CreateProductDto,
  CreateVariantDto,
  SetPublishedDto,
  UpdateProductDto,
} from "../dto/admin-product.dto";

class AdminProductListQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  isPublished?: string;

  @IsOptional()
  @IsString()
  brandId?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;
}

@Controller({ path: "admin/products", version: "1" })
@Roles(Role.ADMIN, Role.STAFF, Role.EDITOR)
export class ProductsAdminController {
  constructor(
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly setProductPublished: SetProductPublishedUseCase,
    private readonly deleteProduct: DeleteProductUseCase,
    private readonly listAdminProducts: ListAdminProductsUseCase,
    private readonly getAdminProductDetail: GetAdminProductDetailUseCase,
    private readonly createVariant: CreateVariantUseCase,
  ) {}

  @Get()
  async findAll(
    @Query() query: AdminProductListQueryDto,
  ): Promise<Paginated<AdminProductSummaryResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const { items, total } = await this.listAdminProducts.execute({
      page,
      limit,
      search: query.search,
      isPublished:
        query.isPublished === undefined
          ? undefined
          : query.isPublished === "true",
      brandId: query.brandId,
      categoryId: query.categoryId,
    });
    return paginate(items.map(toAdminProductSummaryDto), total, page, limit);
  }

  @Get(":id")
  async findOne(
    @Param("id") id: string,
  ): Promise<AdminProductDetailResponseDto> {
    const { product, variants } = await this.getAdminProductDetail.execute(id);
    return toAdminProductDetailDto(product, variants);
  }

  @Post()
  async create(
    @Body() dto: CreateProductDto,
  ): Promise<AdminProductDetailResponseDto> {
    const product = await this.createProduct.execute(dto);
    return toAdminProductDetailDto(product, []);
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<AdminProductDetailResponseDto> {
    const product = await this.updateProduct.execute(id, dto);
    const { variants } = await this.getAdminProductDetail.execute(id);
    return toAdminProductDetailDto(product, variants);
  }

  @Patch(":id/publish")
  @Roles(Role.ADMIN, Role.STAFF)
  async publish(
    @Param("id") id: string,
    @Body() dto: SetPublishedDto,
  ): Promise<AdminProductDetailResponseDto> {
    const product = await this.setProductPublished.execute(id, dto.isPublished);
    const { variants } = await this.getAdminProductDetail.execute(id);
    return toAdminProductDetailDto(product, variants);
  }

  @Delete(":id")
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.deleteProduct.execute(id);
  }

  @Post(":id/variants")
  async addVariant(
    @Param("id") id: string,
    @Body() dto: CreateVariantDto,
  ): Promise<AdminVariantResponseDto> {
    const variant = await this.createVariant.execute({ productId: id, ...dto });
    return toAdminVariantDto(variant);
  }
}

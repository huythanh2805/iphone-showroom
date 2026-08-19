import { Controller, Get, Param, Query } from "@nestjs/common";
import { Public } from "@/common/decorators/public.decorator";
import { paginate, type Paginated } from "@/common/dto/pagination-query.dto";
import { isConditionGrade } from "../../domain/value-objects/condition-grade";
import { GetVariantDetailUseCase } from "../../application/use-cases/get-variant-detail.use-case";
import { ListPublicVariantsUseCase } from "../../application/use-cases/list-public-variants.use-case";
import { ProductListQueryDto } from "../dto/product-list-query.dto";
import {
  toVariantDetailDto,
  toVariantSummaryDto,
  type VariantDetailResponseDto,
  type VariantSummaryResponseDto,
} from "../dto/variant-response.dto";

@Controller({ path: "products", version: "1" })
@Public()
export class ProductsController {
  constructor(
    private readonly listVariants: ListPublicVariantsUseCase,
    private readonly getVariantDetail: GetVariantDetailUseCase,
  ) {}

  @Get()
  async findAll(
    @Query() query: ProductListQueryDto,
  ): Promise<Paginated<VariantSummaryResponseDto>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const { items, total } = await this.listVariants.execute({
      page,
      limit,
      brandSlugs: query.brand,
      categorySlug: query.category,
      storageGb: query.storage
        ?.map((s) => parseInt(s, 10))
        .filter((n) => !Number.isNaN(n)),
      conditionGrades: query.condition?.filter(isConditionGrade),
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      availability: isAvailability(query.availability)
        ? query.availability
        : undefined,
      search: query.q,
      sort: query.sort,
    });

    return paginate(items.map(toVariantSummaryDto), total, page, limit);
  }

  @Get(":slug")
  async findOne(
    @Param("slug") slug: string,
  ): Promise<VariantDetailResponseDto> {
    const { variant, related } = await this.getVariantDetail.execute(slug);
    return toVariantDetailDto(variant, related);
  }
}

function isAvailability(
  value?: string,
): value is "IN_STOCK" | "RESERVED" | "SOLD" | "DISCONTINUED" {
  return (
    !!value && ["IN_STOCK", "RESERVED", "SOLD", "DISCONTINUED"].includes(value)
  );
}

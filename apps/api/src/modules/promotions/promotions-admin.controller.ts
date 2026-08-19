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
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { Roles } from "@/common/decorators/roles.decorator";
import { PromotionResponseDto } from "./dto/promotion-response.dto";
import {
  CreatePromotionDto,
  UpdatePromotionDto,
} from "./dto/upsert-promotion.dto";
import { PromotionsService } from "./promotions.service";

@Controller({ path: "admin/promotions", version: "1" })
@Roles(Role.ADMIN, Role.STAFF, Role.EDITOR)
export class PromotionsAdminController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Get()
  findAll(): Promise<PromotionResponseDto[]> {
    return this.promotionsService.findAllAdmin();
  }

  @Post()
  create(@Body() dto: CreatePromotionDto): Promise<PromotionResponseDto> {
    return this.promotionsService.create(dto);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdatePromotionDto,
  ): Promise<PromotionResponseDto> {
    return this.promotionsService.update(id, dto);
  }

  @Delete(":id")
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.promotionsService.remove(id);
  }
}

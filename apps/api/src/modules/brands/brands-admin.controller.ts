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
import { BrandResponseDto } from "./dto/brand-response.dto";
import { CreateBrandDto, UpdateBrandDto } from "./dto/upsert-brand.dto";
import { BrandsService } from "./brands.service";

@Controller({ path: "admin/brands", version: "1" })
@Roles(Role.ADMIN, Role.STAFF)
export class BrandsAdminController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  findAll(): Promise<BrandResponseDto[]> {
    return this.brandsService.findAllAdmin();
  }

  @Post()
  create(@Body() dto: CreateBrandDto): Promise<BrandResponseDto> {
    return this.brandsService.create(dto);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateBrandDto,
  ): Promise<BrandResponseDto> {
    return this.brandsService.update(id, dto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.brandsService.remove(id);
  }
}

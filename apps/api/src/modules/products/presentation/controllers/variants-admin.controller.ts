import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { Roles } from "@/common/decorators/roles.decorator";
import { DeleteVariantUseCase } from "../../application/use-cases/delete-variant.use-case";
import { ManageVariantImagesUseCase } from "../../application/use-cases/manage-variant-images.use-case";
import { SetVariantPublishedUseCase } from "../../application/use-cases/set-variant-published.use-case";
import { UpdateVariantAvailabilityUseCase } from "../../application/use-cases/update-variant-availability.use-case";
import { UpdateVariantUseCase } from "../../application/use-cases/update-variant.use-case";
import { AdminVariantResponseDto } from "../dto/admin-product-response.dto";
import { toAdminVariantDto } from "../dto/admin-product-response.dto";
import {
  AddVariantImageDto,
  ReorderVariantImagesDto,
  SetPublishedDto,
  UpdateAvailabilityDto,
  UpdateVariantDto,
} from "../dto/admin-product.dto";

@Controller({ path: "admin/variants", version: "1" })
@Roles(Role.ADMIN, Role.STAFF, Role.EDITOR)
export class VariantsAdminController {
  constructor(
    private readonly updateVariant: UpdateVariantUseCase,
    private readonly setVariantPublished: SetVariantPublishedUseCase,
    private readonly updateAvailability: UpdateVariantAvailabilityUseCase,
    private readonly deleteVariant: DeleteVariantUseCase,
    private readonly manageImages: ManageVariantImagesUseCase,
  ) {}

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateVariantDto,
  ): Promise<AdminVariantResponseDto> {
    const variant = await this.updateVariant.execute(id, dto);
    return toAdminVariantDto(variant);
  }

  @Patch(":id/publish")
  @Roles(Role.ADMIN, Role.STAFF)
  async publish(
    @Param("id") id: string,
    @Body() dto: SetPublishedDto,
  ): Promise<AdminVariantResponseDto> {
    const variant = await this.setVariantPublished.execute(id, dto.isPublished);
    return toAdminVariantDto(variant);
  }

  @Patch(":id/availability")
  @Roles(Role.ADMIN, Role.STAFF)
  async setAvailability(
    @Param("id") id: string,
    @Body() dto: UpdateAvailabilityDto,
  ): Promise<AdminVariantResponseDto> {
    const variant = await this.updateAvailability.execute(id, dto.availability);
    return toAdminVariantDto(variant);
  }

  @Delete(":id")
  @Roles(Role.ADMIN, Role.STAFF)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param("id") id: string): Promise<void> {
    return this.deleteVariant.execute(id);
  }

  @Post(":id/images")
  addImage(@Param("id") id: string, @Body() dto: AddVariantImageDto) {
    return this.manageImages.add(id, dto);
  }

  @Delete(":id/images/:imageId")
  @HttpCode(HttpStatus.NO_CONTENT)
  removeImage(
    @Param("id") id: string,
    @Param("imageId") imageId: string,
  ): Promise<void> {
    return this.manageImages.remove(id, imageId);
  }

  @Patch(":id/images/:imageId/primary")
  @HttpCode(HttpStatus.NO_CONTENT)
  setPrimaryImage(
    @Param("id") id: string,
    @Param("imageId") imageId: string,
  ): Promise<void> {
    return this.manageImages.setPrimary(id, imageId);
  }

  @Patch(":id/images/reorder")
  @HttpCode(HttpStatus.NO_CONTENT)
  reorderImages(
    @Param("id") id: string,
    @Body() dto: ReorderVariantImagesDto,
  ): Promise<void> {
    return this.manageImages.reorder(id, dto.imageIds);
  }
}

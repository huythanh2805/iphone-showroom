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
import { AddGalleryImageDto } from "./dto/add-gallery-image.dto";
import { UpdateBusinessHoursDto } from "./dto/update-business-hours.dto";
import {
  StoreGalleryImageResponseDto,
  StoreInfoResponseDto,
  StoreLocationResponseDto,
} from "./dto/store-response.dto";
import {
  CreateStoreLocationDto,
  UpdateStoreLocationDto,
} from "./dto/upsert-location.dto";
import { UpdateStoreDto } from "./dto/upsert-store.dto";
import { StoreService } from "./store.service";

@Controller({ path: "admin/store", version: "1" })
@Roles(Role.ADMIN)
export class StoreAdminController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  getInfo(): Promise<StoreInfoResponseDto> {
    return this.storeService.getAdminInfo();
  }

  @Patch()
  update(@Body() dto: UpdateStoreDto): Promise<StoreInfoResponseDto> {
    return this.storeService.updateStore(dto);
  }

  @Post("locations")
  createLocation(
    @Body() dto: CreateStoreLocationDto,
  ): Promise<StoreLocationResponseDto> {
    return this.storeService.createLocation(dto);
  }

  @Patch("locations/:id")
  updateLocation(
    @Param("id") id: string,
    @Body() dto: UpdateStoreLocationDto,
  ): Promise<StoreLocationResponseDto> {
    return this.storeService.updateLocation(id, dto);
  }

  @Delete("locations/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  removeLocation(@Param("id") id: string): Promise<void> {
    return this.storeService.removeLocation(id);
  }

  @Patch("locations/:id/hours")
  updateHours(
    @Param("id") id: string,
    @Body() dto: UpdateBusinessHoursDto,
  ): Promise<StoreLocationResponseDto> {
    return this.storeService.updateBusinessHours(id, dto);
  }

  @Roles(Role.ADMIN, Role.STAFF)
  @Get("gallery")
  getGallery(): Promise<StoreGalleryImageResponseDto[]> {
    return this.storeService.getGallery();
  }

  @Roles(Role.ADMIN, Role.STAFF)
  @Post("gallery")
  addGalleryImage(
    @Body() dto: AddGalleryImageDto,
  ): Promise<StoreGalleryImageResponseDto> {
    return this.storeService.addGalleryImage(dto);
  }

  @Roles(Role.ADMIN, Role.STAFF)
  @Delete("gallery/:id")
  @HttpCode(HttpStatus.NO_CONTENT)
  removeGalleryImage(@Param("id") id: string): Promise<void> {
    return this.storeService.removeGalleryImage(id);
  }
}

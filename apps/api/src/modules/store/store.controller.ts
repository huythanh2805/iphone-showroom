import { Controller, Get } from "@nestjs/common";
import { Public } from "@/common/decorators/public.decorator";
import {
  StoreGalleryImageResponseDto,
  StoreInfoResponseDto,
} from "./dto/store-response.dto";
import { StoreService } from "./store.service";

@Controller({ path: "store", version: "1" })
@Public()
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  getInfo(): Promise<StoreInfoResponseDto> {
    return this.storeService.getPublicInfo();
  }

  @Get("gallery")
  getGallery(): Promise<StoreGalleryImageResponseDto[]> {
    return this.storeService.getGallery();
  }
}

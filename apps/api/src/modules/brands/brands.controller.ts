import { Controller, Get } from "@nestjs/common";
import { Public } from "@/common/decorators/public.decorator";
import { BrandResponseDto } from "./dto/brand-response.dto";
import { BrandsService } from "./brands.service";

@Controller({ path: "brands", version: "1" })
@Public()
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  findAll(): Promise<BrandResponseDto[]> {
    return this.brandsService.findAllPublic();
  }
}

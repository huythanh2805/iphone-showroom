import { Controller, Get } from "@nestjs/common";
import { Public } from "@/common/decorators/public.decorator";
import { PromotionResponseDto } from "./dto/promotion-response.dto";
import { PromotionsService } from "./promotions.service";

@Controller({ path: "promotions", version: "1" })
@Public()
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Get()
  findAll(): Promise<PromotionResponseDto[]> {
    return this.promotionsService.findActivePublic();
  }
}

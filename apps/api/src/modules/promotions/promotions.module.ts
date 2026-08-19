import { Module } from "@nestjs/common";
import { PromotionsAdminController } from "./promotions-admin.controller";
import { PromotionsController } from "./promotions.controller";
import { PromotionsService } from "./promotions.service";

@Module({
  controllers: [PromotionsController, PromotionsAdminController],
  providers: [PromotionsService],
})
export class PromotionsModule {}

import { Module } from "@nestjs/common";
import { StoreAdminController } from "./store-admin.controller";
import { StoreController } from "./store.controller";
import { StoreService } from "./store.service";

@Module({
  controllers: [StoreController, StoreAdminController],
  providers: [StoreService],
})
export class StoreModule {}

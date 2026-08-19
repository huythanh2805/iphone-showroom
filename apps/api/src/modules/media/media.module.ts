import { Module } from "@nestjs/common";
import { LocalDiskStorageProvider } from "./local-disk-storage.provider";
import { MediaController } from "./media.controller";
import { MediaService } from "./media.service";
import { STORAGE_PROVIDER } from "./storage.provider";

@Module({
  controllers: [MediaController],
  providers: [MediaService, { provide: STORAGE_PROVIDER, useClass: LocalDiskStorageProvider }],
  exports: [MediaService],
})
export class MediaModule {}

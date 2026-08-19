import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AppConfig } from "@/config/configuration";
import { StorageProvider, StoredFile } from "./storage.provider";

/**
 * Disk-backed implementation of StorageProvider. Swapping to S3/GCS later
 * means adding a new class behind the same interface and changing one
 * provider binding in MediaModule — nothing in MediaService changes.
 */
@Injectable()
export class LocalDiskStorageProvider implements StorageProvider {
  private readonly uploadDir: string;
  private readonly publicUrl: string;

  constructor(configService: ConfigService) {
    const media = configService.getOrThrow<AppConfig["media"]>("app.media");
    this.uploadDir = resolve(media.uploadDir);
    this.publicUrl = media.publicUrl.replace(/\/$/, "");
  }

  async save(
    buffer: Buffer,
    originalName: string,
    _mimeType: string,
  ): Promise<StoredFile> {
    await mkdir(this.uploadDir, { recursive: true });
    const storageKey = `${randomUUID()}${extname(originalName).toLowerCase()}`;
    await writeFile(join(this.uploadDir, storageKey), buffer);
    return { storageKey, url: `${this.publicUrl}/${storageKey}` };
  }

  async delete(storageKey: string): Promise<void> {
    await unlink(join(this.uploadDir, storageKey)).catch(() => undefined);
  }
}

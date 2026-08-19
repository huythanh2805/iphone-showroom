import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "@/database/prisma.service";
import { MediaResponseDto } from "./dto/media-response.dto";
import { STORAGE_PROVIDER, type StorageProvider } from "./storage.provider";

export interface ImageDimensions {
  width?: number;
  height?: number;
}

@Injectable()
export class MediaService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider,
  ) {}

  async upload(
    file: Express.Multer.File,
    altText: string | undefined,
    dimensions: ImageDimensions = {},
  ): Promise<MediaResponseDto> {
    const stored = await this.storage.save(
      file.buffer,
      file.originalname,
      file.mimetype,
    );
    const media = await this.prisma.media.create({
      data: {
        url: stored.url,
        storageKey: stored.storageKey,
        mimeType: file.mimetype,
        sizeBytes: file.size,
        width: dimensions.width,
        height: dimensions.height,
        altText,
      },
    });
    return toResponse(media);
  }

  async remove(id: string): Promise<void> {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new NotFoundException("Media not found");
    }
    await this.storage.delete(media.storageKey);
    await this.prisma.media.delete({ where: { id } });
  }

  async findAll(): Promise<MediaResponseDto[]> {
    const items = await this.prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return items.map(toResponse);
  }
}

function toResponse(media: {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
}): MediaResponseDto {
  return {
    id: media.id,
    url: media.url,
    mimeType: media.mimeType,
    sizeBytes: media.sizeBytes,
    width: media.width,
    height: media.height,
    altText: media.altText,
  };
}

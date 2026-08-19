import { Injectable, NotFoundException } from "@nestjs/common";
import {
  Media,
  Store,
  StoreBusinessHour,
  StoreGalleryImage,
  StoreLocation,
} from "@prisma/client";
import { PrismaService } from "@/database/prisma.service";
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

type LocationWithHours = StoreLocation & { businessHours: StoreBusinessHour[] };
type StoreWithLogo = Store & { logoMedia: Media | null };

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicInfo(): Promise<StoreInfoResponseDto> {
    const store = await this.getOrCreateStore();
    const locations = await this.prisma.storeLocation.findMany({
      where: { isActive: true },
      include: { businessHours: { orderBy: { dayOfWeek: "asc" } } },
      orderBy: { isPrimary: "desc" },
    });
    return toStoreInfoResponse(store, locations);
  }

  async getAdminInfo(): Promise<StoreInfoResponseDto> {
    const store = await this.getOrCreateStore();
    const locations = await this.prisma.storeLocation.findMany({
      include: { businessHours: { orderBy: { dayOfWeek: "asc" } } },
      orderBy: { isPrimary: "desc" },
    });
    return toStoreInfoResponse(store, locations);
  }

  async updateStore(dto: UpdateStoreDto): Promise<StoreInfoResponseDto> {
    const store = await this.getOrCreateStore();
    await this.prisma.store.update({ where: { id: store.id }, data: dto });
    return this.getAdminInfo();
  }

  async createLocation(
    dto: CreateStoreLocationDto,
  ): Promise<StoreLocationResponseDto> {
    if (dto.isPrimary) {
      await this.prisma.storeLocation.updateMany({
        data: { isPrimary: false },
        where: {},
      });
    }
    const location = await this.prisma.storeLocation.create({
      data: { ...dto },
      include: { businessHours: true },
    });
    return toLocationResponse(location);
  }

  async updateLocation(
    id: string,
    dto: UpdateStoreLocationDto,
  ): Promise<StoreLocationResponseDto> {
    await this.ensureLocationExists(id);
    if (dto.isPrimary) {
      await this.prisma.storeLocation.updateMany({
        data: { isPrimary: false },
        where: {},
      });
    }
    const location = await this.prisma.storeLocation.update({
      where: { id },
      data: { ...dto },
      include: { businessHours: { orderBy: { dayOfWeek: "asc" } } },
    });
    return toLocationResponse(location);
  }

  async removeLocation(id: string): Promise<void> {
    await this.ensureLocationExists(id);
    await this.prisma.storeLocation.delete({ where: { id } });
  }

  async updateBusinessHours(
    locationId: string,
    dto: UpdateBusinessHoursDto,
  ): Promise<StoreLocationResponseDto> {
    await this.ensureLocationExists(locationId);

    await this.prisma.$transaction(
      dto.hours.map((hour) =>
        this.prisma.storeBusinessHour.upsert({
          where: {
            locationId_dayOfWeek: { locationId, dayOfWeek: hour.dayOfWeek },
          },
          create: { locationId, ...hour },
          update: { ...hour },
        }),
      ),
    );

    const location = await this.prisma.storeLocation.findUniqueOrThrow({
      where: { id: locationId },
      include: { businessHours: { orderBy: { dayOfWeek: "asc" } } },
    });
    return toLocationResponse(location);
  }

  async getGallery(): Promise<StoreGalleryImageResponseDto[]> {
    const images = await this.prisma.storeGalleryImage.findMany({
      include: { media: true },
      orderBy: { sortOrder: "asc" },
    });
    return images.map(toGalleryResponse);
  }

  async addGalleryImage(
    dto: AddGalleryImageDto,
  ): Promise<StoreGalleryImageResponseDto> {
    const image = await this.prisma.storeGalleryImage.create({
      data: {
        mediaId: dto.mediaId,
        caption: dto.caption,
        locationId: dto.locationId,
      },
      include: { media: true },
    });
    return toGalleryResponse(image);
  }

  async removeGalleryImage(id: string): Promise<void> {
    const image = await this.prisma.storeGalleryImage.findUnique({
      where: { id },
    });
    if (!image) {
      throw new NotFoundException("Gallery image not found");
    }
    await this.prisma.storeGalleryImage.delete({ where: { id } });
  }

  private async getOrCreateStore(): Promise<StoreWithLogo> {
    const existing = await this.prisma.store.findFirst({
      include: { logoMedia: true },
    });
    if (existing) {
      return existing;
    }
    return this.prisma.store.create({
      data: { name: "iPhone Showroom" },
      include: { logoMedia: true },
    });
  }

  private async ensureLocationExists(id: string): Promise<void> {
    const location = await this.prisma.storeLocation.findUnique({
      where: { id },
    });
    if (!location) {
      throw new NotFoundException("Store location not found");
    }
  }
}

function toStoreInfoResponse(
  store: StoreWithLogo,
  locations: LocationWithHours[],
): StoreInfoResponseDto {
  return {
    name: store.name,
    tagline: store.tagline,
    description: store.description,
    logoUrl: store.logoMedia?.url ?? null,
    phone: store.phone,
    zaloLink: store.zaloLink,
    messengerLink: store.messengerLink,
    facebookLink: store.facebookLink,
    instagramLink: store.instagramLink,
    defaultSeoTitle: store.defaultSeoTitle,
    defaultSeoDescription: store.defaultSeoDescription,
    locations: locations.map(toLocationResponse),
  };
}

function toLocationResponse(
  location: LocationWithHours,
): StoreLocationResponseDto {
  return {
    id: location.id,
    name: location.name,
    addressLine: location.addressLine,
    ward: location.ward,
    city: location.city,
    phone: location.phone,
    latitude: location.latitude,
    longitude: location.longitude,
    mapEmbedUrl: location.mapEmbedUrl,
    isPrimary: location.isPrimary,
    isActive: location.isActive,
    businessHours: location.businessHours.map((h) => ({
      dayOfWeek: h.dayOfWeek,
      openTime: h.openTime,
      closeTime: h.closeTime,
      isClosed: h.isClosed,
    })),
  };
}

function toGalleryResponse(
  image: StoreGalleryImage & { media: Media },
): StoreGalleryImageResponseDto {
  return {
    id: image.id,
    url: image.media.url,
    caption: image.caption,
    locationId: image.locationId,
  };
}

import { Injectable, NotFoundException } from "@nestjs/common";
import { Media, Promotion, PromotionProduct } from "@prisma/client";
import { slugify } from "@/common/utils/slugify";
import { PrismaService } from "@/database/prisma.service";
import { PromotionResponseDto } from "./dto/promotion-response.dto";
import {
  CreatePromotionDto,
  UpdatePromotionDto,
} from "./dto/upsert-promotion.dto";

type PromotionWithRelations = Promotion & {
  bannerMedia: Media | null;
  products: PromotionProduct[];
};

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findActivePublic(): Promise<PromotionResponseDto[]> {
    const now = new Date();
    const promotions = await this.prisma.promotion.findMany({
      where: { isActive: true, startDate: { lte: now }, endDate: { gte: now } },
      include: { bannerMedia: true, products: true },
      orderBy: { sortOrder: "asc" },
    });
    return promotions.map(toResponse);
  }

  async findAllAdmin(): Promise<PromotionResponseDto[]> {
    const promotions = await this.prisma.promotion.findMany({
      include: { bannerMedia: true, products: true },
      orderBy: { createdAt: "desc" },
    });
    return promotions.map(toResponse);
  }

  async create(dto: CreatePromotionDto): Promise<PromotionResponseDto> {
    const slug = await this.uniqueSlug(dto.title);
    const promotion = await this.prisma.promotion.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        bannerMediaId: dto.bannerMediaId,
        linkUrl: dto.linkUrl,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        products: dto.variantIds
          ? { create: dto.variantIds.map((variantId) => ({ variantId })) }
          : undefined,
      },
      include: { bannerMedia: true, products: true },
    });
    return toResponse(promotion);
  }

  async update(
    id: string,
    dto: UpdatePromotionDto,
  ): Promise<PromotionResponseDto> {
    await this.ensureExists(id);

    if (dto.variantIds) {
      await this.prisma.promotionProduct.deleteMany({
        where: { promotionId: id },
      });
    }

    const promotion = await this.prisma.promotion.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        bannerMediaId: dto.bannerMediaId,
        linkUrl: dto.linkUrl,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        isActive: dto.isActive,
        products: dto.variantIds
          ? { create: dto.variantIds.map((variantId) => ({ variantId })) }
          : undefined,
      },
      include: { bannerMedia: true, products: true },
    });
    return toResponse(promotion);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    await this.prisma.promotion.delete({ where: { id } });
  }

  private async ensureExists(id: string): Promise<void> {
    const promotion = await this.prisma.promotion.findUnique({ where: { id } });
    if (!promotion) {
      throw new NotFoundException("Promotion not found");
    }
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    let candidate = base;
    let suffix = 1;
    while (
      await this.prisma.promotion.findUnique({ where: { slug: candidate } })
    ) {
      candidate = `${base}-${++suffix}`;
    }
    return candidate;
  }
}

function toResponse(promotion: PromotionWithRelations): PromotionResponseDto {
  return {
    id: promotion.id,
    title: promotion.title,
    slug: promotion.slug,
    description: promotion.description,
    bannerUrl: promotion.bannerMedia?.url ?? null,
    linkUrl: promotion.linkUrl,
    startDate: promotion.startDate,
    endDate: promotion.endDate,
    isActive: promotion.isActive,
    highlightedVariantIds: promotion.products.map((p) => p.variantId),
  };
}

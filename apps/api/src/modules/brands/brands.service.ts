import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Brand, Media } from "@prisma/client";
import { slugify } from "@/common/utils/slugify";
import { PrismaService } from "@/database/prisma.service";
import { BrandResponseDto } from "./dto/brand-response.dto";
import { CreateBrandDto, UpdateBrandDto } from "./dto/upsert-brand.dto";

type BrandWithLogo = Brand & { logoMedia: Media | null };

@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllPublic(): Promise<BrandResponseDto[]> {
    const brands = await this.prisma.brand.findMany({
      where: { isActive: true },
      include: { logoMedia: true },
      orderBy: { name: "asc" },
    });
    return brands.map(toResponse);
  }

  async findAllAdmin(): Promise<BrandResponseDto[]> {
    const brands = await this.prisma.brand.findMany({
      include: { logoMedia: true },
      orderBy: { name: "asc" },
    });
    return brands.map(toResponse);
  }

  async create(dto: CreateBrandDto): Promise<BrandResponseDto> {
    const slug = await this.uniqueSlug(dto.name);
    const brand = await this.prisma.brand.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        logoMediaId: dto.logoMediaId,
      },
      include: { logoMedia: true },
    });
    return toResponse(brand);
  }

  async update(id: string, dto: UpdateBrandDto): Promise<BrandResponseDto> {
    await this.ensureExists(id);
    const brand = await this.prisma.brand.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        logoMediaId: dto.logoMediaId,
        isActive: dto.isActive,
      },
      include: { logoMedia: true },
    });
    return toResponse(brand);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    const productCount = await this.prisma.product.count({
      where: { brandId: id },
    });
    if (productCount > 0) {
      throw new ConflictException(
        "Cannot delete a brand that still has products",
      );
    }
    await this.prisma.brand.delete({ where: { id } });
  }

  private async ensureExists(id: string): Promise<void> {
    const brand = await this.prisma.brand.findUnique({ where: { id } });
    if (!brand) {
      throw new NotFoundException("Brand not found");
    }
  }

  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    let candidate = base;
    let suffix = 1;
    while (await this.prisma.brand.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${++suffix}`;
    }
    return candidate;
  }
}

function toResponse(brand: BrandWithLogo): BrandResponseDto {
  return {
    id: brand.id,
    name: brand.name,
    slug: brand.slug,
    description: brand.description,
    logoUrl: brand.logoMedia?.url ?? null,
    isActive: brand.isActive,
  };
}

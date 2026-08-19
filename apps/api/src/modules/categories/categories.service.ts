import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Category } from "@prisma/client";
import { slugify } from "@/common/utils/slugify";
import { PrismaService } from "@/database/prisma.service";
import { CategoryResponseDto } from "./dto/category-response.dto";
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from "./dto/upsert-category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllPublic(): Promise<CategoryResponseDto[]> {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });
    return categories.map(toResponse);
  }

  async findAllAdmin(): Promise<CategoryResponseDto[]> {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: "asc" },
    });
    return categories.map(toResponse);
  }

  async create(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    const slug = await this.uniqueSlug(dto.name);
    const category = await this.prisma.category.create({
      data: { name: dto.name, slug, description: dto.description },
    });
    return toResponse(category);
  }

  async update(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    await this.ensureExists(id);
    const category = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        isActive: dto.isActive,
      },
    });
    return toResponse(category);
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    const productCount = await this.prisma.product.count({
      where: { categoryId: id },
    });
    if (productCount > 0) {
      throw new ConflictException(
        "Cannot delete a category that still has products",
      );
    }
    await this.prisma.category.delete({ where: { id } });
  }

  private async ensureExists(id: string): Promise<void> {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new NotFoundException("Category not found");
    }
  }

  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    let candidate = base;
    let suffix = 1;
    while (
      await this.prisma.category.findUnique({ where: { slug: candidate } })
    ) {
      candidate = `${base}-${++suffix}`;
    }
    return candidate;
  }
}

function toResponse(category: Category): CategoryResponseDto {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    isActive: category.isActive,
  };
}

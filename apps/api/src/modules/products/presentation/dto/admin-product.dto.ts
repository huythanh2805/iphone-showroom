import { Type } from "class-transformer";
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";
import { CONDITION_GRADES } from "../../domain/value-objects/condition-grade";

export class SpecificationEntryDto {
  @IsString()
  @MinLength(1)
  group!: string;

  @IsString()
  @MinLength(1)
  label!: string;

  @IsString()
  @MinLength(1)
  value!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;
}

export class ConditionItemEntryDto {
  @IsString()
  @MinLength(1)
  label!: string;

  @IsString()
  @MinLength(1)
  value!: string;

  @IsInt()
  @Min(0)
  sortOrder!: number;
}

export class CreateProductDto {
  @IsUUID()
  brandId!: string;

  @IsUUID()
  categoryId!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsString()
  series?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecificationEntryDto)
  specifications?: SpecificationEntryDto[];
}

export class UpdateProductDto {
  @IsOptional()
  @IsUUID()
  brandId?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  name?: string;

  @IsOptional()
  @IsString()
  series?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpecificationEntryDto)
  specifications?: SpecificationEntryDto[];
}

export class SetPublishedDto {
  @IsBoolean()
  isPublished!: boolean;
}

export class CreateVariantDto {
  @IsString()
  @MinLength(1)
  color!: string;

  @IsInt()
  @Min(1)
  storageGb!: number;

  @IsIn(CONDITION_GRADES)
  conditionGrade!: (typeof CONDITION_GRADES)[number];

  @IsInt()
  @Min(0)
  batteryHealthPct!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  originalPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  warrantyMonths?: number;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConditionItemEntryDto)
  conditionItems?: ConditionItemEntryDto[];
}

export class UpdateVariantDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  color?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  storageGb?: number;

  @IsOptional()
  @IsIn(CONDITION_GRADES)
  conditionGrade?: (typeof CONDITION_GRADES)[number];

  @IsOptional()
  @IsInt()
  @Min(0)
  batteryHealthPct?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  originalPrice?: number | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  warrantyMonths?: number;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  quantityAvailable?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConditionItemEntryDto)
  conditionItems?: ConditionItemEntryDto[];
}

export class UpdateAvailabilityDto {
  @IsIn(["IN_STOCK", "RESERVED", "SOLD", "DISCONTINUED"])
  availability!: "IN_STOCK" | "RESERVED" | "SOLD" | "DISCONTINUED";
}

export class AddVariantImageDto {
  @IsUUID()
  mediaId!: string;

  @IsOptional()
  @IsString()
  altText?: string;
}

export class ReorderVariantImagesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(undefined, { each: true })
  imageIds!: string[];
}

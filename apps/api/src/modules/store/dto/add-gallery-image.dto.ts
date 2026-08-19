import { IsOptional, IsString, IsUUID } from "class-validator";

export class AddGalleryImageDto {
  @IsUUID()
  mediaId!: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsUUID()
  locationId?: string;
}

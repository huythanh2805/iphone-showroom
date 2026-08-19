import { IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateStoreDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  tagline?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsUUID()
  logoMediaId?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  zaloLink?: string;

  @IsOptional()
  @IsString()
  messengerLink?: string;

  @IsOptional()
  @IsString()
  facebookLink?: string;

  @IsOptional()
  @IsString()
  instagramLink?: string;

  @IsOptional()
  @IsString()
  defaultSeoTitle?: string;

  @IsOptional()
  @IsString()
  defaultSeoDescription?: string;
}

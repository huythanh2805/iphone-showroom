export class BrandResponseDto {
  id!: string;
  name!: string;
  slug!: string;
  description!: string | null;
  logoUrl!: string | null;
  isActive!: boolean;
}

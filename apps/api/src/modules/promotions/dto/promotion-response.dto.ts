export class PromotionResponseDto {
  id!: string;
  title!: string;
  slug!: string;
  description!: string | null;
  bannerUrl!: string | null;
  linkUrl!: string | null;
  startDate!: Date;
  endDate!: Date;
  isActive!: boolean;
  highlightedVariantIds!: string[];
}

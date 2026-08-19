export class StoreBusinessHourDto {
  dayOfWeek!: number;
  openTime!: string | null;
  closeTime!: string | null;
  isClosed!: boolean;
}

export class StoreLocationResponseDto {
  id!: string;
  name!: string;
  addressLine!: string;
  ward!: string | null;
  city!: string;
  phone!: string | null;
  latitude!: number | null;
  longitude!: number | null;
  mapEmbedUrl!: string | null;
  isPrimary!: boolean;
  isActive!: boolean;
  businessHours!: StoreBusinessHourDto[];
}

export class StoreInfoResponseDto {
  name!: string;
  tagline!: string | null;
  description!: string | null;
  logoUrl!: string | null;
  phone!: string | null;
  zaloLink!: string | null;
  messengerLink!: string | null;
  facebookLink!: string | null;
  instagramLink!: string | null;
  defaultSeoTitle!: string | null;
  defaultSeoDescription!: string | null;
  locations!: StoreLocationResponseDto[];
}

export class StoreGalleryImageResponseDto {
  id!: string;
  url!: string;
  caption!: string | null;
  locationId!: string | null;
}

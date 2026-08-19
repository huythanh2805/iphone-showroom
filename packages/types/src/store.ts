export interface StoreBusinessHourDto {
  dayOfWeek: number;
  openTime: string | null;
  closeTime: string | null;
  isClosed: boolean;
}

export interface StoreLocationDto {
  id: string;
  name: string;
  addressLine: string;
  ward: string | null;
  city: string;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  mapEmbedUrl: string | null;
  isPrimary: boolean;
  businessHours: StoreBusinessHourDto[];
}

export interface StoreInfoDto {
  name: string;
  tagline: string | null;
  description: string | null;
  logoUrl: string | null;
  phone: string | null;
  zaloLink: string | null;
  messengerLink: string | null;
  facebookLink: string | null;
  instagramLink: string | null;
  locations: StoreLocationDto[];
}

export interface StoreGalleryImageDto {
  id: string;
  url: string;
  caption: string | null;
}

export interface PromotionDto {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  bannerUrl: string | null;
  linkUrl: string | null;
  startDate: string;
  endDate: string;
}

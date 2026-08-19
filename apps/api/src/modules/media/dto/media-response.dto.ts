export class MediaResponseDto {
  id!: string;
  url!: string;
  mimeType!: string;
  sizeBytes!: number;
  width!: number | null;
  height!: number | null;
  altText!: string | null;
}

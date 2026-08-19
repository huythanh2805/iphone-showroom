export interface StoredFile {
  storageKey: string;
  url: string;
}

export interface StorageProvider {
  save(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
  ): Promise<StoredFile>;
  delete(storageKey: string): Promise<void>;
}

export const STORAGE_PROVIDER = Symbol("STORAGE_PROVIDER");

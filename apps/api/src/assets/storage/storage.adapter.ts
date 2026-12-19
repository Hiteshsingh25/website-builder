export interface StorageAdapter {
  save(
    storageKey: string,
    buffer: Buffer,
    mimeType?: string,
  ): Promise<string | void>;
  delete(storageKeyOrUrl: string): Promise<void>;
  resolveLocalPath(storageKey: string): string;
}

export const STORAGE_ADAPTER = Symbol('STORAGE_ADAPTER');

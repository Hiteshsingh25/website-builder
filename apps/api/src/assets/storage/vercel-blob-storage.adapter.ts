import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { del, put } from '@vercel/blob';
import type { EnvConfig } from '../../config/env.validation';
import type { StorageAdapter } from './storage.adapter';

@Injectable()
export class VercelBlobStorageAdapter implements StorageAdapter {
  private readonly token: string | undefined;

  constructor(configService: ConfigService<EnvConfig, true>) {
    this.token = configService.get('BLOB_READ_WRITE_TOKEN', { infer: true });
  }

  async save(
    storageKey: string,
    buffer: Buffer,
    mimeType?: string,
  ): Promise<string> {
    const blob = await put(storageKey, buffer, {
      access: 'public',
      contentType: mimeType,
      token: this.token,
    });
    return blob.url;
  }

  async delete(storageKeyOrUrl: string): Promise<void> {
    try {
      await del(storageKeyOrUrl, { token: this.token });
    } catch {
      // Ignore missing blob errors during cleanup.
    }
  }

  resolveLocalPath(storageKey: string): string {
    return storageKey;
  }
}

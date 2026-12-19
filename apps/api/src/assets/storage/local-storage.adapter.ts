import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { EnvConfig } from '../../config/env.validation';
import type { StorageAdapter } from './storage.adapter';

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private readonly rootDir: string;

  constructor(configService: ConfigService<EnvConfig, true>) {
    const configured = configService.get('LOCAL_UPLOAD_DIR', { infer: true });
    this.rootDir = path.isAbsolute(configured)
      ? configured
      : path.resolve(process.cwd(), '../../', configured);
  }

  async save(storageKey: string, buffer: Buffer): Promise<void> {
    const fullPath = this.resolveLocalPath(storageKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
  }

  async delete(storageKey: string): Promise<void> {
    const fullPath = this.resolveLocalPath(storageKey);
    try {
      await fs.unlink(fullPath);
    } catch {
      // File may already be absent on disk; metadata cleanup can still proceed.
    }
  }

  resolveLocalPath(storageKey: string): string {
    const safeKey = storageKey.replace(/^(\.\.[/\\])+/, '');
    return path.resolve(this.rootDir, safeKey);
  }
}

import { BadRequestException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';
import type { EnvConfig } from '../config/env.validation';
import type { WebsitesService } from '../websites/websites.service';
import { AssetsService } from './assets.service';
import type { StorageAdapter } from './storage/storage.adapter';

describe('AssetsService', () => {
  const ownerId = new Types.ObjectId().toString();
  const websiteId = new Types.ObjectId().toString();

  const mockConfig = {
    get: jest.fn((key: keyof EnvConfig) => {
      if (key === 'MAX_IMAGE_UPLOAD_MB') return 15;
      if (key === 'MAX_VIDEO_UPLOAD_MB') return 100;
      if (key === 'API_BASE_URL') return 'http://localhost:4000';
      return '';
    }),
  } as unknown as ConfigService<EnvConfig, true>;

  const mockWebsitesService = {
    findOwnedOrThrow: jest.fn().mockResolvedValue({
      _id: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
    }),
  } as unknown as WebsitesService;

  const mockStorage: StorageAdapter = {
    save: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
    resolveLocalPath: jest.fn((key) => `/tmp/${key}`),
  };

  it('rejects unsupported MIME types such as text/html or executable scripts', async () => {
    const mockAssetModel = { create: jest.fn() };
    const service = new AssetsService(
      mockAssetModel as never,
      mockStorage,
      mockWebsitesService,
      mockConfig,
    );

    const fakeFile = {
      originalname: 'evil.html',
      mimetype: 'text/html',
      size: 128,
      buffer: Buffer.from('<script>alert(1)</script>'),
    } as Express.Multer.File;

    await expect(
      service.uploadForWebsite(ownerId, websiteId, fakeFile),
    ).rejects.toThrow(BadRequestException);
    expect(mockStorage.save).not.toHaveBeenCalled();
  });

  it('rejects spoofed image MIME when file magic bytes do not match PNG', async () => {
    const mockAssetModel = { create: jest.fn() };
    const service = new AssetsService(
      mockAssetModel as never,
      mockStorage,
      mockWebsitesService,
      mockConfig,
    );

    const spoofedPng = {
      originalname: 'spoof.png',
      mimetype: 'image/png',
      size: 32,
      buffer: Buffer.from('not-a-real-png-header-bytes'),
    } as Express.Multer.File;

    await expect(
      service.uploadForWebsite(ownerId, websiteId, spoofedPng),
    ).rejects.toThrow(BadRequestException);
    expect(mockStorage.save).not.toHaveBeenCalled();
  });

  it('saves valid PNG bytes through the storage adapter and stores metadata', async () => {
    const createdId = new Types.ObjectId();
    const mockAssetModel = {
      create: jest.fn().mockImplementation((payload) => ({
        ...payload,
        _id: createdId,
        createdAt: new Date(),
      })),
    };
    const service = new AssetsService(
      mockAssetModel as never,
      mockStorage,
      mockWebsitesService,
      mockConfig,
    );

    const validPng = {
      originalname: 'hero.png',
      mimetype: 'image/png',
      size: 24,
      buffer: Buffer.from([
        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      ]),
    } as Express.Multer.File;

    const result = await service.uploadForWebsite(ownerId, websiteId, validPng);
    expect(mockStorage.save).toHaveBeenCalledTimes(1);
    expect(result.mediaType).toBe('image');
    expect(result.publicUrl).toContain('/api/v1/assets/');
  });
});

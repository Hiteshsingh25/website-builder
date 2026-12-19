import * as crypto from 'node:crypto';
import * as path from 'node:path';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { EnvConfig } from '../config/env.validation';
import { WebsitesService } from '../websites/websites.service';
import { ListAssetsQueryDto, UpdateAssetDto } from './dto/asset.dto';
import { Asset, AssetDocument, AssetMediaType } from './schemas/asset.schema';
import { STORAGE_ADAPTER, type StorageAdapter } from './storage/storage.adapter';

export interface AssetResponse {
  id: string;
  ownerId: string;
  websiteId?: string;
  originalName: string;
  storageKey: string;
  publicUrl: string;
  mimeType: string;
  mediaType: AssetMediaType;
  sizeBytes: number;
  width?: number;
  height?: number;
  altText?: string;
  createdAt: Date;
}

const ALLOWED_IMAGE_MIMES = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const ALLOWED_VIDEO_MIMES = new Map<string, string>([
  ['video/mp4', '.mp4'],
  ['video/webm', '.webm'],
  ['video/quicktime', '.mov'],
]);

/**
 * Validates common image/video magic bytes so we never rely solely on file extensions.
 */
function verifyFileSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'video/mp4' || mimeType === 'video/quicktime') {
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (mimeType === 'video/webm') {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

@Injectable()
export class AssetsService {
  constructor(
    @InjectModel(Asset.name) private readonly assetModel: Model<AssetDocument>,
    @Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter,
    private readonly websitesService: WebsitesService,
    private readonly configService: ConfigService<EnvConfig, true>,
  ) {}

  async listForWebsite(
    ownerId: string,
    websiteId: string,
    query: ListAssetsQueryDto,
  ): Promise<{ items: AssetResponse[]; total: number; page: number; limit: number }> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
    const limit = Math.min(
      60,
      Math.max(1, Number.parseInt(query.limit ?? '30', 10) || 30),
    );
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      ownerId: website.ownerId,
      websiteId: website._id,
    };
    if (query.mediaType) {
      filter.mediaType = query.mediaType;
    }
    if (query.q?.trim()) {
      const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ originalName: regex }, { altText: regex }];
    }

    const [docs, total] = await Promise.all([
      this.assetModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.assetModel.countDocuments(filter).exec(),
    ]);

    return {
      items: docs.map((doc) => this.toResponse(doc)),
      total,
      page,
      limit,
    };
  }

  async uploadForWebsite(
    ownerId: string,
    websiteId: string,
    file: Express.Multer.File | undefined,
    altText?: string,
  ): Promise<AssetResponse> {
    if (!file) {
      throw new BadRequestException('No file was provided');
    }

    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );

    const isImage = ALLOWED_IMAGE_MIMES.has(file.mimetype);
    const isVideo = ALLOWED_VIDEO_MIMES.has(file.mimetype);

    if (!isImage && !isVideo) {
      throw new BadRequestException(
        'Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, MP4, WEBM, MOV.',
      );
    }

    const maxImageBytes =
      this.configService.get('MAX_IMAGE_UPLOAD_MB', { infer: true }) *
      1024 *
      1024;
    const maxVideoBytes =
      this.configService.get('MAX_VIDEO_UPLOAD_MB', { infer: true }) *
      1024 *
      1024;

    const maxBytes = isVideo ? maxVideoBytes : maxImageBytes;
    if (file.size > maxBytes) {
      throw new PayloadTooLargeException(
        `File exceeds maximum size limit (${isVideo ? 'video' : 'image'})`,
      );
    }

    if (!verifyFileSignature(file.buffer, file.mimetype)) {
      throw new BadRequestException(
        'File contents do not match the declared media format',
      );
    }

    const ext =
      ALLOWED_IMAGE_MIMES.get(file.mimetype) ??
      ALLOWED_VIDEO_MIMES.get(file.mimetype) ??
      path.extname(file.originalname).toLowerCase();

    const assetId = new Types.ObjectId();
    const storageKey = `${ownerId}/${website._id.toString()}/${assetId.toString()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

    const externalUrl = await this.storage.save(
      storageKey,
      file.buffer,
      file.mimetype,
    );

    const apiBase = (
      this.configService.get('API_BASE_URL', { infer: true }) ?? ''
    ).replace(/\/+$/, '');
    const publicUrl =
      typeof externalUrl === 'string' && externalUrl.startsWith('http')
        ? externalUrl
        : `${apiBase}/api/v1/assets/${assetId.toString()}/file`;

    const created = await this.assetModel.create({
      _id: assetId,
      ownerId: website.ownerId,
      websiteId: website._id,
      originalName: file.originalname.slice(0, 200),
      storageKey,
      publicUrl,
      mimeType: file.mimetype,
      mediaType: isVideo ? 'video' : 'image',
      sizeBytes: file.size,
      altText: altText?.trim(),
    });

    return this.toResponse(created);
  }

  async updateForOwner(
    ownerId: string,
    assetId: string,
    dto: UpdateAssetDto,
  ): Promise<AssetResponse> {
    const asset = await this.findOwnedOrThrow(ownerId, assetId);
    if (dto.originalName !== undefined) {
      asset.originalName = dto.originalName.trim();
    }
    if (dto.altText !== undefined) {
      asset.altText = dto.altText.trim();
    }
    await asset.save();
    return this.toResponse(asset);
  }

  async deleteForOwner(ownerId: string, assetId: string): Promise<void> {
    const asset = await this.findOwnedOrThrow(ownerId, assetId);
    const deleteTarget = asset.publicUrl?.startsWith('https://')
      ? asset.publicUrl
      : asset.storageKey;
    await this.storage.delete(deleteTarget);
    await this.assetModel
      .deleteOne({ _id: asset._id, ownerId: asset.ownerId })
      .exec();
  }

  async getFileForServing(assetId: string): Promise<{
    localPath: string;
    redirectUrl?: string;
    mimeType: string;
    originalName: string;
  }> {
    if (!Types.ObjectId.isValid(assetId)) {
      throw new NotFoundException('Asset not found');
    }
    const asset = await this.assetModel.findById(assetId).exec();
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    if (asset.publicUrl?.startsWith('https://')) {
      return {
        localPath: '',
        redirectUrl: asset.publicUrl,
        mimeType: asset.mimeType,
        originalName: asset.originalName,
      };
    }
    return {
      localPath: this.storage.resolveLocalPath(asset.storageKey),
      mimeType: asset.mimeType,
      originalName: asset.originalName,
    };
  }

  private async findOwnedOrThrow(
    ownerId: string,
    assetId: string,
  ): Promise<AssetDocument> {
    if (!Types.ObjectId.isValid(assetId) || !Types.ObjectId.isValid(ownerId)) {
      throw new NotFoundException('Asset not found');
    }
    const asset = await this.assetModel
      .findOne({
        _id: new Types.ObjectId(assetId),
        ownerId: new Types.ObjectId(ownerId),
      })
      .exec();
    if (!asset) {
      throw new NotFoundException('Asset not found');
    }
    return asset;
  }

  toResponse(doc: AssetDocument): AssetResponse {
    const apiBase = (
      this.configService.get('API_BASE_URL', { infer: true }) ?? ''
    ).replace(/\/+$/, '');
    return {
      id: doc._id.toString(),
      ownerId: doc.ownerId.toString(),
      websiteId: doc.websiteId?.toString(),
      originalName: doc.originalName,
      storageKey: doc.storageKey,
      publicUrl:
        doc.publicUrl ??
        `${apiBase}/api/v1/assets/${doc._id.toString()}/file`,
      mimeType: doc.mimeType,
      mediaType: doc.mediaType,
      sizeBytes: doc.sizeBytes,
      width: doc.width,
      height: doc.height,
      altText: doc.altText,
      createdAt: doc.createdAt,
    };
  }
}

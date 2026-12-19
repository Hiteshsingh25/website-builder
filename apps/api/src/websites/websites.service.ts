import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { slugify } from '../common/utils/slug.util';
import {
  CreateWebsiteDto,
  ListWebsitesQueryDto,
  UpdateWebsiteDto,
} from './dto/website.dto';
import {
  Website,
  WebsiteDocument,
  WebsiteStatus,
  WebsiteTheme,
} from './schemas/website.schema';

export interface WebsiteResponse {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  category: string;
  description?: string;
  location?: string;
  theme: WebsiteTheme;
  status: WebsiteStatus;
  publishedVersionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginatedWebsitesResponse {
  items: WebsiteResponse[];
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class WebsitesService {
  constructor(
    @InjectModel(Website.name)
    private readonly websiteModel: Model<WebsiteDocument>,
  ) {}

  /**
   * Lists websites owned strictly by the authenticated user.
   */
  async listForOwner(
    ownerId: string,
    query: ListWebsitesQueryDto,
  ): Promise<PaginatedWebsitesResponse> {
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(query.limit ?? '20', 10) || 20),
    );
    const skip = (page - 1) * limit;

    const filter: { ownerId: Types.ObjectId; status?: WebsiteStatus } = {
      ownerId: new Types.ObjectId(ownerId),
    };
    if (query.status) {
      filter.status = query.status;
    }

    const [docs, total] = await Promise.all([
      this.websiteModel
        .find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.websiteModel.countDocuments(filter).exec(),
    ]);

    return {
      items: docs.map((doc) => this.toResponse(doc)),
      total,
      page,
      limit,
    };
  }

  /**
   * Creates a new website owned by the authenticated user.
   */
  async createForOwner(
    ownerId: string,
    dto: CreateWebsiteDto,
  ): Promise<WebsiteResponse> {
    const baseSlug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    const uniqueSlug = await this.resolveUniqueSlug(baseSlug, dto.slug);

    const created = await this.websiteModel.create({
      ownerId: new Types.ObjectId(ownerId),
      name: dto.name.trim(),
      slug: uniqueSlug,
      category: dto.category.trim(),
      description: dto.description?.trim(),
      location: dto.location?.trim(),
      status: 'draft',
    });

    return this.toResponse(created);
  }

  /**
   * Fetches a single website scoped to the authenticated owner.
   */
  async getForOwner(
    ownerId: string,
    websiteId: string,
  ): Promise<WebsiteResponse> {
    const website = await this.findOwnedOrThrow(ownerId, websiteId);
    return this.toResponse(website);
  }

  /**
   * Updates mutable website fields scoped to the authenticated owner.
   */
  async updateForOwner(
    ownerId: string,
    websiteId: string,
    dto: UpdateWebsiteDto,
  ): Promise<WebsiteResponse> {
    const website = await this.findOwnedOrThrow(ownerId, websiteId);

    if (dto.slug && dto.slug !== website.slug) {
      const normalized = slugify(dto.slug);
      const conflict = await this.websiteModel
        .findOne({ slug: normalized, _id: { $ne: website._id } })
        .exec();
      if (conflict) {
        throw new ConflictException('That website slug is already in use');
      }
      website.slug = normalized;
    }

    if (dto.name !== undefined) {
      website.name = dto.name.trim();
    }
    if (dto.category !== undefined) {
      website.category = dto.category.trim();
    }
    if (dto.description !== undefined) {
      website.description = dto.description.trim();
    }
    if (dto.location !== undefined) {
      website.location = dto.location.trim();
    }
    if (dto.status !== undefined) {
      website.status = dto.status;
    }
    if (dto.theme !== undefined) {
      website.theme = {
        ...website.theme,
        ...dto.theme,
        colors: {
          ...(website.theme?.colors ?? {}),
          ...(dto.theme.colors ?? {}),
        },
        fonts: {
          ...(website.theme?.fonts ?? { heading: 'Inter', body: 'Inter' }),
          ...(dto.theme.fonts ?? {}),
        },
      };
      website.markModified('theme');
    }

    await website.save();
    return this.toResponse(website);
  }

  /**
   * Deletes a website owned by the authenticated user.
   */
  async deleteForOwner(ownerId: string, websiteId: string): Promise<void> {
    const website = await this.findOwnedOrThrow(ownerId, websiteId);
    await this.websiteModel
      .deleteOne({ _id: website._id, ownerId: website.ownerId })
      .exec();
  }

  /**
   * Duplicates a website for the authenticated owner with a new unique slug.
   */
  async duplicateForOwner(
    ownerId: string,
    websiteId: string,
  ): Promise<WebsiteResponse> {
    const source = await this.findOwnedOrThrow(ownerId, websiteId);
    const uniqueSlug = await this.resolveUniqueSlug(`${source.slug}-copy`);

    const duplicated = await this.websiteModel.create({
      ownerId: source.ownerId,
      name: `${source.name} (Copy)`,
      slug: uniqueSlug,
      category: source.category,
      description: source.description,
      location: source.location,
      theme: source.theme,
      globalHeader: source.globalHeader,
      globalFooter: source.globalFooter,
      status: 'draft',
    });

    return this.toResponse(duplicated);
  }

  async findOwnedOrThrow(
    ownerId: string,
    websiteId: string,
  ): Promise<WebsiteDocument> {
    if (!Types.ObjectId.isValid(websiteId) || !Types.ObjectId.isValid(ownerId)) {
      throw new NotFoundException('Website not found');
    }

    const website = await this.websiteModel
      .findOne({
        _id: new Types.ObjectId(websiteId),
        ownerId: new Types.ObjectId(ownerId),
      })
      .exec();

    if (!website) {
      throw new NotFoundException('Website not found');
    }

    return website;
  }

  private async resolveUniqueSlug(
    candidate: string,
    explicitSlug?: string,
  ): Promise<string> {
    const existing = await this.websiteModel.findOne({ slug: candidate }).exec();
    if (!existing) {
      return candidate;
    }
    if (explicitSlug) {
      throw new ConflictException('That website slug is already in use');
    }

    for (let attempt = 2; attempt <= 25; attempt += 1) {
      const next = `${candidate}-${attempt}`;
      const match = await this.websiteModel.findOne({ slug: next }).exec();
      if (!match) {
        return next;
      }
    }

    return `${candidate}-${Date.now()}`;
  }

  toResponse(doc: WebsiteDocument): WebsiteResponse {
    return {
      id: doc._id.toString(),
      ownerId: doc.ownerId.toString(),
      name: doc.name,
      slug: doc.slug,
      category: doc.category,
      description: doc.description,
      location: doc.location,
      theme: doc.theme,
      status: doc.status,
      publishedVersionId: doc.publishedVersionId?.toString(),
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}

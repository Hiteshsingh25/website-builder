import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  cloneDocumentWithFreshIds,
  createEmptyDocument,
  validateEditorDocument,
  type EditorDocument,
} from '@website-builder/editor-schema';
import { Model, Types } from 'mongoose';
import { slugify } from '../common/utils/slug.util';
import { WebsitesService } from '../websites/websites.service';
import { CreatePageDto, ReorderPagesDto, UpdatePageDto } from './dto/page.dto';
import { Page, PageDocument, PageSeo } from './schemas/page.schema';

export interface PageResponse {
  id: string;
  websiteId: string;
  ownerId: string;
  name: string;
  slug: string;
  isHomePage: boolean;
  order: number;
  seo: PageSeo;
  document: EditorDocument;
  revision: number;
  status: 'draft' | 'published';
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class PagesService {
  constructor(
    @InjectModel(Page.name) private readonly pageModel: Model<PageDocument>,
    private readonly websitesService: WebsitesService,
  ) {}

  async listForWebsite(
    ownerId: string,
    websiteId: string,
  ): Promise<PageResponse[]> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const pages = await this.pageModel
      .find({ websiteId: website._id, ownerId: website.ownerId })
      .sort({ order: 1, createdAt: 1 })
      .exec();

    // Ensure any Phase-1 website without pages gets an initial Home page automatically.
    if (pages.length === 0) {
      const homePage = await this.pageModel.create({
        websiteId: website._id,
        ownerId: website.ownerId,
        name: 'Home',
        slug: 'home',
        isHomePage: true,
        order: 0,
        seo: { title: website.name, description: website.description },
        document: createEmptyDocument(website.name),
        revision: 1,
        status: 'draft',
      });
      return [this.toResponse(homePage)];
    }

    return pages.map((page) => this.toResponse(page));
  }

  async createForWebsite(
    ownerId: string,
    websiteId: string,
    dto: CreatePageDto,
  ): Promise<PageResponse> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const baseSlug = slugify(dto.slug ?? dto.name, 'page');
    const existing = await this.pageModel
      .findOne({ websiteId: website._id, slug: baseSlug })
      .exec();

    if (existing) {
      throw new ConflictException(`A page with slug "${baseSlug}" already exists`);
    }

    const currentCount = await this.pageModel
      .countDocuments({ websiteId: website._id })
      .exec();

    if (dto.isHomePage) {
      await this.pageModel
        .updateMany({ websiteId: website._id }, { $set: { isHomePage: false } })
        .exec();
    }

    const created = await this.pageModel.create({
      websiteId: website._id,
      ownerId: website.ownerId,
      name: dto.name.trim(),
      slug: baseSlug,
      isHomePage: Boolean(dto.isHomePage) || currentCount === 0,
      order: currentCount,
      seo: { title: `${dto.name.trim()} — ${website.name}` },
      document: createEmptyDocument(dto.name.trim()),
      revision: 1,
      status: 'draft',
    });

    return this.toResponse(created);
  }

  async getForWebsite(
    ownerId: string,
    websiteId: string,
    pageId: string,
  ): Promise<PageResponse> {
    const page = await this.findOwnedPageOrThrow(ownerId, websiteId, pageId);
    return this.toResponse(page);
  }

  async updateForWebsite(
    ownerId: string,
    websiteId: string,
    pageId: string,
    dto: UpdatePageDto,
  ): Promise<PageResponse> {
    const page = await this.findOwnedPageOrThrow(ownerId, websiteId, pageId);

    if (
      dto.expectedRevision !== undefined &&
      dto.expectedRevision !== page.revision
    ) {
      throw new ConflictException({
        message: 'Page has a newer revision on the server',
        latestRevision: page.revision,
        latestUpdatedAt: page.updatedAt,
      });
    }

    if (dto.document !== undefined) {
      const validation = validateEditorDocument(dto.document);
      if (!validation.success) {
        throw new BadRequestException(
          validation.errors ?? ['Invalid editor document'],
        );
      }
      page.document = validation.data!;
    }

    if (dto.slug !== undefined && dto.slug !== page.slug) {
      const normalized = slugify(dto.slug, 'page');
      const conflict = await this.pageModel
        .findOne({
          websiteId: page.websiteId,
          slug: normalized,
          _id: { $ne: page._id },
        })
        .exec();
      if (conflict) {
        throw new ConflictException(`Page slug "${normalized}" is already in use`);
      }
      page.slug = normalized;
    }

    if (dto.name !== undefined) {
      page.name = dto.name.trim();
    }

    if (dto.seo !== undefined) {
      page.seo = { ...page.seo, ...dto.seo };
    }

    if (dto.isHomePage === true && !page.isHomePage) {
      await this.pageModel
        .updateMany(
          { websiteId: page.websiteId, _id: { $ne: page._id } },
          { $set: { isHomePage: false } },
        )
        .exec();
      page.isHomePage = true;
    }

    page.revision += 1;
    await page.save();
    return this.toResponse(page);
  }

  async deleteForWebsite(
    ownerId: string,
    websiteId: string,
    pageId: string,
  ): Promise<void> {
    const page = await this.findOwnedPageOrThrow(ownerId, websiteId, pageId);
    const total = await this.pageModel
      .countDocuments({ websiteId: page.websiteId })
      .exec();
    if (total <= 1) {
      throw new BadRequestException('Cannot delete the only page of a website');
    }

    await this.pageModel
      .deleteOne({ _id: page._id, ownerId: page.ownerId })
      .exec();

    if (page.isHomePage) {
      const firstRemaining = await this.pageModel
        .findOne({ websiteId: page.websiteId })
        .sort({ order: 1 })
        .exec();
      if (firstRemaining) {
        firstRemaining.isHomePage = true;
        await firstRemaining.save();
      }
    }
  }

  async reorderForWebsite(
    ownerId: string,
    websiteId: string,
    dto: ReorderPagesDto,
  ): Promise<PageResponse[]> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );

    const updates = dto.pageIds
      .filter((id) => Types.ObjectId.isValid(id))
      .map((id, index) =>
        this.pageModel
          .updateOne(
            {
              _id: new Types.ObjectId(id),
              websiteId: website._id,
              ownerId: website.ownerId,
            },
            { $set: { order: index } },
          )
          .exec(),
      );

    await Promise.all(updates);
    return this.listForWebsite(ownerId, websiteId);
  }

  async duplicateForWebsite(
    ownerId: string,
    websiteId: string,
    pageId: string,
  ): Promise<PageResponse> {
    const source = await this.findOwnedPageOrThrow(ownerId, websiteId, pageId);
    const baseSlug = `${source.slug}-copy`;
    let candidateSlug = baseSlug;
    let suffix = 2;
    while (
      await this.pageModel
        .findOne({ websiteId: source.websiteId, slug: candidateSlug })
        .exec()
    ) {
      candidateSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const total = await this.pageModel
      .countDocuments({ websiteId: source.websiteId })
      .exec();

    const duplicated = await this.pageModel.create({
      websiteId: source.websiteId,
      ownerId: source.ownerId,
      name: `${source.name} (Copy)`,
      slug: candidateSlug,
      isHomePage: false,
      order: total,
      seo: structuredClone(source.seo),
      document: cloneDocumentWithFreshIds(source.document),
      revision: 1,
      status: 'draft',
    });

    return this.toResponse(duplicated);
  }

  async createSeededPages(
    websiteId: Types.ObjectId,
    ownerId: Types.ObjectId,
    pages: Array<{
      name: string;
      slug: string;
      isHomePage: boolean;
      document: EditorDocument;
      seo?: PageSeo;
    }>,
  ): Promise<PageResponse[]> {
    const createdDocs = await this.pageModel.insertMany(
      pages.map((page, index) => ({
        websiteId,
        ownerId,
        name: page.name,
        slug: page.slug,
        isHomePage: page.isHomePage,
        order: index,
        seo: page.seo ?? { title: page.name },
        document: cloneDocumentWithFreshIds(page.document),
        revision: 1,
        status: 'draft',
      })),
    );

    return createdDocs.map((doc) =>
      this.toResponse(doc as unknown as PageDocument),
    );
  }

  async findAllRawForWebsite(
    ownerId: string,
    websiteId: string,
  ): Promise<PageDocument[]> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    return this.pageModel
      .find({ websiteId: website._id, ownerId: website.ownerId })
      .sort({ order: 1, createdAt: 1 })
      .exec();
  }

  private async findOwnedPageOrThrow(
    ownerId: string,
    websiteId: string,
    pageIdOrSlug: string,
  ): Promise<PageDocument> {
    await this.websitesService.findOwnedOrThrow(ownerId, websiteId);
    const filter = Types.ObjectId.isValid(pageIdOrSlug)
      ? {
          _id: new Types.ObjectId(pageIdOrSlug),
          websiteId: new Types.ObjectId(websiteId),
          ownerId: new Types.ObjectId(ownerId),
        }
      : {
          slug: pageIdOrSlug.toLowerCase(),
          websiteId: new Types.ObjectId(websiteId),
          ownerId: new Types.ObjectId(ownerId),
        };
    const page = await this.pageModel.findOne(filter).exec();

    if (!page) {
      throw new NotFoundException('Page not found');
    }
    return page;
  }

  toResponse(doc: PageDocument): PageResponse {
    return {
      id: doc._id.toString(),
      websiteId: doc.websiteId.toString(),
      ownerId: doc.ownerId.toString(),
      name: doc.name,
      slug: doc.slug,
      isHomePage: doc.isHomePage,
      order: doc.order,
      seo: doc.seo ?? {},
      document: doc.document,
      revision: doc.revision,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    };
  }
}

import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { cloneDocumentWithFreshIds } from '@website-builder/editor-schema';
import {
  SEED_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '@website-builder/template-data';
import { Model, Types } from 'mongoose';
import { slugify } from '../common/utils/slug.util';
import { PagesService, type PageResponse } from '../pages/pages.service';
import { Website, WebsiteDocument } from '../websites/schemas/website.schema';
import {
  WebsitesService,
  type WebsiteResponse,
} from '../websites/websites.service';
import { ListTemplatesQueryDto, UseTemplateDto } from './dto/template.dto';
import {
  Template,
  TemplateDocument,
  TemplatePageRecord,
} from './schemas/template.schema';

export interface TemplateSummary {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  previewImages: string[];
  tags: string[];
  isFeatured: boolean;
  version: number;
  pageNames: string[];
  websiteDefaults: Template['websiteDefaults'];
}

export interface TemplateDetail extends TemplateSummary {
  pages: TemplatePageRecord[];
}

@Injectable()
export class TemplatesService implements OnModuleInit {
  constructor(
    @InjectModel(Template.name)
    private readonly templateModel: Model<TemplateDocument>,
    @InjectModel(Website.name)
    private readonly websiteModel: Model<WebsiteDocument>,
    private readonly websitesService: WebsitesService,
    private readonly pagesService: PagesService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDefaults();
  }

  /**
   * Idempotently seeds the catalog with at least two templates per initial category.
   */
  async seedDefaults(): Promise<void> {
    await Promise.all(
      SEED_TEMPLATES.map((tpl) =>
        this.templateModel
          .updateOne(
            { slug: tpl.slug },
            {
              $set: {
                name: tpl.name,
                slug: tpl.slug,
                category: tpl.category,
                description: tpl.description,
                previewImages: [tpl.previewImageUrl],
                tags: tpl.tags,
                isFeatured: tpl.isFeatured,
                isPublished: tpl.isPublished,
                version: tpl.version,
                websiteDefaults: tpl.websiteDefaults,
                pages: tpl.pages,
              },
            },
            { upsert: true },
          )
          .exec(),
      ),
    );
  }

  async listCategories(): Promise<Array<{ name: string; count: number }>> {
    const counts = await this.templateModel
      .aggregate<{ _id: string; count: number }>([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ])
      .exec();

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    return TEMPLATE_CATEGORIES.map((category) => ({
      name: category,
      count: countMap.get(category) ?? 0,
    }));
  }

  async listTemplates(query: ListTemplatesQueryDto): Promise<{
    items: TemplateSummary[];
    total: number;
    page: number;
    limit: number;
  }> {
    const page = Math.max(1, Number.parseInt(query.page ?? '1', 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(query.limit ?? '30', 10) || 30),
    );
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { isPublished: true };
    if (query.category && query.category !== 'All') {
      filter.category = query.category;
    }
    if (query.q?.trim()) {
      const escaped = query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    const [docs, total] = await Promise.all([
      this.templateModel
        .find(filter)
        .sort({ isFeatured: -1, createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.templateModel.countDocuments(filter).exec(),
    ]);

    return {
      items: docs.map((doc) => this.toSummary(doc)),
      total,
      page,
      limit,
    };
  }

  async getTemplate(templateIdOrSlug: string): Promise<TemplateDetail> {
    const doc = await this.findTemplateOrThrow(templateIdOrSlug);
    return {
      ...this.toSummary(doc),
      pages: doc.pages,
    };
  }

  /**
   * Clones a template into a new user-owned Website and independent Page documents
   * with freshly generated node IDs so the source template is never mutated.
   */
  async useTemplate(
    ownerId: string,
    templateIdOrSlug: string,
    dto: UseTemplateDto,
  ): Promise<{ website: WebsiteResponse; pages: PageResponse[] }> {
    const template = await this.findTemplateOrThrow(templateIdOrSlug);
    const baseSlug = slugify(dto.name, 'site');
    const uniqueSlug = await this.resolveUniqueWebsiteSlug(baseSlug);

    const websiteDoc = await this.websiteModel.create({
      ownerId: new Types.ObjectId(ownerId),
      name: dto.name.trim(),
      slug: uniqueSlug,
      category: (dto.category ?? template.category).trim(),
      description: dto.description?.trim() ?? template.description,
      location: dto.location?.trim(),
      theme: structuredClone(template.websiteDefaults.theme),
      status: 'draft',
    });

    const pages = await this.pagesService.createSeededPages(
      websiteDoc._id,
      websiteDoc.ownerId,
      template.pages.map((tplPage) => ({
        name: tplPage.name,
        slug: tplPage.slug,
        isHomePage: tplPage.isHomePage,
        document: cloneDocumentWithFreshIds(tplPage.document),
        seo: {
          title: `${dto.name.trim()} — ${tplPage.name}`,
          description: dto.description?.trim() ?? template.description,
        },
      })),
    );

    return {
      website: this.websitesService.toResponse(websiteDoc),
      pages,
    };
  }

  private async findTemplateOrThrow(
    templateIdOrSlug: string,
  ): Promise<TemplateDocument> {
    const query = Types.ObjectId.isValid(templateIdOrSlug)
      ? {
          $or: [
            { _id: new Types.ObjectId(templateIdOrSlug) },
            { slug: templateIdOrSlug.toLowerCase() },
          ],
          isPublished: true,
        }
      : { slug: templateIdOrSlug.toLowerCase(), isPublished: true };

    const doc = await this.templateModel.findOne(query).exec();
    if (!doc) {
      throw new NotFoundException('Template not found');
    }
    return doc;
  }

  private async resolveUniqueWebsiteSlug(candidate: string): Promise<string> {
    const existing = await this.websiteModel.findOne({ slug: candidate }).exec();
    if (!existing) {
      return candidate;
    }
    for (let i = 2; i <= 50; i += 1) {
      const next = `${candidate}-${i}`;
      const found = await this.websiteModel.findOne({ slug: next }).exec();
      if (!found) {
        return next;
      }
    }
    return `${candidate}-${Date.now()}`;
  }

  private toSummary(doc: TemplateDocument): TemplateSummary {
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      category: doc.category,
      description: doc.description,
      previewImages: doc.previewImages ?? [],
      tags: doc.tags ?? [],
      isFeatured: doc.isFeatured,
      version: doc.version,
      pageNames: (doc.pages ?? []).map((p) => p.name),
      websiteDefaults: doc.websiteDefaults,
    };
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { validateEditorDocument } from '@website-builder/editor-schema';
import { Model, Types } from 'mongoose';
import { PagesService } from '../pages/pages.service';
import { Website, WebsiteDocument } from '../websites/schemas/website.schema';
import { WebsitesService } from '../websites/websites.service';
import {
  PublishVersion,
  PublishVersionDocument,
  PublishedPageSnapshot,
  PublishedWebsiteSnapshot,
} from './schemas/publish-version.schema';

export interface PublishVersionSummary {
  id: string;
  websiteId: string;
  versionNumber: number;
  publishedAt: Date;
  pageCount: number;
  isActive: boolean;
}

@Injectable()
export class PublishingService {
  constructor(
    @InjectModel(PublishVersion.name)
    private readonly publishVersionModel: Model<PublishVersionDocument>,
    @InjectModel(Website.name)
    private readonly websiteModel: Model<WebsiteDocument>,
    private readonly websitesService: WebsitesService,
    private readonly pagesService: PagesService,
  ) {}

  /**
   * Validates all website pages and creates an immutable PublishVersion snapshot.
   */
  async publishWebsite(
    ownerId: string,
    websiteId: string,
  ): Promise<{
    versionId: string;
    versionNumber: number;
    publishedAt: Date;
    publicPath: string;
  }> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const pages = await this.pagesService.findAllRawForWebsite(
      ownerId,
      websiteId,
    );

    if (pages.length === 0) {
      throw new BadRequestException('Website must have at least one page to publish');
    }

    const validationErrors: string[] = [];
    for (const page of pages) {
      const check = validateEditorDocument(page.document);
      if (!check.success) {
        for (const err of check.errors ?? ['Invalid page document']) {
          validationErrors.push(`Page "${page.name}": ${err}`);
        }
      }
    }

    if (validationErrors.length > 0) {
      throw new BadRequestException(validationErrors);
    }

    const latest = await this.publishVersionModel
      .findOne({ websiteId: website._id })
      .sort({ versionNumber: -1 })
      .exec();
    const nextVersionNumber = (latest?.versionNumber ?? 0) + 1;

    const websiteSnapshot: PublishedWebsiteSnapshot = {
      id: website._id.toString(),
      name: website.name,
      slug: website.slug,
      category: website.category,
      description: website.description,
      theme: structuredClone(website.theme) as PublishedWebsiteSnapshot['theme'],
    };

    const pageSnapshots: PublishedPageSnapshot[] = pages.map((page) => ({
      pageId: page._id.toString(),
      slug: page.slug,
      name: page.name,
      isHomePage: page.isHomePage,
      order: page.order,
      document: structuredClone(page.document),
      seo: structuredClone(page.seo ?? {}),
    }));

    const version = await this.publishVersionModel.create({
      websiteId: website._id,
      ownerId: website.ownerId,
      versionNumber: nextVersionNumber,
      pages: pageSnapshots,
      websiteSnapshot,
      publishedAt: new Date(),
      publishedBy: new Types.ObjectId(ownerId),
    });

    website.publishedVersionId = version._id;
    website.status = 'published';
    await website.save();

    return {
      versionId: version._id.toString(),
      versionNumber: version.versionNumber,
      publishedAt: version.publishedAt,
      publicPath: `/site/${website.slug}`,
    };
  }

  async listVersions(
    ownerId: string,
    websiteId: string,
  ): Promise<PublishVersionSummary[]> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const activeId = website.publishedVersionId?.toString();
    const versions = await this.publishVersionModel
      .find({ websiteId: website._id, ownerId: website.ownerId })
      .sort({ versionNumber: -1 })
      .limit(25)
      .exec();

    return versions.map((v) => ({
      id: v._id.toString(),
      websiteId: v.websiteId.toString(),
      versionNumber: v.versionNumber,
      publishedAt: v.publishedAt,
      pageCount: v.pages.length,
      isActive: v._id.toString() === activeId,
    }));
  }

  async getVersion(
    ownerId: string,
    websiteId: string,
    versionId: string,
  ): Promise<PublishVersionDocument> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    if (!Types.ObjectId.isValid(versionId)) {
      throw new NotFoundException('Publish version not found');
    }
    const version = await this.publishVersionModel
      .findOne({
        _id: new Types.ObjectId(versionId),
        websiteId: website._id,
        ownerId: website.ownerId,
      })
      .exec();
    if (!version) {
      throw new NotFoundException('Publish version not found');
    }
    return version;
  }

  async rollbackToVersion(
    ownerId: string,
    websiteId: string,
    versionId: string,
  ): Promise<{
    activeVersionId: string;
    versionNumber: number;
    publicPath: string;
  }> {
    const website = await this.websitesService.findOwnedOrThrow(
      ownerId,
      websiteId,
    );
    const version = await this.getVersion(ownerId, websiteId, versionId);

    website.publishedVersionId = version._id;
    website.status = 'published';
    await website.save();

    return {
      activeVersionId: version._id.toString(),
      versionNumber: version.versionNumber,
      publicPath: `/site/${website.slug}`,
    };
  }

  /**
   * Public lookup: strictly returns the active immutable PublishVersion snapshot.
   * Never returns unpublished drafts.
   */
  async getPublicSiteBySlug(siteSlug: string): Promise<{
    website: PublishedWebsiteSnapshot;
    versionNumber: number;
    publishedAt: Date;
    pages: PublishedPageSnapshot[];
  }> {
    const website = await this.websiteModel
      .findOne({
        slug: siteSlug.toLowerCase().trim(),
        status: 'published',
        publishedVersionId: { $exists: true, $ne: null },
      })
      .exec();

    if (!website || !website.publishedVersionId) {
      throw new NotFoundException('Published website not found');
    }

    const version = await this.publishVersionModel
      .findById(website.publishedVersionId)
      .exec();

    if (!version) {
      throw new NotFoundException('Published version not found');
    }

    return {
      website: version.websiteSnapshot,
      versionNumber: version.versionNumber,
      publishedAt: version.publishedAt,
      pages: version.pages,
    };
  }
}

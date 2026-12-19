import { NotFoundException } from '@nestjs/common';
import { createEmptyDocument } from '@website-builder/editor-schema';
import { Types } from 'mongoose';
import type { PagesService } from '../pages/pages.service';
import type { WebsitesService } from '../websites/websites.service';
import { PublishingService } from './publishing.service';

describe('PublishingService', () => {
  const ownerId = new Types.ObjectId().toString();
  const websiteId = new Types.ObjectId().toString();

  it('never returns unpublished draft sites on public slug lookup', async () => {
    const mockVersionModel = { findById: jest.fn() };
    const mockWebsiteModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      }),
    };
    const service = new PublishingService(
      mockVersionModel as never,
      mockWebsiteModel as never,
      {} as WebsitesService,
      {} as PagesService,
    );

    await expect(service.getPublicSiteBySlug('draft-site')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('creates an immutable incremented PublishVersion and marks website published', async () => {
    const versionId = new Types.ObjectId();
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const websiteDoc = {
      _id: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
      name: 'Studio',
      slug: 'studio',
      category: 'Agency & Consulting',
      theme: {
        colors: { primary: '#18181b' },
        fonts: { heading: 'Inter', body: 'Inter' },
      },
      status: 'draft',
      publishedVersionId: undefined as Types.ObjectId | undefined,
      save: saveMock,
    };

    const mockWebsitesService = {
      findOwnedOrThrow: jest.fn().mockResolvedValue(websiteDoc),
    } as unknown as WebsitesService;

    const mockPagesService = {
      findAllRawForWebsite: jest.fn().mockResolvedValue([
        {
          _id: new Types.ObjectId(),
          slug: 'home',
          name: 'Home',
          isHomePage: true,
          order: 0,
          document: createEmptyDocument('Home'),
          seo: { title: 'Home' },
        },
      ]),
    } as unknown as PagesService;

    const mockVersionModel = {
      findOne: jest.fn().mockReturnValue({
        sort: jest.fn().mockReturnValue({
          exec: jest.fn().mockResolvedValue({ versionNumber: 2 }),
        }),
      }),
      create: jest.fn().mockImplementation((payload) => ({
        ...payload,
        _id: versionId,
      })),
    };

    const service = new PublishingService(
      mockVersionModel as never,
      {} as never,
      mockWebsitesService,
      mockPagesService,
    );

    const res = await service.publishWebsite(ownerId, websiteId);
    expect(res.versionNumber).toBe(3);
    expect(res.publicPath).toBe('/site/studio');
    expect(websiteDoc.status).toBe('published');
    expect(websiteDoc.publishedVersionId).toEqual(versionId);
    expect(saveMock).toHaveBeenCalledTimes(1);
  });
});

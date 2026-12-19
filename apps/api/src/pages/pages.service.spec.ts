import { BadRequestException, ConflictException } from '@nestjs/common';
import { createEmptyDocument } from '@website-builder/editor-schema';
import { Types } from 'mongoose';
import type { WebsitesService } from '../websites/websites.service';
import { PagesService } from './pages.service';

describe('PagesService', () => {
  const ownerId = new Types.ObjectId().toString();
  const websiteId = new Types.ObjectId().toString();
  const pageId = new Types.ObjectId().toString();

  const mockWebsitesService = {
    findOwnedOrThrow: jest.fn().mockResolvedValue({
      _id: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
      name: 'Demo Site',
    }),
  } as unknown as WebsitesService;

  it('throws ConflictException when expectedRevision does not match server revision', async () => {
    const pageDoc = {
      _id: new Types.ObjectId(pageId),
      websiteId: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
      name: 'Home',
      slug: 'home',
      revision: 4,
      updatedAt: new Date(),
      document: createEmptyDocument('Home'),
    };

    const mockPageModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(pageDoc),
      }),
    };

    const service = new PagesService(mockPageModel as never, mockWebsitesService);

    await expect(
      service.updateForWebsite(ownerId, websiteId, pageId, {
        expectedRevision: 2,
        document: createEmptyDocument('Updated'),
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects unknown component types when updating page document', async () => {
    const pageDoc = {
      _id: new Types.ObjectId(pageId),
      websiteId: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
      name: 'Home',
      slug: 'home',
      revision: 1,
      document: createEmptyDocument('Home'),
    };

    const mockPageModel = {
      findOne: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(pageDoc),
      }),
    };

    const service = new PagesService(mockPageModel as never, mockWebsitesService);
    const badDoc = createEmptyDocument('Home');
    badDoc.root.children.push({
      id: 'bad_1',
      type: 'ArbitraryScriptWidget',
      props: {},
    });

    await expect(
      service.updateForWebsite(ownerId, websiteId, pageId, {
        expectedRevision: 1,
        document: badDoc,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});

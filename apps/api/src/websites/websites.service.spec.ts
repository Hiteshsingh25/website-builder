import { ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { WebsitesService } from './websites.service';

describe('WebsitesService', () => {
  const ownerId = new Types.ObjectId().toString();
  const otherOwnerId = new Types.ObjectId().toString();
  const websiteId = new Types.ObjectId().toString();

  function createMockModel() {
    return {
      find: jest.fn(),
      countDocuments: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      deleteOne: jest.fn(),
    };
  }

  it('rejects getForOwner when website belongs to another owner or does not exist', async () => {
    const model = createMockModel();
    model.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    const service = new WebsitesService(model as never);

    await expect(
      service.getForOwner(otherOwnerId, websiteId),
    ).rejects.toThrow(NotFoundException);

    expect(model.findOne).toHaveBeenCalledWith({
      _id: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(otherOwnerId),
    });
  });

  it('rejects invalid ObjectId without querying MongoDB', async () => {
    const model = createMockModel();
    const service = new WebsitesService(model as never);

    await expect(
      service.getForOwner(ownerId, 'not-an-object-id'),
    ).rejects.toThrow(NotFoundException);
    expect(model.findOne).not.toHaveBeenCalled();
  });

  it('throws ConflictException when explicit slug is already taken', async () => {
    const model = createMockModel();
    model.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
    });

    const service = new WebsitesService(model as never);

    await expect(
      service.createForOwner(ownerId, {
        name: 'My Cafe',
        slug: 'my-cafe',
        category: 'Restaurant & Cafe',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('creates a website scoped to the authenticated ownerId', async () => {
    const model = createMockModel();
    model.findOne.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    const createdDoc = {
      _id: new Types.ObjectId(websiteId),
      ownerId: new Types.ObjectId(ownerId),
      name: 'Studio North',
      slug: 'studio-north',
      category: 'Agency & Consulting',
      theme: {
        colors: { primary: '#18181b' },
        fonts: { heading: 'Inter', body: 'Inter' },
      },
      status: 'draft',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    model.create.mockResolvedValue(createdDoc);

    const service = new WebsitesService(model as never);
    const result = await service.createForOwner(ownerId, {
      name: 'Studio North',
      category: 'Agency & Consulting',
    });

    expect(result.ownerId).toBe(ownerId);
    expect(result.slug).toBe('studio-north');
    expect(result.status).toBe('draft');
  });
});

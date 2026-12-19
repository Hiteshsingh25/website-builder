import type { Connection } from 'mongoose';
import { HealthService } from './health.service';

describe('HealthService', () => {
  it('returns ok when MongoDB connection is ready and ping succeeds', async () => {
    const mockPing = jest.fn().mockResolvedValue({ ok: 1 });
    const mockConnection = {
      readyState: 1,
      name: 'website_builder',
      db: {
        admin: () => ({ ping: mockPing }),
      },
    } as unknown as Connection;

    const service = new HealthService(mockConnection);
    const result = await service.getHealth();

    expect(result.status).toBe('ok');
    expect(result.api).toBe('up');
    expect(result.database).toEqual({
      status: 'up',
      name: 'website_builder',
      readyState: 1,
    });
    expect(mockPing).toHaveBeenCalledTimes(1);
  });

  it('returns degraded when MongoDB connection is disconnected', async () => {
    const mockConnection = {
      readyState: 0,
      name: 'website_builder',
    } as unknown as Connection;

    const service = new HealthService(mockConnection);
    const result = await service.getHealth();

    expect(result.status).toBe('degraded');
    expect(result.database.status).toBe('down');
  });
});

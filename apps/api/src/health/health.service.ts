import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  api: 'up';
  database: {
    status: 'up' | 'down';
    name: string;
    readyState: number;
  };
  timestamp: string;
}

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  /**
   * Checks API liveness and pings the local MongoDB connection.
   */
  async getHealth(): Promise<HealthCheckResponse> {
    const readyState = this.connection.readyState;
    const dbName = this.connection.name || 'website_builder';
    let dbUp = false;

    if (readyState === 1 && this.connection.db) {
      try {
        await this.connection.db.admin().ping();
        dbUp = true;
      } catch {
        dbUp = false;
      }
    }

    return {
      status: dbUp ? 'ok' : 'degraded',
      api: 'up',
      database: {
        status: dbUp ? 'up' : 'down',
        name: dbName,
        readyState,
      },
      timestamp: new Date().toISOString(),
    };
  }
}

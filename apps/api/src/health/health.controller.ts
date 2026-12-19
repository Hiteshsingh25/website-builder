import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { HealthCheckResponse, HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check API and MongoDB connection health' })
  @ApiResponse({ status: 200, description: 'API and MongoDB are healthy' })
  @ApiResponse({ status: 503, description: 'MongoDB connection is degraded' })
  async check(@Res() res: Response): Promise<void> {
    const health: HealthCheckResponse = await this.healthService.getHealth();
    const statusCode =
      health.status === 'ok' ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
    res.status(statusCode).json(health);
  }
}

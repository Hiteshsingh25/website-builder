import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import type { EnvConfig } from '../config/env.validation';
import { WebsitesModule } from '../websites/websites.module';
import { AssetsController } from './assets.controller';
import { AssetsService } from './assets.service';
import { Asset, AssetSchema } from './schemas/asset.schema';
import { LocalStorageAdapter } from './storage/local-storage.adapter';
import { STORAGE_ADAPTER } from './storage/storage.adapter';
import { VercelBlobStorageAdapter } from './storage/vercel-blob-storage.adapter';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Asset.name, schema: AssetSchema }]),
    WebsitesModule,
  ],
  controllers: [AssetsController],
  providers: [
    AssetsService,
    {
      provide: STORAGE_ADAPTER,
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvConfig, true>) => {
        const driver = configService.get('STORAGE_DRIVER', { infer: true });
        const blobToken = configService.get('BLOB_READ_WRITE_TOKEN', {
          infer: true,
        });
        if (driver === 'vercel-blob' || Boolean(blobToken)) {
          return new VercelBlobStorageAdapter(configService);
        }
        return new LocalStorageAdapter(configService);
      },
    },
  ],
  exports: [AssetsService],
})
export class AssetsModule {}

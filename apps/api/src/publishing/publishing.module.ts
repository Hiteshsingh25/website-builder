import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PagesModule } from '../pages/pages.module';
import { Website, WebsiteSchema } from '../websites/schemas/website.schema';
import { WebsitesModule } from '../websites/websites.module';
import { PublishingController } from './publishing.controller';
import { PublishingService } from './publishing.service';
import {
  PublishVersion,
  PublishVersionSchema,
} from './schemas/publish-version.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PublishVersion.name, schema: PublishVersionSchema },
      { name: Website.name, schema: WebsiteSchema },
    ]),
    WebsitesModule,
    PagesModule,
  ],
  controllers: [PublishingController],
  providers: [PublishingService],
  exports: [PublishingService],
})
export class PublishingModule {}

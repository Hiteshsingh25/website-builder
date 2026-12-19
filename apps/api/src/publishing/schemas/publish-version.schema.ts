import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { EditorDocument, WebsiteThemeConfig } from '@website-builder/editor-schema';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import type { PageSeo } from '../../pages/schemas/page.schema';

export interface PublishedPageSnapshot {
  pageId: string;
  slug: string;
  name: string;
  isHomePage: boolean;
  order: number;
  document: EditorDocument;
  seo: PageSeo;
}

export interface PublishedWebsiteSnapshot {
  id: string;
  name: string;
  slug: string;
  category: string;
  description?: string;
  theme: WebsiteThemeConfig;
}

export type PublishVersionDocument = HydratedDocument<PublishVersion>;

@Schema({ collection: 'publishVersions', timestamps: false })
export class PublishVersion {
  @Prop({ type: Types.ObjectId, ref: 'Website', required: true, index: true })
  websiteId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId!: Types.ObjectId;

  @Prop({ type: Number, required: true })
  versionNumber!: number;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  pages!: PublishedPageSnapshot[];

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  websiteSnapshot!: PublishedWebsiteSnapshot;

  @Prop({ type: Date, required: true, default: () => new Date() })
  publishedAt!: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  publishedBy!: Types.ObjectId;
}

export const PublishVersionSchema = SchemaFactory.createForClass(PublishVersion);
PublishVersionSchema.index({ websiteId: 1, versionNumber: -1 });
PublishVersionSchema.index({ ownerId: 1, websiteId: 1 });

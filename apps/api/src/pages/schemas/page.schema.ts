import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { EditorDocument } from '@website-builder/editor-schema';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export interface PageSeo {
  title?: string;
  description?: string;
  imageAssetId?: string;
  noIndex?: boolean;
}

export type PageDocument = HydratedDocument<Page>;

@Schema({ collection: 'pages', timestamps: true })
export class Page {
  @Prop({ type: Types.ObjectId, ref: 'Website', required: true, index: true })
  websiteId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 100 })
  name!: string;

  @Prop({ required: true, lowercase: true, trim: true, maxlength: 80 })
  slug!: string;

  @Prop({ type: Boolean, default: false })
  isHomePage!: boolean;

  @Prop({ type: Number, default: 0 })
  order!: number;

  @Prop({ type: MongooseSchema.Types.Mixed, default: () => ({}) })
  seo!: PageSeo;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  document!: EditorDocument;

  @Prop({ type: Number, default: 1 })
  revision!: number;

  @Prop({ type: String, enum: ['draft', 'published'], default: 'draft' })
  status!: 'draft' | 'published';

  createdAt!: Date;
  updatedAt!: Date;
}

export const PageSchema = SchemaFactory.createForClass(Page);
PageSchema.index({ websiteId: 1, slug: 1 }, { unique: true });
PageSchema.index({ ownerId: 1, websiteId: 1, order: 1 });

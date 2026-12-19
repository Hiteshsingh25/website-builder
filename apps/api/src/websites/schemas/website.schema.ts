import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type WebsiteStatus = 'draft' | 'published' | 'archived';

export interface WebsiteTheme {
  colors: Record<string, string>;
  fonts: {
    heading: string;
    body: string;
  };
  buttons?: Record<string, unknown>;
  contentWidth?: number;
}

export type WebsiteDocument = HydratedDocument<Website>;

@Schema({ collection: 'websites', timestamps: true })
export class Website {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId!: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 120 })
  name!: string;

  @Prop({ required: true, lowercase: true, trim: true, maxlength: 80 })
  slug!: string;

  @Prop({ required: true, trim: true, maxlength: 80 })
  category!: string;

  @Prop({ type: String, trim: true, maxlength: 500 })
  description?: string;

  @Prop({ type: String, trim: true, maxlength: 120 })
  location?: string;

  @Prop({ type: Types.ObjectId, ref: 'Asset' })
  logoAssetId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Asset' })
  faviconAssetId?: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: () => ({
      colors: {
        primary: '#18181b',
        secondary: '#f4f4f5',
        accent: '#2563eb',
        background: '#ffffff',
        text: '#09090b',
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter',
      },
      contentWidth: 1200,
    }),
  })
  theme!: WebsiteTheme;

  @Prop({ type: MongooseSchema.Types.Mixed })
  globalHeader?: Record<string, unknown>;

  @Prop({ type: MongooseSchema.Types.Mixed })
  globalFooter?: Record<string, unknown>;

  @Prop({
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  })
  status!: WebsiteStatus;

  @Prop({ type: Types.ObjectId, ref: 'PublishVersion' })
  publishedVersionId?: Types.ObjectId;

  createdAt!: Date;
  updatedAt!: Date;
}

export const WebsiteSchema = SchemaFactory.createForClass(Website);
WebsiteSchema.index({ ownerId: 1, updatedAt: -1 });
WebsiteSchema.index({ slug: 1 }, { unique: true });

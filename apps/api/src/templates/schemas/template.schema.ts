import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { EditorDocument, WebsiteThemeConfig } from '@website-builder/editor-schema';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export interface TemplatePageRecord {
  name: string;
  slug: string;
  isHomePage: boolean;
  document: EditorDocument;
}

export type TemplateDocument = HydratedDocument<Template>;

@Schema({ collection: 'templates', timestamps: true })
export class Template {
  @Prop({ required: true, trim: true, maxlength: 120 })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  slug!: string;

  @Prop({ required: true, trim: true })
  category!: string;

  @Prop({ required: true, trim: true })
  description!: string;

  @Prop({ type: Types.ObjectId, ref: 'Asset' })
  thumbnailAssetId?: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  previewImages!: string[];

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ type: Boolean, default: false })
  isFeatured!: boolean;

  @Prop({ type: Boolean, default: true })
  isPublished!: boolean;

  @Prop({ type: Number, default: 1 })
  version!: number;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  websiteDefaults!: {
    theme: WebsiteThemeConfig;
  };

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  pages!: TemplatePageRecord[];

  createdAt!: Date;
  updatedAt!: Date;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);
TemplateSchema.index({ category: 1, isPublished: 1, isFeatured: -1 });

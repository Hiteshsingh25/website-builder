import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AssetMediaType = 'image' | 'video' | 'document' | 'other';
export type AssetDocument = HydratedDocument<Asset>;

@Schema({ collection: 'assets', timestamps: { createdAt: true, updatedAt: false } })
export class Asset {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  ownerId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Website', index: true })
  websiteId?: Types.ObjectId;

  @Prop({ required: true, trim: true, maxlength: 200 })
  originalName!: string;

  @Prop({ required: true, unique: true })
  storageKey!: string;

  @Prop({ type: String })
  publicUrl?: string;

  @Prop({ required: true })
  mimeType!: string;

  @Prop({
    type: String,
    enum: ['image', 'video', 'document', 'other'],
    required: true,
  })
  mediaType!: AssetMediaType;

  @Prop({ type: Number, required: true })
  sizeBytes!: number;

  @Prop({ type: Number })
  width?: number;

  @Prop({ type: Number })
  height?: number;

  @Prop({ type: Number })
  durationSeconds?: number;

  @Prop({ type: String, trim: true, maxlength: 300 })
  altText?: string;

  createdAt!: Date;
}

export const AssetSchema = SchemaFactory.createForClass(Asset);
AssetSchema.index({ ownerId: 1, createdAt: -1 });
AssetSchema.index({ websiteId: 1, mediaType: 1 });

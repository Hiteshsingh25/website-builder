import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ListAssetsQueryDto {
  @ApiPropertyOptional({ enum: ['image', 'video', 'document', 'other'] })
  @IsOptional()
  @IsIn(['image', 'video', 'document', 'other'])
  mediaType?: 'image' | 'video' | 'document' | 'other';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ default: '1' })
  @IsOptional()
  page?: string;

  @ApiPropertyOptional({ default: '30' })
  @IsOptional()
  limit?: string;
}

export class UpdateAssetDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  originalName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(300)
  altText?: string;
}

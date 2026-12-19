import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { EditorDocument } from '@website-builder/editor-schema';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePageDto {
  @ApiProperty({ example: 'Services' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ example: 'services' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must contain lowercase letters, numbers, and hyphens only',
  })
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isHomePage?: boolean;
}

export class UpdatePageDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must contain lowercase letters, numbers, and hyphens only',
  })
  slug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isHomePage?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  seo?: {
    title?: string;
    description?: string;
    imageAssetId?: string;
    noIndex?: boolean;
  };

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  document?: EditorDocument;

  @ApiPropertyOptional({ description: 'Optimistic concurrency revision number' })
  @IsOptional()
  @IsInt()
  @Min(1)
  expectedRevision?: number;
}

export class ReorderPagesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  pageIds!: string[];
}

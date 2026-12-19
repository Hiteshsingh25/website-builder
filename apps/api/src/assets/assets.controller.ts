import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { AssetsService } from './assets.service';
import { ListAssetsQueryDto, UpdateAssetDto } from './dto/asset.dto';

@ApiTags('assets')
@Controller()
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Get('websites/:websiteId/assets')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'List uploaded assets for a website' })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Query() query: ListAssetsQueryDto,
  ) {
    return this.assetsService.listForWebsite(user.userId, websiteId, query);
  }

  @Post('websites/:websiteId/assets/upload')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload an image or video asset for a website' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 100 * 1024 * 1024,
      },
    }),
  )
  upload(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body('altText') altText?: string,
  ) {
    return this.assetsService.uploadForWebsite(
      user.userId,
      websiteId,
      file,
      altText,
    );
  }

  @Patch('assets/:assetId')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'Update asset name or alt text' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assetId') assetId: string,
    @Body() dto: UpdateAssetDto,
  ) {
    return this.assetsService.updateForOwner(user.userId, assetId, dto);
  }

  @Delete('assets/:assetId')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an uploaded asset' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('assetId') assetId: string,
  ): Promise<void> {
    await this.assetsService.deleteForOwner(user.userId, assetId);
  }

  @Get('assets/:assetId/file')
  @ApiOperation({ summary: 'Serve uploaded asset bytes' })
  async serveFile(
    @Param('assetId') assetId: string,
    @Res() res: Response,
  ): Promise<void> {
    const file = await this.assetsService.getFileForServing(assetId);
    if (file.redirectUrl) {
      res.redirect(302, file.redirectUrl);
      return;
    }
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(file.localPath);
  }
}

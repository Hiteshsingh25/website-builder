import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { PublishingService } from './publishing.service';

@ApiTags('publishing')
@Controller()
export class PublishingController {
  constructor(private readonly publishingService: PublishingService) {}

  @Post('websites/:websiteId/publish')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'Validate and publish an immutable website snapshot' })
  publish(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ) {
    return this.publishingService.publishWebsite(user.userId, websiteId);
  }

  @Get('websites/:websiteId/publish-versions')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'List immutable publish versions for a website' })
  listVersions(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ) {
    return this.publishingService.listVersions(user.userId, websiteId);
  }

  @Get('websites/:websiteId/publish-versions/:versionId')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'Inspect a specific publish version snapshot' })
  getVersion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('versionId') versionId: string,
  ) {
    return this.publishingService.getVersion(user.userId, websiteId, versionId);
  }

  @Post('websites/:websiteId/rollback/:versionId')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({ summary: 'Activate a previous immutable publish version' })
  rollback(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('versionId') versionId: string,
  ) {
    return this.publishingService.rollbackToVersion(
      user.userId,
      websiteId,
      versionId,
    );
  }

  @Get('public/sites/:siteSlug')
  @ApiOperation({
    summary: 'Public endpoint returning only the active published snapshot',
  })
  getPublicSite(@Param('siteSlug') siteSlug: string) {
    return this.publishingService.getPublicSiteBySlug(siteSlug);
  }
}

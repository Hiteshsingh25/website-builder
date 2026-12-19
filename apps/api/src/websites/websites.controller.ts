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
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreateWebsiteDto,
  ListWebsitesQueryDto,
  UpdateWebsiteDto,
} from './dto/website.dto';
import { WebsitesService } from './websites.service';

@ApiTags('websites')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('websites')
export class WebsitesController {
  constructor(private readonly websitesService: WebsitesService) {}

  @Get()
  @ApiOperation({ summary: 'List websites owned by the authenticated user' })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListWebsitesQueryDto,
  ) {
    return this.websitesService.listForOwner(user.userId, query);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new website' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWebsiteDto,
  ) {
    return this.websitesService.createForOwner(user.userId, dto);
  }

  @Get(':websiteId')
  @ApiOperation({ summary: 'Get a single website owned by the current user' })
  getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ) {
    return this.websitesService.getForOwner(user.userId, websiteId);
  }

  @Patch(':websiteId')
  @ApiOperation({ summary: 'Update a website owned by the current user' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body() dto: UpdateWebsiteDto,
  ) {
    return this.websitesService.updateForOwner(user.userId, websiteId, dto);
  }

  @Delete(':websiteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a website owned by the current user' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ): Promise<void> {
    await this.websitesService.deleteForOwner(user.userId, websiteId);
  }

  @Post(':websiteId/duplicate')
  @ApiOperation({ summary: 'Duplicate a website owned by the current user' })
  duplicate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ) {
    return this.websitesService.duplicateForOwner(user.userId, websiteId);
  }
}

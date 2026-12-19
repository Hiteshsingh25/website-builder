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
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { CreatePageDto, ReorderPagesDto, UpdatePageDto } from './dto/page.dto';
import { PagesService } from './pages.service';

@ApiTags('pages')
@ApiCookieAuth('access_token')
@UseGuards(JwtAuthGuard)
@Controller('websites/:websiteId/pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get()
  @ApiOperation({ summary: 'List all pages for a website' })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
  ) {
    return this.pagesService.listForWebsite(user.userId, websiteId);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new page on a website' })
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body() dto: CreatePageDto,
  ) {
    return this.pagesService.createForWebsite(user.userId, websiteId, dto);
  }

  @Post('reorder')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reorder website pages' })
  reorder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Body() dto: ReorderPagesDto,
  ) {
    return this.pagesService.reorderForWebsite(user.userId, websiteId, dto);
  }

  @Get(':pageId')
  @ApiOperation({ summary: 'Get a single page document' })
  getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
  ) {
    return this.pagesService.getForWebsite(user.userId, websiteId, pageId);
  }

  @Patch(':pageId')
  @ApiOperation({
    summary: 'Update page content or settings with optimistic revision check',
  })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
    @Body() dto: UpdatePageDto,
  ) {
    return this.pagesService.updateForWebsite(
      user.userId,
      websiteId,
      pageId,
      dto,
    );
  }

  @Delete(':pageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a page from a website' })
  async remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
  ): Promise<void> {
    await this.pagesService.deleteForWebsite(user.userId, websiteId, pageId);
  }

  @Post(':pageId/duplicate')
  @ApiOperation({ summary: 'Duplicate a page with fresh component IDs' })
  duplicate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
  ) {
    return this.pagesService.duplicateForWebsite(
      user.userId,
      websiteId,
      pageId,
    );
  }
}

import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  type AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { ListTemplatesQueryDto, UseTemplateDto } from './dto/template.dto';
import { TemplatesService } from './templates.service';

@ApiTags('templates')
@Controller('templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @ApiOperation({ summary: 'List published website templates' })
  list(@Query() query: ListTemplatesQueryDto) {
    return this.templatesService.listTemplates(query);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List template categories and template counts' })
  categories() {
    return this.templatesService.listCategories();
  }

  @Get(':templateId')
  @ApiOperation({ summary: 'Get template details including pages' })
  getOne(@Param('templateId') templateId: string) {
    return this.templatesService.getTemplate(templateId);
  }

  @Post(':templateId/use')
  @UseGuards(JwtAuthGuard)
  @ApiCookieAuth('access_token')
  @ApiOperation({
    summary: 'Create a new website and cloned pages from a template',
  })
  useTemplate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('templateId') templateId: string,
    @Body() dto: UseTemplateDto,
  ) {
    return this.templatesService.useTemplate(user.userId, templateId, dto);
  }
}

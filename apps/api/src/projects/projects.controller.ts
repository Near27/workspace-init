import { Controller, Get, Post, Patch, Delete, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiQuery } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@ApiTags('projects')
@Controller('api/projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @ApiQuery({ name: 'includeArchived', required: false, type: Boolean })
  findAll(@Query('includeArchived') includeArchived?: string) {
    return this.projectsService.findAll(includeArchived === 'true');
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.projectsService.findBySlug(slug);
  }

  @Post()
  create(@Body() dto: CreateProjectDto) {
    return this.projectsService.create(dto);
  }

  @Patch(':slug')
  update(@Param('slug') slug: string, @Body() dto: UpdateProjectDto) {
    return this.projectsService.update(slug, dto);
  }

  @Patch(':slug/archive')
  archive(@Param('slug') slug: string, @Body() body: { archived: boolean }) {
    return this.projectsService.archive(slug, body.archived);
  }

  @Delete(':slug')
  remove(@Param('slug') slug: string) {
    return this.projectsService.delete(slug);
  }
}

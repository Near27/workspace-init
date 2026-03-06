import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AppDefinitionsService } from './app-definitions.service';
import { CreateAppDefinitionDto } from './dto/create-app-definition.dto';
import { UpdateAppDefinitionDto } from './dto/update-app-definition.dto';

@ApiTags('app-definitions')
@Controller('api/app-definitions')
export class AppDefinitionsController {
  constructor(private readonly service: AppDefinitionsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.service.findByName(name);
  }

  @Post()
  create(@Body() dto: CreateAppDefinitionDto) {
    return this.service.create(dto);
  }

  @Patch(':name')
  update(@Param('name') name: string, @Body() dto: UpdateAppDefinitionDto) {
    return this.service.update(name, dto);
  }

  @Delete(':name')
  remove(@Param('name') name: string) {
    return this.service.remove(name);
  }

  @Post(':name/test')
  test(@Param('name') name: string, @Body() body: { values?: string[] }) {
    return this.service.test(name, body.values ?? []);
  }
}

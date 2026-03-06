import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppDefinitionDto } from './dto/create-app-definition.dto';
import { UpdateAppDefinitionDto } from './dto/update-app-definition.dto';
import { runScript } from '../launcher/exec-utils';
import * as path from 'path';

@Injectable()
export class AppDefinitionsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.appDefinition.findMany({ orderBy: { name: 'asc' } });
  }

  async findByName(name: string) {
    const def = await this.prisma.appDefinition.findUnique({ where: { name } });
    if (!def) throw new NotFoundException(`App definition "${name}" not found`);
    return def;
  }

  async create(dto: CreateAppDefinitionDto) {
    const existing = await this.prisma.appDefinition.findUnique({ where: { name: dto.name } });
    if (existing) throw new ConflictException(`App definition "${dto.name}" already exists`);
    return this.prisma.appDefinition.create({
      data: {
        name: dto.name,
        displayName: dto.displayName,
        openScript: dto.openScript,
        killScript: dto.killScript,
        icon: dto.icon,
      },
    });
  }

  async update(name: string, dto: UpdateAppDefinitionDto) {
    await this.findByName(name);
    return this.prisma.appDefinition.update({
      where: { name },
      data: dto,
    });
  }

  async remove(name: string) {
    await this.findByName(name);
    return this.prisma.appDefinition.delete({ where: { name } });
  }

  async test(name: string, values: string[]) {
    const def = await this.findByName(name);
    if (!def.openScript) {
      return { success: false, output: '', error: 'No open script configured' };
    }

    const scriptPath = path.isAbsolute(def.openScript)
      ? def.openScript
      : path.resolve(process.cwd(), def.openScript);

    try {
      const output = await runScript(scriptPath, values);
      return { success: true, output, error: '' };
    } catch (err: any) {
      return { success: false, output: '', error: err.message };
    }
  }
}

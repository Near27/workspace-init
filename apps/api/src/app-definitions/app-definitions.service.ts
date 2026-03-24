import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JsonStoreService } from '../store/json-store.service';
import { StoredAppDefinition } from '../store/types';
import { CreateAppDefinitionDto } from './dto/create-app-definition.dto';
import { UpdateAppDefinitionDto } from './dto/update-app-definition.dto';
import { runScript } from '../launcher/exec-utils';
import * as path from 'path';

@Injectable()
export class AppDefinitionsService {
  constructor(private store: JsonStoreService) {}

  async findAll() {
    const defs = await this.store.readAppDefinitions();
    return defs.sort((a, b) => a.name.localeCompare(b.name));
  }

  async findByName(name: string): Promise<StoredAppDefinition> {
    const defs = await this.store.readAppDefinitions();
    const def = defs.find((d) => d.name === name);
    if (!def) throw new NotFoundException(`App definition "${name}" not found`);
    return def;
  }

  async create(dto: CreateAppDefinitionDto) {
    const defs = await this.store.readAppDefinitions();
    if (defs.some((d) => d.name === dto.name)) {
      throw new ConflictException(`App definition "${dto.name}" already exists`);
    }

    const newDef: StoredAppDefinition = {
      id: randomUUID(),
      name: dto.name,
      displayName: dto.displayName,
      openScript: dto.openScript ?? null,
      killScript: dto.killScript ?? null,
      icon: dto.icon ?? null,
      platform: 'macos',
    };
    defs.push(newDef);
    await this.store.writeAppDefinitions(defs);
    return newDef;
  }

  async update(name: string, dto: UpdateAppDefinitionDto) {
    const defs = await this.store.readAppDefinitions();
    const idx = defs.findIndex((d) => d.name === name);
    if (idx === -1) throw new NotFoundException(`App definition "${name}" not found`);

    defs[idx] = { ...defs[idx], ...dto };
    await this.store.writeAppDefinitions(defs);
    return defs[idx];
  }

  async remove(name: string) {
    const defs = await this.store.readAppDefinitions();
    const idx = defs.findIndex((d) => d.name === name);
    if (idx === -1) throw new NotFoundException(`App definition "${name}" not found`);

    const [removed] = defs.splice(idx, 1);
    await this.store.writeAppDefinitions(defs);
    return removed;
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

import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { StoredProject, StoredAppDefinition } from './types';

@Injectable()
export class JsonStoreService implements OnModuleInit {
  private readonly logger = new Logger(JsonStoreService.name);
  private readonly dataDir: string;
  private readonly projectsDir: string;
  private readonly appDefsFile: string;

  constructor() {
    this.dataDir = path.resolve(process.cwd(), 'data');
    this.projectsDir = path.join(this.dataDir, 'projects');
    this.appDefsFile = path.join(this.dataDir, 'app-definitions.json');
  }

  async onModuleInit() {
    await fs.mkdir(this.projectsDir, { recursive: true });
    // Ensure app-definitions file exists
    try {
      await fs.access(this.appDefsFile);
    } catch {
      await fs.writeFile(this.appDefsFile, '[]', 'utf-8');
    }
    this.logger.log(`Data directory: ${this.dataDir}`);
  }

  // ── Project operations ──

  private projectPath(slug: string): string {
    // Prevent path traversal
    const safe = path.basename(slug);
    return path.join(this.projectsDir, `${safe}.json`);
  }

  async listProjects(): Promise<StoredProject[]> {
    const entries = await fs.readdir(this.projectsDir);
    const projects: StoredProject[] = [];
    for (const entry of entries) {
      if (!entry.endsWith('.json')) continue;
      const data = await fs.readFile(path.join(this.projectsDir, entry), 'utf-8');
      projects.push(JSON.parse(data));
    }
    return projects;
  }

  async readProject(slug: string): Promise<StoredProject | null> {
    try {
      const data = await fs.readFile(this.projectPath(slug), 'utf-8');
      return JSON.parse(data);
    } catch {
      return null;
    }
  }

  async writeProject(project: StoredProject): Promise<void> {
    const filePath = this.projectPath(project.slug);
    const tmp = filePath + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(project, null, 2), 'utf-8');
    await fs.rename(tmp, filePath);
  }

  async deleteProject(slug: string): Promise<void> {
    await fs.unlink(this.projectPath(slug)).catch(() => {});
  }

  async renameProject(oldSlug: string, newSlug: string, project: StoredProject): Promise<void> {
    await this.deleteProject(oldSlug);
    await this.writeProject(project);
  }

  // ── App definitions operations ──

  async readAppDefinitions(): Promise<StoredAppDefinition[]> {
    const data = await fs.readFile(this.appDefsFile, 'utf-8');
    return JSON.parse(data);
  }

  async writeAppDefinitions(defs: StoredAppDefinition[]): Promise<void> {
    const tmp = this.appDefsFile + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(defs, null, 2), 'utf-8');
    await fs.rename(tmp, this.appDefsFile);
  }
}

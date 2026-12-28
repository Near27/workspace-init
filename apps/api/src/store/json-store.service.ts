import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { StoredProject, StoredAppDefinition } from './types';

/**
 * Bring a project file written by an older version (or edited by hand) up to the
 * current shape. Launching by scope ID needs every scope to have a stable `id`.
 * Returns true if anything was changed so the caller can persist it.
 */
function normalizeProject(project: StoredProject): boolean {
  let changed = false;
  if (!Array.isArray(project.scopes)) {
    project.scopes = [];
    changed = true;
  }
  project.scopes.forEach((scope: any, i: number) => {
    if (!scope.id) {
      scope.id = randomUUID();
      changed = true;
    }
    if (typeof scope.values === 'string') {
      // Prisma-era shape: values stored as a JSON string
      try {
        const parsed = JSON.parse(scope.values);
        scope.values = Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
      } catch {
        scope.values = scope.values ? [scope.values] : [];
      }
      changed = true;
    } else if (!Array.isArray(scope.values)) {
      scope.values = [];
      changed = true;
    }
    if (typeof scope.order !== 'number') {
      scope.order = i;
      changed = true;
    }
    if (scope.notes === undefined) {
      scope.notes = null;
      changed = true;
    }
  });
  if (!Array.isArray(project.notes)) {
    project.notes = [];
    changed = true;
  }
  if (!Array.isArray(project.files)) {
    project.files = [];
    changed = true;
  }
  return changed;
}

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
      projects.push(await this.normalizeAndPersist(JSON.parse(data), path.join(this.projectsDir, entry)));
    }
    return projects;
  }

  async readProject(slug: string): Promise<StoredProject | null> {
    try {
      const data = await fs.readFile(this.projectPath(slug), 'utf-8');
      return await this.normalizeAndPersist(JSON.parse(data), this.projectPath(slug));
    } catch {
      return null;
    }
  }

  /** Normalize legacy shapes and write the upgrade back to the same file it came from. */
  private async normalizeAndPersist(project: StoredProject, filePath: string): Promise<StoredProject> {
    if (normalizeProject(project)) {
      this.logger.log(`Upgraded data file ${path.basename(filePath)}`);
      const tmp = filePath + '.tmp';
      await fs.writeFile(tmp, JSON.stringify(project, null, 2), 'utf-8');
      await fs.rename(tmp, filePath);
    }
    return project;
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

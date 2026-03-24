import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JsonStoreService } from '../store/json-store.service';
import { StoredProject, StoredScope } from '../store/types';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private store: JsonStoreService) {}

  /** Map stored project to API response shape (values as JSON string, projectId on children) */
  private toApi(p: StoredProject, opts?: { includeFiles?: boolean; fileCount?: boolean }) {
    const scopes = [...p.scopes]
      .sort((a, b) => a.order - b.order)
      .map((s) => ({ ...s, projectId: p.id, values: JSON.stringify(s.values) }));
    const notes = p.notes.map((n) => ({ ...n, projectId: p.id }));

    const base: Record<string, any> = { ...p, scopes, notes };
    delete base.files; // remove raw files from base

    if (opts?.includeFiles) {
      base.files = [...p.files]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map((f) => ({ ...f, projectId: p.id }));
    }
    if (opts?.fileCount) {
      base._count = { files: p.files.length };
    }
    return base;
  }

  async findAll(includeArchived = false) {
    const all = await this.store.listProjects();
    const filtered = includeArchived ? all : all.filter((p) => !p.archived);
    return filtered
      .sort((a, b) => a.order - b.order)
      .map((p) => this.toApi(p, { fileCount: true }));
  }

  async findBySlug(slug: string) {
    const project = await this.store.readProject(slug);
    if (!project) throw new NotFoundException(`Project "${slug}" not found`);
    return this.toApi(project, { includeFiles: true });
  }

  /** Get the raw stored project (used internally by other services) */
  async findRaw(slug: string): Promise<StoredProject> {
    const project = await this.store.readProject(slug);
    if (!project) throw new NotFoundException(`Project "${slug}" not found`);
    return project;
  }

  async create(dto: CreateProjectDto) {
    const existing = await this.store.readProject(dto.slug);
    if (existing) throw new ConflictException(`Project slug "${dto.slug}" already exists`);

    const now = new Date().toISOString();
    const project: StoredProject = {
      id: randomUUID(),
      name: dto.name,
      slug: dto.slug,
      archived: dto.archived ?? false,
      icon: dto.icon ?? null,
      order: dto.order ?? 0,
      createdAt: now,
      updatedAt: now,
      scopes: (dto.scopes ?? []).map((s, i): StoredScope => ({
        id: randomUUID(),
        appName: s.appName,
        values: s.values,
        notes: s.notes ?? null,
        order: s.order ?? i,
      })),
      notes: dto.initialNote
        ? [{ id: randomUUID(), content: dto.initialNote, updatedAt: now }]
        : [],
      files: [],
    };

    await this.store.writeProject(project);
    return this.toApi(project);
  }

  async update(slug: string, dto: UpdateProjectDto) {
    const raw = await this.findRaw(slug);

    const newSlug = dto.slug ?? raw.slug;
    const updated: StoredProject = {
      ...raw,
      name: dto.name ?? raw.name,
      slug: newSlug,
      archived: dto.archived ?? raw.archived,
      icon: dto.icon !== undefined ? dto.icon ?? null : raw.icon,
      order: dto.order ?? raw.order,
      updatedAt: new Date().toISOString(),
      scopes: dto.scopes
        ? dto.scopes.map((s, i): StoredScope => ({
            id: randomUUID(),
            appName: s.appName,
            values: s.values,
            notes: s.notes ?? null,
            order: s.order ?? i,
          }))
        : raw.scopes,
    };

    if (newSlug !== slug) {
      await this.store.renameProject(slug, newSlug, updated);
    } else {
      await this.store.writeProject(updated);
    }

    return this.toApi(updated);
  }

  async archive(slug: string, archived: boolean) {
    const raw = await this.findRaw(slug);
    raw.archived = archived;
    raw.updatedAt = new Date().toISOString();
    await this.store.writeProject(raw);
    return this.toApi(raw, { fileCount: true });
  }

  async delete(slug: string) {
    await this.findRaw(slug); // throws if not found
    await this.store.deleteProject(slug);
  }
}

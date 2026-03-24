import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JsonStoreService } from '../store/json-store.service';

@Injectable()
export class NotesService {
  constructor(private store: JsonStoreService) {}

  async getNote(projectSlug: string) {
    const project = await this.store.readProject(projectSlug);
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);
    return project.notes[0] || { content: '', projectId: project.id };
  }

  async upsertNote(projectSlug: string, content: string) {
    const project = await this.store.readProject(projectSlug);
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);

    const now = new Date().toISOString();
    if (project.notes[0]) {
      project.notes[0].content = content;
      project.notes[0].updatedAt = now;
    } else {
      project.notes.push({ id: randomUUID(), content, updatedAt: now });
    }
    project.updatedAt = now;
    await this.store.writeProject(project);
    return project.notes[0];
  }
}

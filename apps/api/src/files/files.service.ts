import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { JsonStoreService } from '../store/json-store.service';
import { LocalStorageAdapter } from './local-storage.adapter';

@Injectable()
export class FilesService {
  constructor(
    private store: JsonStoreService,
    private storage: LocalStorageAdapter,
  ) {}

  async listFiles(projectSlug: string) {
    const project = await this.store.readProject(projectSlug);
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);
    return [...project.files]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((f) => ({ ...f, projectId: project.id }));
  }

  async uploadFile(
    projectSlug: string,
    file: { originalname: string; buffer: Buffer; mimetype: string; size: number },
  ) {
    const project = await this.store.readProject(projectSlug);
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);

    const storagePath = await this.storage.save(projectSlug, file.originalname, file.buffer);

    const newFile = {
      id: randomUUID(),
      filename: file.originalname,
      storagePath,
      mimeType: file.mimetype,
      size: file.size,
      createdAt: new Date().toISOString(),
    };
    project.files.push(newFile);
    await this.store.writeProject(project);

    return { ...newFile, projectId: project.id };
  }

  async getFile(fileId: string) {
    // Search all projects for the file
    const projects = await this.store.listProjects();
    for (const project of projects) {
      const file = project.files.find((f) => f.id === fileId);
      if (file) {
        const buffer = await this.storage.read(file.storagePath);
        return { file: { ...file, projectId: project.id }, buffer };
      }
    }
    throw new NotFoundException(`File not found`);
  }

  async deleteFile(fileId: string) {
    const projects = await this.store.listProjects();
    for (const project of projects) {
      const idx = project.files.findIndex((f) => f.id === fileId);
      if (idx !== -1) {
        const [file] = project.files.splice(idx, 1);
        await this.storage.delete(file.storagePath);
        await this.store.writeProject(project);
        return { ...file, projectId: project.id };
      }
    }
    throw new NotFoundException(`File not found`);
  }
}

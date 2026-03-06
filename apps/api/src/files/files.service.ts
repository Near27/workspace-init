import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LocalStorageAdapter } from './local-storage.adapter';

@Injectable()
export class FilesService {
  constructor(
    private prisma: PrismaService,
    private storage: LocalStorageAdapter,
  ) {}

  async listFiles(projectSlug: string) {
    const project = await this.prisma.project.findUnique({ where: { slug: projectSlug } });
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);
    return this.prisma.projectFile.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  async uploadFile(
    projectSlug: string,
    file: { originalname: string; buffer: Buffer; mimetype: string; size: number },
  ) {
    const project = await this.prisma.project.findUnique({ where: { slug: projectSlug } });
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);

    const storagePath = await this.storage.save(projectSlug, file.originalname, file.buffer);

    return this.prisma.projectFile.create({
      data: {
        projectId: project.id,
        filename: file.originalname,
        storagePath,
        mimeType: file.mimetype,
        size: file.size,
      },
    });
  }

  async getFile(fileId: string) {
    const file = await this.prisma.projectFile.findUnique({ where: { id: fileId } });
    if (!file) throw new NotFoundException(`File not found`);
    const buffer = await this.storage.read(file.storagePath);
    return { file, buffer };
  }

  async deleteFile(fileId: string) {
    const file = await this.prisma.projectFile.findUnique({ where: { id: fileId } });
    if (!file) throw new NotFoundException(`File not found`);
    await this.storage.delete(file.storagePath);
    return this.prisma.projectFile.delete({ where: { id: fileId } });
  }
}

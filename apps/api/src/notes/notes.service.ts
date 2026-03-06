import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotesService {
  constructor(private prisma: PrismaService) {}

  async getNote(projectSlug: string) {
    const project = await this.prisma.project.findUnique({
      where: { slug: projectSlug },
      include: { notes: { take: 1 } },
    });
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);
    return project.notes[0] || { content: '', projectId: project.id };
  }

  async upsertNote(projectSlug: string, content: string) {
    const project = await this.prisma.project.findUnique({
      where: { slug: projectSlug },
      include: { notes: { take: 1 } },
    });
    if (!project) throw new NotFoundException(`Project "${projectSlug}" not found`);

    if (project.notes[0]) {
      return this.prisma.projectNote.update({
        where: { id: project.notes[0].id },
        data: { content },
      });
    }
    return this.prisma.projectNote.create({
      data: { projectId: project.id, content },
    });
  }
}

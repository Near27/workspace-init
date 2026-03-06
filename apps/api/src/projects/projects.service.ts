import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(includeArchived = false) {
    return this.prisma.project.findMany({
      where: includeArchived ? {} : { archived: false },
      include: { scopes: { orderBy: { order: 'asc' } }, notes: true, _count: { select: { files: true } } },
      orderBy: { order: 'asc' },
    });
  }

  async findBySlug(slug: string) {
    const project = await this.prisma.project.findUnique({
      where: { slug },
      include: {
        scopes: { orderBy: { order: 'asc' } },
        notes: true,
        files: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!project) throw new NotFoundException(`Project "${slug}" not found`);
    return project;
  }

  async create(dto: CreateProjectDto) {
    const existing = await this.prisma.project.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Project slug "${dto.slug}" already exists`);

    return this.prisma.project.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        archived: dto.archived ?? false,
        icon: dto.icon,
        order: dto.order ?? 0,
        scopes: dto.scopes
          ? {
              create: dto.scopes.map((s, i) => ({
                appName: s.appName,
                values: JSON.stringify(s.values),
                notes: s.notes,
                order: s.order ?? i,
              })),
            }
          : undefined,
        notes: dto.initialNote
          ? { create: { content: dto.initialNote } }
          : undefined,
      },
      include: { scopes: true, notes: true },
    });
  }

  async update(slug: string, dto: UpdateProjectDto) {
    const project = await this.findBySlug(slug);

    // If scopes are provided, replace them all (simpler than diffing)
    const scopeOps = dto.scopes
      ? {
          deleteMany: {},
          create: dto.scopes.map((s, i) => ({
            appName: s.appName,
            values: JSON.stringify(s.values),
            notes: s.notes,
            order: s.order ?? i,
          })),
        }
      : undefined;

    return this.prisma.project.update({
      where: { id: project.id },
      data: {
        name: dto.name,
        slug: dto.slug,
        archived: dto.archived,
        icon: dto.icon,
        order: dto.order,
        scopes: scopeOps,
      },
      include: { scopes: true, notes: true },
    });
  }

  async archive(slug: string, archived: boolean) {
    const project = await this.findBySlug(slug);
    return this.prisma.project.update({
      where: { id: project.id },
      data: { archived },
      include: { scopes: true, notes: true, _count: { select: { files: true } } },
    });
  }

  async delete(slug: string) {
    const project = await this.findBySlug(slug);
    return this.prisma.project.delete({ where: { id: project.id } });
  }
}

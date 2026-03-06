import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import * as path from 'path';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private client: InstanceType<typeof PrismaClient>;

  constructor() {
    // DATABASE_URL is "file:./dev.db" — Prisma resolves relative to .env = project root
    const absolutePath = path.resolve(process.cwd(), 'dev.db');
    const adapter = new PrismaLibSql({ url: `file:${absolutePath}` });

    this.client = new PrismaClient({ adapter });
  }

  get project() { return this.client.project; }
  get projectScope() { return this.client.projectScope; }
  get projectNote() { return this.client.projectNote; }
  get projectFile() { return this.client.projectFile; }
  get appDefinition() { return this.client.appDefinition; }

  async onModuleInit() {
    await this.client.$connect();
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}

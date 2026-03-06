import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs/promises';
import * as path from 'path';
import { StorageAdapter } from './storage-adapter.interface';

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private basePath: string;

  constructor(private config: ConfigService) {
    this.basePath = this.config.get('LOCAL_STORAGE_PATH', './uploads');
  }

  async save(projectSlug: string, filename: string, buffer: Buffer): Promise<string> {
    const dir = path.join(this.basePath, projectSlug);
    await fs.mkdir(dir, { recursive: true });

    // Prevent path traversal: use only the basename
    const safeName = path.basename(filename);
    const filePath = path.join(dir, safeName);
    await fs.writeFile(filePath, buffer);
    return path.join(projectSlug, safeName);
  }

  async read(storagePath: string): Promise<Buffer> {
    const fullPath = path.join(this.basePath, storagePath);
    // Prevent path traversal
    const resolved = path.resolve(fullPath);
    const resolvedBase = path.resolve(this.basePath);
    if (!resolved.startsWith(resolvedBase)) {
      throw new Error('Invalid storage path');
    }
    return fs.readFile(fullPath);
  }

  async delete(storagePath: string): Promise<void> {
    const fullPath = path.join(this.basePath, storagePath);
    const resolved = path.resolve(fullPath);
    const resolvedBase = path.resolve(this.basePath);
    if (!resolved.startsWith(resolvedBase)) {
      throw new Error('Invalid storage path');
    }
    await fs.unlink(fullPath).catch(() => {});
  }
}

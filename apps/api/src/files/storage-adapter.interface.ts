export interface StorageAdapter {
  save(projectSlug: string, filename: string, buffer: Buffer): Promise<string>;
  read(storagePath: string): Promise<Buffer>;
  delete(storagePath: string): Promise<void>;
}

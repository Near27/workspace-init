import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { LocalStorageAdapter } from './local-storage.adapter';

@Module({
  imports: [
    MulterModule.register({ storage: undefined }), // memory storage (buffer)
  ],
  controllers: [FilesController],
  providers: [FilesService, LocalStorageAdapter],
  exports: [FilesService],
})
export class FilesModule {}

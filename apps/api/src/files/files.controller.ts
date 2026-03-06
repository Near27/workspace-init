import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes } from '@nestjs/swagger';
import { Response } from 'express';
import { FilesService } from './files.service';

@ApiTags('files')
@Controller('api/projects/:slug/files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get()
  list(@Param('slug') slug: string) {
    return this.filesService.listFiles(slug);
  }

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 50 * 1024 * 1024 } }))
  upload(
    @Param('slug') slug: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.filesService.uploadFile(slug, file);
  }

  @Get(':fileId')
  async download(@Param('fileId') fileId: string, @Res() res: Response) {
    const { file, buffer } = await this.filesService.getFile(fileId);
    res.set({
      'Content-Type': file.mimeType || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${file.filename}"`,
    });
    res.send(buffer);
  }

  @Delete(':fileId')
  remove(@Param('fileId') fileId: string) {
    return this.filesService.deleteFile(fileId);
  }
}

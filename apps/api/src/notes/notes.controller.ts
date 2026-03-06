import { Controller, Get, Put, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { NotesService } from './notes.service';
import { UpdateNoteDto } from './dto/update-note.dto';

@ApiTags('notes')
@Controller('api/projects/:slug/notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  getNote(@Param('slug') slug: string) {
    return this.notesService.getNote(slug);
  }

  @Put()
  updateNote(@Param('slug') slug: string, @Body() dto: UpdateNoteDto) {
    return this.notesService.upsertNote(slug, dto.content);
  }
}

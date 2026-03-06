import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateNoteDto {
  @ApiProperty({ example: '# My project\n\nSome notes here...' })
  @IsString()
  content!: string;
}

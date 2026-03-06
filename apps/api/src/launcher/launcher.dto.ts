import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OpenProjectDto {
  @ApiProperty({ example: 'inter' })
  @IsString()
  projectSlug!: string;

  @ApiPropertyOptional({ example: ['vscode', 'chrome', 'terminal'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  apps?: string[];
}

export class KillAppsDto {
  @ApiProperty({ example: ['chrome', 'safari'] })
  @IsArray()
  @IsString({ each: true })
  apps!: string[];
}

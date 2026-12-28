import { IsString, IsArray, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OpenProjectDto {
  @ApiProperty({ example: 'inter' })
  @IsString()
  projectSlug!: string;

  @ApiPropertyOptional({
    example: ['vscode', 'chrome', 'terminal'],
    description: 'Filter by app names (deprecated, use scopeIds instead)',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  apps?: string[];

  @ApiPropertyOptional({
    example: ['scope-uuid-1', 'scope-uuid-2'],
    description: 'Filter by specific scope IDs (takes precedence over apps)',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  scopeIds?: string[];
}

export class KillAppsDto {
  @ApiProperty({ example: ['chrome', 'safari'] })
  @IsArray()
  @IsString({ each: true })
  apps!: string[];
}

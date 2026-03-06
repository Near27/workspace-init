import { IsString, IsBoolean, IsOptional, IsArray, ValidateNested, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateScopeDto {
  @ApiProperty({ example: 'vscode' })
  @IsString()
  appName!: string;

  @ApiProperty({ example: ['my-project.code-workspace'] })
  @IsArray()
  @IsString({ each: true })
  values!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  order?: number;
}

export class CreateProjectDto {
  @ApiProperty({ example: 'My Project' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'my-project' })
  @IsString()
  slug!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  archived?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  order?: number;

  @ApiPropertyOptional({ type: [CreateScopeDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateScopeDto)
  scopes?: CreateScopeDto[];

  @ApiPropertyOptional({ example: '# My project notes' })
  @IsOptional()
  @IsString()
  initialNote?: string;
}

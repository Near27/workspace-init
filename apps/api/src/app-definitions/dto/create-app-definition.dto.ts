import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAppDefinitionDto {
  @ApiProperty({ example: 'myapp' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'My App' })
  @IsString()
  displayName!: string;

  @ApiPropertyOptional({ example: 'scripts/apps/myapp/open.sh' })
  @IsOptional()
  @IsString()
  openScript?: string;

  @ApiPropertyOptional({ example: 'scripts/apps/myapp/kill.sh' })
  @IsOptional()
  @IsString()
  killScript?: string;

  @ApiPropertyOptional({ example: '🔧' })
  @IsOptional()
  @IsString()
  icon?: string;
}

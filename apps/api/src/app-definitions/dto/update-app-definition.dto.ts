import { PartialType } from '@nestjs/swagger';
import { CreateAppDefinitionDto } from './create-app-definition.dto';

export class UpdateAppDefinitionDto extends PartialType(CreateAppDefinitionDto) {}

import { Module } from '@nestjs/common';
import { AppDefinitionsController } from './app-definitions.controller';
import { AppDefinitionsService } from './app-definitions.service';

@Module({
  controllers: [AppDefinitionsController],
  providers: [AppDefinitionsService],
  exports: [AppDefinitionsService],
})
export class AppDefinitionsModule {}

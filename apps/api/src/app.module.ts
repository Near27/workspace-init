import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JsonStoreModule } from './store/json-store.module';
import { ProjectsModule } from './projects/projects.module';
import { NotesModule } from './notes/notes.module';
import { FilesModule } from './files/files.module';
import { LauncherModule } from './launcher/launcher.module';
import { AppDefinitionsModule } from './app-definitions/app-definitions.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JsonStoreModule,
    ProjectsModule,
    NotesModule,
    FilesModule,
    LauncherModule,
    AppDefinitionsModule,
  ],
})
export class AppModule {}

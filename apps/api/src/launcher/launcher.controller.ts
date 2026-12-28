import { Controller, Post, Get, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LauncherService } from './launcher.service';
import { OpenProjectDto, KillAppsDto } from './launcher.dto';

@ApiTags('launcher')
@Controller('api/launcher')
export class LauncherController {
  constructor(private readonly launcherService: LauncherService) {}

  @Get('apps')
  getAvailableApps() {
    return this.launcherService.getAvailableApps();
  }

  @Post('open')
  openProject(@Body() dto: OpenProjectDto) {
    return this.launcherService.openProject(dto.projectSlug, dto.apps, dto.scopeIds);
  }

  @Post('kill')
  killApps(@Body() dto: KillAppsDto) {
    return this.launcherService.killApps(dto.apps);
  }

  @Post('amphetamine')
  triggerAmphetamine() {
    return this.launcherService.triggerAmphetamine();
  }

  @Post('test')
  testApp(@Body() body: { appName: string; values?: string[] }) {
    return this.launcherService.testApp(body.appName, body.values ?? []);
  }

  @Get('sample-values')
  sampleValues() {
    return this.launcherService.sampleValues();
  }
}

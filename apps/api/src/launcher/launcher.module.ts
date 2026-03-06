import { Module } from '@nestjs/common';
import { LauncherController } from './launcher.controller';
import { LauncherService } from './launcher.service';
import {
  OneNoteLauncher,
  VsCodeLauncher,
  FinderLauncher,
  TerminalLauncher,
  ChromeLauncher,
  SafariLauncher,
  DataSpellLauncher,
  PostmanLauncher,
  AppleNotesLauncher,
  SlackLauncher,
  AmphetamineLauncher,
  VpnLauncher,
} from './launchers';

const launchers = [
  OneNoteLauncher,
  VsCodeLauncher,
  FinderLauncher,
  TerminalLauncher,
  ChromeLauncher,
  SafariLauncher,
  DataSpellLauncher,
  PostmanLauncher,
  AppleNotesLauncher,
  SlackLauncher,
  AmphetamineLauncher,
  VpnLauncher,
];

@Module({
  controllers: [LauncherController],
  providers: [LauncherService, ...launchers],
  exports: [LauncherService],
})
export class LauncherModule {}

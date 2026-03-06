import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AppLauncher } from './launchers/app-launcher.interface';
import * as path from 'path';
import { runScript } from './exec-utils';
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

@Injectable()
export class LauncherService {
  private readonly logger = new Logger(LauncherService.name);
  private readonly launchers: Map<string, AppLauncher>;

  constructor(
    private prisma: PrismaService,
    private oneNote: OneNoteLauncher,
    private vsCode: VsCodeLauncher,
    private finder: FinderLauncher,
    private terminal: TerminalLauncher,
    private chrome: ChromeLauncher,
    private safari: SafariLauncher,
    private dataSpell: DataSpellLauncher,
    private postman: PostmanLauncher,
    private appleNotes: AppleNotesLauncher,
    private slack: SlackLauncher,
    private amphetamine: AmphetamineLauncher,
    private vpn: VpnLauncher,
  ) {
    this.launchers = new Map<string, AppLauncher>([
      ['onenote', this.oneNote],
      ['vscode', this.vsCode],
      ['finder', this.finder],
      ['terminal', this.terminal],
      ['chrome', this.chrome],
      ['safari', this.safari],
      ['dataspell', this.dataSpell],
      ['postman', this.postman],
      ['applenotes', this.appleNotes],
      ['slack', this.slack],
      ['amphetamine', this.amphetamine],
      ['vpn', this.vpn],
    ]);
  }

  async getAvailableApps(): Promise<string[]> {
    const builtIn = Array.from(this.launchers.keys());
    const custom = await this.prisma.appDefinition.findMany({ select: { name: true } });
    const customNames = custom.map((a) => a.name).filter((n) => !builtIn.includes(n));
    return [...builtIn, ...customNames];
  }

  async openProject(projectSlug: string, appNames?: string[]) {
    const project = await this.prisma.project.findUnique({
      where: { slug: projectSlug },
      include: { scopes: { orderBy: { order: 'asc' } } },
    });
    if (!project) throw new BadRequestException(`Project "${projectSlug}" not found`);

    const results: { app: string; status: string; error?: string }[] = [];

    for (const scope of project.scopes) {
      // If specific apps requested, filter
      if (appNames && appNames.length > 0 && !appNames.includes(scope.appName)) {
        continue;
      }

      const launcher = this.launchers.get(scope.appName);
      if (!launcher) {
        const appDef = await this.prisma.appDefinition.findUnique({ where: { name: scope.appName } });
        if (appDef?.openScript) {
          try {
            const scriptPath = path.isAbsolute(appDef.openScript)
              ? appDef.openScript
              : path.resolve(process.cwd(), appDef.openScript);
            const values = JSON.parse(scope.values) as string[];
            this.logger.log(`Opening custom ${scope.appName} with values: ${values.join(', ')}`);
            await runScript(scriptPath, values);
            results.push({ app: scope.appName, status: 'opened' });
          } catch (err: any) {
            this.logger.error(`Failed to open custom ${scope.appName}: ${err.message}`);
            results.push({ app: scope.appName, status: 'error', error: err.message });
          }
        } else {
          results.push({ app: scope.appName, status: 'skipped', error: 'No launcher found' });
        }
        continue;
      }

      try {
        const values = JSON.parse(scope.values) as string[];
        this.logger.log(`Opening ${scope.appName} with values: ${values.join(', ')}`);
        await launcher.open(values);
        results.push({ app: scope.appName, status: 'opened' });
      } catch (err: any) {
        this.logger.error(`Failed to open ${scope.appName}: ${err.message}`);
        results.push({ app: scope.appName, status: 'error', error: err.message });
      }
    }

    return { project: project.slug, results };
  }

  async killApps(appNames: string[]) {
    const results: { app: string; status: string; error?: string }[] = [];

    for (const appName of appNames) {
      const launcher = this.launchers.get(appName);
      if (!launcher) {
        const appDef = await this.prisma.appDefinition.findUnique({ where: { name: appName } });
        if (appDef?.killScript) {
          try {
            const scriptPath = path.isAbsolute(appDef.killScript)
              ? appDef.killScript
              : path.resolve(process.cwd(), appDef.killScript);
            this.logger.log(`Killing custom ${appName}`);
            await runScript(scriptPath);
            results.push({ app: appName, status: 'killed' });
          } catch (err: any) {
            this.logger.error(`Failed to kill custom ${appName}: ${err.message}`);
            results.push({ app: appName, status: 'error', error: err.message });
          }
        } else {
          results.push({ app: appName, status: 'skipped', error: 'No kill script configured' });
        }
        continue;
      }

      try {
        this.logger.log(`Killing ${appName}`);
        await launcher.kill();
        results.push({ app: appName, status: 'killed' });
      } catch (err: any) {
        this.logger.error(`Failed to kill ${appName}: ${err.message}`);
        results.push({ app: appName, status: 'error', error: err.message });
      }
    }

    return { results };
  }

  async triggerAmphetamine() {
    const launcher = this.launchers.get('amphetamine');
    if (!launcher) throw new BadRequestException('Amphetamine launcher not available');
    await launcher.open([]);
    return { status: 'Amphetamine session started (6h)' };
  }

  async testApp(appName: string, values: string[]): Promise<{ success: boolean; output: string; error: string }> {
    const launcher = this.launchers.get(appName);
    if (launcher) {
      try {
        this.logger.log(`Testing built-in ${appName} with values: ${values.join(', ')}`);
        await launcher.open(values);
        return { success: true, output: `Launched ${appName} successfully`, error: '' };
      } catch (err: any) {
        return { success: false, output: '', error: err.message };
      }
    }

    const appDef = await this.prisma.appDefinition.findUnique({ where: { name: appName } });
    if (appDef?.openScript) {
      const scriptPath = path.isAbsolute(appDef.openScript)
        ? appDef.openScript
        : path.resolve(process.cwd(), appDef.openScript);
      try {
        const output = await runScript(scriptPath, values);
        return { success: true, output, error: '' };
      } catch (err: any) {
        return { success: false, output: '', error: err.message };
      }
    }

    return { success: false, output: '', error: `No launcher or script found for "${appName}"` };
  }

  async sampleValues(): Promise<Record<string, string[]>> {
    const scopes = await this.prisma.projectScope.findMany({
      select: { appName: true, values: true },
    });
    const map: Record<string, string[]> = {};
    for (const s of scopes) {
      if (map[s.appName]) continue;
      try {
        map[s.appName] = JSON.parse(s.values);
      } catch {
        map[s.appName] = [s.values];
      }
    }
    return map;
  }
}

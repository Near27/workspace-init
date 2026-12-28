import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { JsonStoreService } from '../store/json-store.service';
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
    private store: JsonStoreService,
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
    const defs = await this.store.readAppDefinitions();
    const customNames = defs.map((a) => a.name).filter((n) => !builtIn.includes(n));
    return [...builtIn, ...customNames];
  }

  async openProject(projectSlug: string, appNames?: string[], scopeIds?: string[]) {
    const project = await this.store.readProject(projectSlug);
    if (!project) throw new BadRequestException(`Project "${projectSlug}" not found`);

    const scopes = [...project.scopes].sort((a, b) => a.order - b.order);
    const results: { app: string; scopeId: string; status: string; error?: string }[] = [];

    for (const scope of scopes) {
      // If scopeIds provided, filter by scope ID (takes precedence)
      if (scopeIds && scopeIds.length > 0) {
        if (!scopeIds.includes(scope.id)) {
          continue;
        }
      } else if (appNames && appNames.length > 0) {
        // Fallback to appNames filter for backward compatibility
        if (!appNames.includes(scope.appName)) {
          continue;
        }
      }

      const launcher = this.launchers.get(scope.appName);
      if (!launcher) {
        const defs = await this.store.readAppDefinitions();
        const appDef = defs.find((d) => d.name === scope.appName);
        if (appDef?.openScript) {
          try {
            const scriptPath = path.isAbsolute(appDef.openScript)
              ? appDef.openScript
              : path.resolve(process.cwd(), appDef.openScript);
            const values = scope.values;
            this.logger.log(`Opening custom ${scope.appName} with values: ${values.join(', ')}`);
            await runScript(scriptPath, values);
            results.push({ app: scope.appName, scopeId: scope.id, status: 'opened' });
          } catch (err: any) {
            this.logger.error(`Failed to open custom ${scope.appName}: ${err.message}`);
            results.push({ app: scope.appName, scopeId: scope.id, status: 'error', error: err.message });
          }
        } else {
          results.push({ app: scope.appName, scopeId: scope.id, status: 'skipped', error: 'No launcher found' });
        }
        continue;
      }

      try {
        // Empty values = just open the app (launchers treat '' as "no target")
        const values = scope.values.length > 0 ? scope.values : [''];
        this.logger.log(`Opening ${scope.appName} with values: ${values.join(', ')}`);
        await launcher.open(values);
        results.push({ app: scope.appName, scopeId: scope.id, status: 'opened' });
      } catch (err: any) {
        this.logger.error(`Failed to open ${scope.appName}: ${err.message}`);
        results.push({ app: scope.appName, scopeId: scope.id, status: 'error', error: err.message });
      }
    }

    return { project: project.slug, results };
  }

  async killApps(appNames: string[]) {
    const results: { app: string; status: string; error?: string }[] = [];

    for (const appName of appNames) {
      const launcher = this.launchers.get(appName);
      if (!launcher) {
        const defs = await this.store.readAppDefinitions();
        const appDef = defs.find((d) => d.name === appName);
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
        await launcher.open(values.length > 0 ? values : ['']);
        return { success: true, output: `Launched ${appName} successfully`, error: '' };
      } catch (err: any) {
        return { success: false, output: '', error: err.message };
      }
    }

    const defs = await this.store.readAppDefinitions();
    const appDef = defs.find((d) => d.name === appName);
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
    const projects = await this.store.listProjects();
    const map: Record<string, string[]> = {};
    for (const project of projects) {
      for (const scope of project.scopes) {
        if (map[scope.appName]) continue;
        map[scope.appName] = scope.values;
      }
    }
    return map;
  }
}

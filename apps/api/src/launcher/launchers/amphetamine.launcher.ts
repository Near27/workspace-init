import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { runScript } from '../exec-utils';
import * as path from 'path';

/**
 * Manages Amphetamine (keep-awake) via AppleScript.
 * Ported from old amphetamine-6h.applescript.
 */
@Injectable()
export class AmphetamineLauncher implements AppLauncher {
  readonly name = 'amphetamine';
  private scriptsDir: string;

  constructor() {
    this.scriptsDir = path.join(__dirname, '..', '..', '..', 'scripts', 'apps', 'amphetamine');
  }

  async open(_values: string[]): Promise<void> {
    await runScript(path.join(this.scriptsDir, 'amphetamine.sh'));
  }

  async kill(): Promise<void> {
    await runScript(path.join(this.scriptsDir, 'kill-amphetamine.sh'));
  }
}

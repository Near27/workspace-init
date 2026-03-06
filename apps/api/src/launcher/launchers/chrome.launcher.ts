import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { runScript } from '../exec-utils';
import * as path from 'path';

/**
 * Opens Chrome with a specific profile via shell scripts.
 * Ported from old scripts: chrome-inter.sh, chrome-cb.sh, chrome-money.sh etc.
 * Each value is a script path (e.g. "chrome-inter.sh") or a profile directory name.
 */
@Injectable()
export class ChromeLauncher implements AppLauncher {
  readonly name = 'chrome';
  private scriptsDir: string;

  constructor() {
    this.scriptsDir = path.join(__dirname, '..', '..', '..', 'scripts', 'apps', 'chrome');
  }

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      // If value looks like a script name, run it from scripts dir
      if (value.endsWith('.sh')) {
        await runScript(path.join(this.scriptsDir, path.basename(value)));
      } else {
        // Treat as a profile directory name
        await runScript(path.join(this.scriptsDir, 'chrome-open.sh'), [value]);
      }
    }
  }

  async kill(): Promise<void> {
    await runScript(path.join(this.scriptsDir, 'kill-chrome.sh'));
  }
}

import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

/**
 * Opens JetBrains DataSpell with a project path.
 * Ported from old: open -na "DataSpell.app" $1
 */
@Injectable()
export class DataSpellLauncher implements AppLauncher {
  readonly name = 'dataspell';

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      await safeExec('open', ['-na', 'DataSpell.app', '--args', value]);
    }
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-f', 'DataSpell']);
  }
}

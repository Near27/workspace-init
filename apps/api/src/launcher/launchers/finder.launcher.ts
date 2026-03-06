import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

@Injectable()
export class FinderLauncher implements AppLauncher {
  readonly name = 'finder';

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      await safeExec('open', [value]);
    }
  }

  async kill(): Promise<void> {
    // Don't actually kill Finder — it always relaunches
  }
}

import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

/**
 * Opens Apple Notes to a specific note via callback URL.
 * Ported from old: open notes://x-callback-url/view?note={id}
 */
@Injectable()
export class AppleNotesLauncher implements AppLauncher {
  readonly name = 'applenotes';

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      const url = value
        ? `notes://x-callback-url/view?note=${value}`
        : 'notes://';
      await safeExec('open', [url]);
    }
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-x', 'Notes']);
  }
}

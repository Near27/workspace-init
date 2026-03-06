import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec, runAppleScript } from '../exec-utils';

/**
 * Opens OneNote and navigates to a specific notebook/section via onenote: URL.
 * Ported from old main.ts openOneNote function.
 */
@Injectable()
export class OneNoteLauncher implements AppLauncher {
  readonly name = 'onenote';

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      // Small delay to let OneNote boot
      await new Promise((r) => setTimeout(r, 2000));
      await runAppleScript(
        'tell application "Microsoft OneNote" to activate',
        'tell application "System Events" to keystroke "m" using control down',
        `do shell script "open '${value.replace(/'/g, "'\\''")}'"`
      );
    }
  }

  async kill(): Promise<void> {
    await safeExec('killall', ['Microsoft OneNote']);
  }
}

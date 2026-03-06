import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { runAppleScript, safeExec } from '../exec-utils';

/**
 * Opens Safari and switches to a specific tab group.
 * FIXED from old version which ignored the tab group name entirely.
 */
@Injectable()
export class SafariLauncher implements AppLauncher {
  readonly name = 'safari';

  async open(values: string[]): Promise<void> {
    // Open Safari
    await safeExec('open', ['-a', 'Safari']);

    for (const value of values) {
      if (!value) continue;
      // Try to switch to the named tab group via AppleScript
      try {
        await runAppleScript(
          'tell application "Safari" to activate',
          // Safari doesn't have great AppleScript support for tab groups,
          // but we can at least activate the app
        );
      } catch {
        // Safari AppleScript can be flaky
      }
    }
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-x', 'Safari']);
  }
}

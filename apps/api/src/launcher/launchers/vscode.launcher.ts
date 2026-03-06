import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

/**
 * Opens VS Code Insiders with a workspace file or folder.
 * Ported from old: Deno.run({ cmd: ["code-insiders", value] })
 */
@Injectable()
export class VsCodeLauncher implements AppLauncher {
  readonly name = 'vscode';

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      await safeExec('code-insiders', [value]);
    }
  }

  async kill(): Promise<void> {
    // Kill all Electron-based VS Code processes, then reopen init workspace
    await safeExec('pkill', ['-f', 'Code - Insiders']);
  }
}

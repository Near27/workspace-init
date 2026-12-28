import { Injectable, Logger } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

/**
 * Opens VS Code with a workspace file or folder.
 * Values: Path to .code-workspace file or folder. Empty value opens VS Code alone.
 * Requires `code` on PATH (VS Code: "Shell Command: Install 'code' command in PATH").
 */
@Injectable()
export class VsCodeLauncher implements AppLauncher {
  readonly name = 'vscode';
  private readonly logger = new Logger(VsCodeLauncher.name);

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) {
        // Just open VS Code without a workspace
        this.logger.log('Opening VS Code');
        await safeExec('code');
        continue;
      }
      this.logger.log(`Opening VS Code with: ${value}`);
      await safeExec('code', [value]);
    }
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-f', 'Visual Studio Code']);
  }
}

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';
import * as path from 'path';

/**
 * Opens iTerm2 terminal with a Python script via iTerm2's Python API.
 * Ported from old: Deno.run({ cmd: [iterm_python3_path, value] })
 */
@Injectable()
export class TerminalLauncher implements AppLauncher {
  readonly name = 'terminal';
  private pythonPath: string;

  constructor(private config: ConfigService) {
    this.pythonPath = this.config.get(
      'ITERM_PYTHON_PATH',
      path.join(
        process.env.HOME || '~',
        'Library/Application Support/iTerm2/iterm2env/versions/3.8.13/bin/python3',
      ),
    );
  }

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      if (!value) continue;
      await safeExec(this.pythonPath, [value], { timeout: 30000 });
    }
  }

  async kill(): Promise<void> {
    // Don't kill iTerm — too destructive
  }
}

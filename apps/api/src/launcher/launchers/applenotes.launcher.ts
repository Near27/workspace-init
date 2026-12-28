import { Injectable, Logger } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

/**
 * Opens Apple Notes to a specific note via callback URL.
 * Values can be either:
 *  - A full notes:// URL (e.g., notes://showNote?identifier=XXX)
 *  - A note ID (will be wrapped as notes://x-callback-url/view?note={id})
 */
@Injectable()
export class AppleNotesLauncher implements AppLauncher {
  readonly name = 'applenotes';
  private readonly logger = new Logger(AppleNotesLauncher.name);

  async open(values: string[]): Promise<void> {
    for (const value of values) {
      // If the value is already a full notes:// URL, use it directly
      // Otherwise, treat it as a note ID and construct the URL
      const url = value
        ? value.startsWith('notes://')
          ? value
          : `notes://x-callback-url/view?note=${value}`
        : 'notes://';
      this.logger.log(`Opening Apple Notes with URL: ${url}`);
      const { stdout, stderr } = await safeExec('open', [url]);
      if (stdout) this.logger.debug(`stdout: ${stdout}`);
      if (stderr) this.logger.debug(`stderr: ${stderr}`);
    }
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-x', 'Notes']);
  }
}

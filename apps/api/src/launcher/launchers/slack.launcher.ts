import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

@Injectable()
export class SlackLauncher implements AppLauncher {
  readonly name = 'slack';

  async open(_values: string[]): Promise<void> {
    await safeExec('open', ['-a', 'Slack']);
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-x', 'Slack']);
  }
}

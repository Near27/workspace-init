import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { safeExec } from '../exec-utils';

@Injectable()
export class PostmanLauncher implements AppLauncher {
  readonly name = 'postman';

  async open(_values: string[]): Promise<void> {
    await safeExec('open', ['-a', 'PostmanCanary']);
  }

  async kill(): Promise<void> {
    await safeExec('pkill', ['-x', 'PostmanCanary']);
  }
}

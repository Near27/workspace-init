import { Injectable } from '@nestjs/common';
import { AppLauncher } from './app-launcher.interface';
import { runScript } from '../exec-utils';
import * as path from 'path';

@Injectable()
export class VpnLauncher implements AppLauncher {
  readonly name = 'vpn';
  private scriptsDir: string;

  constructor() {
    this.scriptsDir = path.join(__dirname, '..', '..', '..', 'scripts', 'apps', 'vpn');
  }

  async open(_values: string[]): Promise<void> {
    await runScript(path.join(this.scriptsDir, 'vpn.sh'));
  }

  async kill(): Promise<void> {
    await runScript(path.join(this.scriptsDir, 'kill-vpn.sh'));
  }
}

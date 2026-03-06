export interface AppLauncher {
  readonly name: string;
  open(values: string[]): Promise<void>;
  kill(): Promise<void>;
}

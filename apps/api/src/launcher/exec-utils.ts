import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

/**
 * Safely execute a command. Uses execFile (not exec) to prevent shell injection.
 */
export async function safeExec(
  command: string,
  args: string[] = [],
  options?: { timeout?: number },
): Promise<{ stdout: string; stderr: string }> {
  try {
    return await execFileAsync(command, args, {
      timeout: options?.timeout ?? 15000,
      env: process.env,
    });
  } catch (err: any) {
    // Many macOS automation commands "fail" with exit code but still work
    return { stdout: err.stdout ?? '', stderr: err.stderr ?? err.message };
  }
}

/**
 * Run an osascript (AppleScript) inline.
 */
export async function runAppleScript(...lines: string[]): Promise<string> {
  const args: string[] = [];
  for (const line of lines) {
    args.push('-e', line);
  }
  const { stdout } = await safeExec('osascript', args, { timeout: 30000 });
  return stdout.trim();
}

/**
 * Run a shell script file.
 */
export async function runScript(
  scriptPath: string,
  args: string[] = [],
): Promise<string> {
  const { stdout } = await safeExec('/bin/bash', [scriptPath, ...args], { timeout: 30000 });
  return stdout.trim();
}

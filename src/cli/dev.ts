import { spawn, type ChildProcess } from 'node:child_process';
import { watch } from 'chokidar';
import { join } from 'node:path';

export async function dev(entry: string): Promise<void> {
  const entryPath = join(process.cwd(), entry);
  const cwd = process.cwd();

  console.log('  🔥 MCPX dev server starting...');
  console.log(`  📁 Watching: ${cwd}/src\n`);

  let child: ChildProcess | null = null;

  const start = () => {
    if (child) {
      child.kill();
    }
    child = spawn('node', ['--loader', 'ts-node/esm', entryPath], {
      stdio: 'inherit',
      cwd,
    });
  };

  start();

  const watcher = watch(join(cwd, 'src'), {
    ignored: /(^|[\/\\])\../,
    persistent: true,
  });

  watcher.on('change', (filePath: string) => {
    console.log(`  🔄 Changed: ${filePath}`);
    start();
  });

  child!.on('exit', () => { child = null; });
}

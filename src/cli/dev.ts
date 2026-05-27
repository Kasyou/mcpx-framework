import { spawn, type ChildProcess } from 'node:child_process';
import { watch } from 'chokidar';
import { join, relative } from 'node:path';

export async function dev(entry: string): Promise<void> {
  const cwd = process.cwd();
  const srcDir = join(cwd, 'src');

  // Derive output path: src/foo.ts → dist/foo.js
  const rel = relative(cwd, join(cwd, entry));
  const outFile = join(cwd, 'dist', rel.replace(/^src[\\/]/, '').replace(/\.ts$/, '.js'));

  console.log('  🔥 MCPX dev server starting...');
  console.log(`  📁 Watching: ${srcDir}`);
  console.log(`  🎯 Entry: ${rel} → ${relative(cwd, outFile)}\n`);

  let child: ChildProcess | null = null;

  const start = () => {
    if (child) {
      child.kill();
      child = null;
    }
    child = spawn('node', [outFile], { stdio: 'inherit', cwd });
    child.on('exit', () => { child = null; });
  };

  const build = (label?: string) => {
    if (label) console.log(`  🔄 ${label}`);
    const tsc = spawn('npx', ['tsc'], { stdio: 'pipe', cwd });

    let stderr = '';
    tsc.stderr?.on('data', (d: Buffer) => { stderr += d.toString(); });

    tsc.on('exit', (code) => {
      if (code === 0) {
        if (stderr) process.stderr.write(stderr);
        if (!label) console.log('  🚀 Server started\n');
        start();
      } else {
        process.stderr.write(stderr);
        console.error('  ❌ Build failed — waiting for changes...\n');
      }
    });
  };

  build();

  let timeout: ReturnType<typeof setTimeout> | null = null;

  watch(srcDir, {
    ignored: /(^|[\\/])\../,
    persistent: true,
  }).on('all', (_event, filePath: string) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => {
      build(relative(cwd, filePath));
    }, 200);
  });
}

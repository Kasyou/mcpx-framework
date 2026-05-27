import { execSync } from 'node:child_process';

export async function build(): Promise<void> {
  console.log('  📦 Building...');
  execSync('npx --no-install tsc', { stdio: 'inherit', cwd: process.cwd() });
  console.log('  ✅ Build complete. Output in dist/\n');
}

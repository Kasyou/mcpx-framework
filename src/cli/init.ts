import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export async function init(name: string, template: string): Promise<void> {
  const projectDir = join(process.cwd(), name);
  const templateDir = join(__dirname, '..', '..', 'templates', template);

  await mkdir(projectDir, { recursive: true });
  await cp(templateDir, projectDir, { recursive: true });

  // Rewrite package.json with project name
  const pkgPath = join(projectDir, 'package.json');
  const pkg = JSON.parse(await import('node:fs/promises').then(fs => fs.readFile(pkgPath, 'utf-8')));
  pkg.name = name;
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2));

  console.log(`\n  ✨ MCP server project created at ${projectDir}`);
  console.log(`\n  Next steps:`);
  console.log(`    cd ${name}`);
  console.log(`    npm install`);
  console.log(`    npx mcpx dev\n`);
}

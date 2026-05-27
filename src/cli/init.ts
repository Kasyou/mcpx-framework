import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, dirname, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export async function init(name: string, template: string): Promise<void> {
  const projectDir = resolve(process.cwd(), name);
  const pkgName = basename(projectDir);
  const templateDir = join(__dirname, '..', '..', 'templates', template);

  await mkdir(projectDir, { recursive: true });
  await cp(templateDir, projectDir, { recursive: true });

  const pkgPath = join(projectDir, 'package.json');
  const pkgContent = await readFile(pkgPath, 'utf-8');
  const pkg = JSON.parse(pkgContent);
  pkg.name = pkgName;
  await writeFile(pkgPath, JSON.stringify(pkg, null, 2));

  // Replace TEMPLATE_NAME in source files
  const srcIndex = join(projectDir, 'src', 'index.ts');
  let srcContent = await readFile(srcIndex, 'utf-8');
  srcContent = srcContent.replace(/TEMPLATE_NAME/g, pkgName);
  await writeFile(srcIndex, srcContent);

  console.log(`\n  ✨ MCP server project created at ${projectDir}`);
  console.log(`\n  Next steps:`);
  console.log(`    cd ${projectDir}`);
  console.log(`    npm install`);
  console.log(`    npx mcpx dev\n`);
}

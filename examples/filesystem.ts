import { mcpx } from 'mcpx-framework';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const server = mcpx({
  name: 'filesystem',
  version: '0.1.0',
  description: 'Read, write, and list files on the local filesystem',
});

const BASE_DIR = process.env.MCPX_FS_BASE || process.cwd();

server.tool({
  name: 'read_file',
  description: 'Read contents of a file',
  parameters: {
    path: { type: 'string', description: 'Relative file path' },
  },
  handler: async ({ path: filePath }) => {
    const fullPath = join(BASE_DIR, filePath);
    const content = await readFile(fullPath, 'utf-8');
    return content;
  },
});

server.tool({
  name: 'write_file',
  description: 'Write content to a file',
  parameters: {
    path: { type: 'string', description: 'Relative file path' },
    content: { type: 'string', description: 'File content to write' },
  },
  handler: async ({ path: filePath, content }) => {
    const fullPath = join(BASE_DIR, filePath);
    await writeFile(fullPath, content, 'utf-8');
    return `File written: ${filePath}`;
  },
});

server.tool({
  name: 'list_dir',
  description: 'List files in a directory',
  parameters: {
    path: { type: 'string', description: 'Relative directory path (use "." for current)' },
  },
  handler: async ({ path: dirPath = '.' }) => {
    const fullPath = join(BASE_DIR, dirPath);
    const entries = await readdir(fullPath, { withFileTypes: true });
    return entries.map(e => `${e.isDirectory() ? '📁' : '📄'} ${e.name}`);
  },
});

server.start();

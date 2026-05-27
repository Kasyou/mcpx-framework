#!/usr/bin/env node
import { Command } from 'commander';

const program = new Command()
  .name('mcpx')
  .description('Build MCP servers in minutes, not hours')
  .version('0.1.0');

program
  .command('init [name]')
  .description('Create a new MCP server project')
  .option('-t, --template <template>', 'Template to use', 'basic')
  .action(async (name, options) => {
    const { init } = await import('./init.js');
    await init(name || 'my-mcp', options.template);
  });

program
  .command('dev')
  .description('Start development mode with hot reload')
  .option('-e, --entry <entry>', 'Entry file', 'src/index.ts')
  .action(async (options) => {
    const { dev } = await import('./dev.js');
    await dev(options.entry);
  });

program
  .command('build')
  .description('Build for production')
  .action(async () => {
    const { build } = await import('./build.js');
    await build();
  });

program.parse();

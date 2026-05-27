import { mcpx } from 'mcpx-framework';

const server = mcpx({
  name: 'calculator',
  version: '0.1.0',
  description: 'A simple calculator MCP server — the minimal example',
});

server.tool({
  name: 'add',
  description: 'Add two numbers',
  parameters: {
    a: { type: 'number', description: 'First number' },
    b: { type: 'number', description: 'Second number' },
  },
  handler: async ({ a, b }) => `${a} + ${b} = ${a + b}`,
});

server.tool({
  name: 'multiply',
  description: 'Multiply two numbers',
  parameters: {
    a: { type: 'number', description: 'First number' },
    b: { type: 'number', description: 'Second number' },
  },
  handler: async ({ a, b }) => `${a} × ${b} = ${a * b}`,
});

server.start();

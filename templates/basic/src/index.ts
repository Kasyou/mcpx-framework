import { mcpx } from 'mcpx-framework';

const server = mcpx({
  name: 'TEMPLATE_NAME',
  version: '0.0.1',
});

server.tool({
  name: 'hello',
  description: 'Say hello to someone',
  parameters: {
    name: { type: 'string', description: 'Name to greet' },
  },
  handler: async ({ name }) => {
    return `Hello, ${name}!`;
  },
});

server.start();

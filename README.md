# MCPX

**Build MCP servers in minutes, not hours.** One TypeScript function = one MCP tool. Zero boilerplate.

> Next.js for MCP — a framework on top of the Model Context Protocol that prioritizes developer experience.

```bash
npm install mcpx-framework
```

## Why MCPX?

The official MCP SDK requires you to manage transports, handle JSON-RPC, and write repetitive boilerplate for every tool. MCPX reduces all of that to a single function per tool.

### Without MCPX (raw MCP SDK — ~40 lines)

```ts
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({ name: 'my-tools', version: '1.0.0' });

server.tool(
  'add',
  'Add two numbers',
  { a: z.number().describe('First number'), b: z.number().describe('Second number') },
  async ({ a, b }) => ({
    content: [{ type: 'text', text: `${a} + ${b} = ${a + b}` }],
  })
);

server.tool(
  'greet',
  'Greet someone',
  { name: z.string().describe('Name to greet') },
  async ({ name }) => ({
    content: [{ type: 'text', text: `Hello, ${name}!` }],
  })
);

const transport = new StdioServerTransport();
await server.connect(transport);
```

### With MCPX (~15 lines)

```ts
import { mcpx } from 'mcpx-framework';

const server = mcpx({ name: 'my-tools', version: '1.0.0' });

server
  .tool({
    name: 'add',
    description: 'Add two numbers',
    parameters: { a: { type: 'number' }, b: { type: 'number' } },
    handler: async ({ a, b }) => `${a} + ${b} = ${a + b}`,
  })
  .tool({
    name: 'greet',
    description: 'Greet someone',
    parameters: { name: { type: 'string' } },
    handler: async ({ name }) => `Hello, ${name}!`,
  });

server.start();
```

**70% less code. Zero protocol knowledge required. No Zod imports.**

## Quick Start

```bash
# Create a new MCP server project
npx mcpx init my-mcp
cd my-mcp
npm install

# Start developing with hot reload
npx mcpx dev
```

Your MCP server is now running. Add it to Claude:

```json
{
  "mcpServers": {
    "my-mcp": {
      "command": "node",
      "args": ["dist/index.js"],
      "cwd": "/path/to/my-mcp"
    }
  }
}
```

## Examples

### Calculator (minimal — 2 tools, 20 lines)

```ts
import { mcpx } from 'mcpx-framework';

const server = mcpx({ name: 'calculator', version: '0.1.0' });

server
  .tool({
    name: 'add',
    description: 'Add two numbers',
    parameters: { a: { type: 'number' }, b: { type: 'number' } },
    handler: async ({ a, b }) => `${a} + ${b} = ${a + b}`,
  })
  .tool({
    name: 'multiply',
    description: 'Multiply two numbers',
    parameters: { a: { type: 'number' }, b: { type: 'number' } },
    handler: async ({ a, b }) => `${a} × ${b} = ${a * b}`,
  });

server.start();
```

### GitHub API (2 tools, 40 lines)

Search repositories and get issues — see [examples/github.ts](examples/github.ts).

### Filesystem (3 tools, 50 lines)

Read, write, and list local files — see [examples/filesystem.ts](examples/filesystem.ts).

### Web Fetch (2 tools, 60 lines)

Fetch URLs and inspect HTTP headers — see [examples/web-fetch.ts](examples/web-fetch.ts).

## CLI

```bash
mcpx init [name]     # Scaffold a new MCP server
mcpx dev             # Hot-reload dev mode (watches src/, auto-restarts)
mcpx build           # Production build → dist/
```

## API

### `mcpx(options)`

Creates a new MCP server instance.

```ts
const server = mcpx({
  name: 'my-server',     // Required — displayed in Claude
  version: '1.0.0',      // Required — semver
  description: '...',    // Optional — shown in Claude's tool list
});
```

### `server.tool(definition)`

Register a tool. Returns the server instance for chaining.

```ts
server.tool({
  name: 'do_thing',              // Unique tool name (snake_case recommended)
  description: 'Does a thing',    // Shown to Claude — be specific
  parameters: {                    // Input schema
    input: {
      type: 'string',             // string | number | boolean | array | object
      description: 'The input',   // Optional — helps Claude understand
      required: false,            // Optional — defaults to true
    },
  },
  handler: async (params) => {    // Your logic here
    return 'done';                // Return string, object, or CallToolResult
  },
});
```

### `server.resource(definition)`

Register a resource (exposes data to Claude as contextual content).

```ts
server.resource({
  name: 'config',
  description: 'Application configuration',
  uri: 'config://app',           // Optional — auto-generated if omitted
  handler: async () => ({
    content: JSON.stringify(config),
    mimeType: 'application/json', // Optional — defaults to text/plain
  }),
});
```

### Return values

Handlers can return any of these:

| Return type | Result |
|---|---|
| `string` | Sent as text content |
| `object` / `array` | JSON-stringified (pretty-printed) |
| `{ content: [...] }` | Passed through as raw MCP content |

### `server.start()`

Starts the server via stdio transport (standard MCP). Call this once, at the end.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Kasyou/mcpx-framework&type=Date)](https://star-history.com/#Kasyou/mcpx-framework&Date)

## License

MIT

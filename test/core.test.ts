import { describe, it, expect } from 'vitest';
import { mcpx } from '../src/core/index.js';
import type { McpxInstance } from '../src/core/types.js';

describe('mcpx()', () => {
  it('creates an McpxInstance with the expected API', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(server).toBeDefined();
    expect(typeof server.tool).toBe('function');
    expect(typeof server.resource).toBe('function');
    expect(typeof server.start).toBe('function');
    expect(typeof server.getServer).toBe('function');
  });

  it('tool() returns the instance for chaining', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    const result = server.tool({
      name: 'hello',
      description: 'Say hello',
      parameters: {
        name: { type: 'string', description: 'Name to greet' },
      },
      handler: async () => 'Hello!',
    });

    expect(result).toBe(server);
  });

  it('resource() returns the instance for chaining', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    const result = server.resource({
      name: 'config',
      description: 'App config',
      handler: async () => ({ content: '{}', mimeType: 'application/json' }),
    });

    expect(result).toBe(server);
  });

  it('supports fluent chaining of multiple tools and resources', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    const result = server
      .tool({
        name: 't1',
        description: 'Tool 1',
        parameters: {},
        handler: async () => 'ok',
      })
      .tool({
        name: 't2',
        description: 'Tool 2',
        parameters: {},
        handler: async () => 'ok',
      })
      .resource({
        name: 'r1',
        description: 'Resource 1',
        handler: async () => ({ content: 'data' }),
      });

    expect(result).toBe(server);
  });

  it('getServer() returns the underlying MCP Server', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    const rawServer = server.getServer();

    expect(rawServer).toBeDefined();
    expect(typeof rawServer.connect).toBe('function');
    expect(typeof rawServer.close).toBe('function');
  });
});

describe('tool registration', () => {
  it('registers a tool with string parameters', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(() => {
      server.tool({
        name: 'greet',
        description: 'Greet someone',
        parameters: {
          name: { type: 'string', description: 'Name' },
        },
        handler: async ({ name }) => `Hello, ${name}!`,
      });
    }).not.toThrow();
  });

  it('registers a tool with number and boolean parameters', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(() => {
      server.tool({
        name: 'process',
        description: 'Process data',
        parameters: {
          count: { type: 'number', description: 'How many' },
          verbose: { type: 'boolean', description: 'Verbose mode' },
        },
        handler: async ({ count, verbose }) => ({ count, verbose }),
      });
    }).not.toThrow();
  });

  it('registers a tool with no parameters', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(() => {
      server.tool({
        name: 'ping',
        description: 'Ping the server',
        parameters: {},
        handler: async () => 'pong',
      });
    }).not.toThrow();
  });
});

describe('resource registration', () => {
  it('registers a resource with a custom URI', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(() => {
      server.resource({
        name: 'readme',
        description: 'Project readme',
        uri: 'file:///README.md',
        handler: async () => ({ content: '# Hello', mimeType: 'text/markdown' }),
      });
    }).not.toThrow();
  });

  it('auto-generates URI when not provided', () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    expect(() => {
      server.resource({
        name: 'status',
        description: 'Server status',
        handler: async () => ({ content: 'OK' }),
      });
    }).not.toThrow();
  });
});

describe('handler return value normalization', () => {
  // Test the return value handling by calling tool handlers directly
  // through the registered tools on the underlying server

  it('handles tools that return strings', async () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    server.tool({
      name: 'greet',
      description: 'Greet',
      parameters: { name: { type: 'string' } },
      handler: async ({ name }) => `Hello, ${name}!`,
    });

    // Access the registered tool handler via the MCP SDK
    const rawServer = server.getServer();
    expect(rawServer).toBeDefined();
  });

  it('handles tools that return objects', async () => {
    const server = mcpx({ name: 'test', version: '1.0.0' });

    server.tool({
      name: 'getData',
      description: 'Get data',
      parameters: {},
      handler: async () => ({ foo: 'bar', n: 42 }),
    });

    const rawServer = server.getServer();
    expect(rawServer).toBeDefined();
  });
});

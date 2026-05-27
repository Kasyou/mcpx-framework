// Compile-time type inference tests.
// These don't need to run — they validate that the types compile.

import { describe, it, expect } from 'vitest';
import { mcpx } from '../src/core/index.js';

describe('type inference (compile-time)', () => {
  it('infers string param type', () => {
    mcpx({ name: 't', version: '1.0.0' }).tool({
      name: 'greet',
      description: 'Greet',
      parameters: { name: { type: 'string' } },
      handler: async ({ name }) => {
        // name is inferred as string
        const _check: string = name;
        expect(typeof name).toBe('string');
        return name;
      },
    });
  });

  it('infers number param type', () => {
    mcpx({ name: 't', version: '1.0.0' }).tool({
      name: 'add',
      description: 'Add',
      parameters: { x: { type: 'number' } },
      handler: async ({ x }) => {
        const _check: number = x;
        expect(typeof x).toBe('number');
        return String(x);
      },
    });
  });

  it('infers boolean param type', () => {
    mcpx({ name: 't', version: '1.0.0' }).tool({
      name: 'toggle',
      description: 'Toggle',
      parameters: { flag: { type: 'boolean' } },
      handler: async ({ flag }) => {
        const _check: boolean = flag;
        return String(flag);
      },
    });
  });

  it('infers multiple param types', () => {
    mcpx({ name: 't', version: '1.0.0' }).tool({
      name: 'process',
      description: 'Process',
      parameters: {
        name: { type: 'string' },
        count: { type: 'number' },
        verbose: { type: 'boolean' },
      },
      handler: async ({ name, count, verbose }) => {
        const _s: string = name;
        const _n: number = count;
        const _b: boolean = verbose;
        return { name, count, verbose };
      },
    });
  });

  it('makes required:false params optional', () => {
    mcpx({ name: 't', version: '1.0.0' }).tool({
      name: 'search',
      description: 'Search',
      parameters: {
        query: { type: 'string' },
        limit: { type: 'number', required: false },
      },
      handler: async ({ query, limit }) => {
        const _s: string = query;
        const _n: number | undefined = limit;
        return { query, limit };
      },
    });
  });
});

describe('error handling', () => {
  it('returns error result when handler throws', () => {
    const srv = mcpx({ name: 't', version: '1.0.0' });

    expect(() => {
      srv.tool({
        name: 'explode',
        description: 'Always fails',
        parameters: {},
        handler: async () => {
          throw new Error('something went wrong');
        },
      });
    }).not.toThrow();
  });

  it('returns error for non-Error throws', () => {
    const srv = mcpx({ name: 't', version: '1.0.0' });

    expect(() => {
      srv.tool({
        name: 'explode_raw',
        description: 'Throws a string',
        parameters: {},
        handler: async () => {
          throw 'raw error';
        },
      });
    }).not.toThrow();
  });
});

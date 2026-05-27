import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import type { McpxInstance, McpxOptions, McpxTool, McpxResource, ToolParameter } from './types.js';

function toZodSchema(params: Record<string, ToolParameter>): Record<string, z.ZodTypeAny> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const [key, def] of Object.entries(params)) {
    let schema: z.ZodTypeAny;
    switch (def.type) {
      case 'string':
        schema = z.string();
        break;
      case 'number':
        schema = z.number();
        break;
      case 'boolean':
        schema = z.boolean();
        break;
      case 'array':
        schema = def.items ? z.array(toZodItem(def.items)) : z.array(z.unknown());
        break;
      case 'object':
        schema = z.record(z.string(), z.unknown());
        break;
      default:
        schema = z.unknown();
    }
    if (def.description) {
      schema = schema.describe(def.description);
    }
    shape[key] = def.required === false ? schema.optional() : schema;
  }
  return shape;
}

function toZodItem(def: ToolParameter): z.ZodTypeAny {
  switch (def.type) {
    case 'string':
      return z.string();
    case 'number':
      return z.number();
    case 'boolean':
      return z.boolean();
    default:
      return z.unknown();
  }
}

export function mcpx(options: McpxOptions): McpxInstance {
  const server = new McpServer({
    name: options.name,
    version: options.version,
  });

  const instance: McpxInstance = {
    tool<P extends Record<string, ToolParameter>>(def: McpxTool<P>): McpxInstance {
      const paramKeys = Object.keys(def.parameters);
      const zodSchema = paramKeys.length > 0 ? toZodSchema(def.parameters) : undefined;

      const callback = async (args: any) => {
        try {
          const result = await def.handler(args);
          if (typeof result === 'string') {
            return { content: [{ type: 'text' as const, text: result }] };
          }
          if (result && typeof result === 'object' && 'content' in result) {
            return result as CallToolResult;
          }
          return {
            content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
          };
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          return {
            isError: true,
            content: [{ type: 'text' as const, text: message }],
          };
        }
      };

      if (zodSchema) {
        server.tool(def.name, def.description, zodSchema, callback as any);
      } else {
        server.tool(def.name, def.description, callback as any);
      }

      return instance;
    },

    resource(def: McpxResource): McpxInstance {
      server.resource(def.name, def.uri || `mcpx://${def.name}`, async () => {
        const result = await def.handler();
        return { contents: [{ uri: def.uri || `mcpx://${def.name}`, mimeType: result.mimeType || 'text/plain', text: result.content }] };
      });
      return instance;
    },

    async start(): Promise<void> {
      const transport = new StdioServerTransport();
      await server.connect(transport);
    },

    getServer() {
      return server.server;
    },
  };

  return instance;
}

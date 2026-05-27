import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { McpxInstance, McpxOptions, McpxTool, McpxResource } from './types.js';

export function mcpx(options: McpxOptions): McpxInstance {
  const server = new McpServer({
    name: options.name,
    version: options.version,
  });

  const instance: McpxInstance = {
    tool(def: McpxTool): McpxInstance {
      server.tool(def.name, def.description, def.parameters, async (params) => {
        const result = await def.handler(params as any);
        if (typeof result === 'string') {
          return { content: [{ type: 'text', text: result }] };
        }
        if (result && typeof result === 'object' && 'content' in result) {
          return result as any;
        }
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      });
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
      return (server as any).server || server;
    },
  };

  return instance;
}

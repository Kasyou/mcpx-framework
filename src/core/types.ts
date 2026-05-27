import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

export interface McpxTool<P = Record<string, unknown>> {
  name: string;
  description: string;
  parameters: Record<string, ToolParameter>;
  handler: (params: P) => Promise<CallToolResult | string | Record<string, unknown>>;
}

export interface ToolParameter {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description?: string;
  required?: boolean;
  items?: ToolParameter;
}

export interface McpxResource {
  name: string;
  description: string;
  uri?: string;
  handler: () => Promise<{ content: string; mimeType?: string }>;
}

export interface McpxOptions {
  name: string;
  version: string;
  description?: string;
}

export interface McpxInstance {
  tool: (def: McpxTool) => McpxInstance;
  resource: (def: McpxResource) => McpxInstance;
  start: () => Promise<void>;
  getServer: () => Server;
}

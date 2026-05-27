import type { Server } from '@modelcontextprotocol/sdk/server/index.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

export interface ToolParameter {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  description?: string;
  required?: boolean;
  items?: ToolParameter;
}

// Map parameter type string → TypeScript type
type ParamType<T extends ToolParameter['type']> =
  T extends 'string' ? string :
  T extends 'number' ? number :
  T extends 'boolean' ? boolean :
  T extends 'array' ? unknown[] :
  T extends 'object' ? Record<string, unknown> :
  unknown;

// Infer handler params from a ToolParameter record.
// Parameters with required: false become optional.
type RequiredParamKeys<P extends Record<string, ToolParameter>> = {
  [K in keyof P]: P[K] extends { required: false } ? never : K;
}[keyof P];

type OptionalParamKeys<P extends Record<string, ToolParameter>> = {
  [K in keyof P]: P[K] extends { required: false } ? K : never;
}[keyof P];

export type InferToolParams<P extends Record<string, ToolParameter>> =
  { [K in RequiredParamKeys<P>]: ParamType<P[K]['type']> } &
  { [K in OptionalParamKeys<P>]?: ParamType<P[K]['type']> };

export type ToolHandlerResult = Promise<CallToolResult | string | Record<string, unknown> | unknown[]>;

export interface McpxTool<P extends Record<string, ToolParameter> = Record<string, ToolParameter>> {
  name: string;
  description: string;
  parameters: P;
  handler: (params: InferToolParams<P>) => ToolHandlerResult;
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
  tool<const P extends Record<string, ToolParameter>>(def: McpxTool<P>): McpxInstance;
  resource(def: McpxResource): McpxInstance;
  start(): Promise<void>;
  getServer(): Server;
}

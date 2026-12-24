# MCPX

**十分钟搭建 MCP 服务器，一行函数一个工具，零模板代码。**

> MCP 生态的 Next.js —— 在 Model Context Protocol 之上，将开发者体验放在首位的框架。

[English](README.md) | [中文](README_CN.md) | [日本語](README_JA.md)

```bash
npm install mcpx-framework
```

## 为什么用 MCPX？

官方 MCP SDK 需要你手动管理传输层、处理 JSON-RPC 协议、引入 Zod、为每个工具写大量重复代码。MCPX 把这一切浓缩为：**一个工具 = 一个函数**。

### 不用 MCPX（原生 MCP SDK — 42 行）

```ts
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({ name: 'my-server', version: '1.0.0' });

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

### 用 MCPX（17 行）

```ts
import { mcpx } from 'mcpx-framework';

const server = mcpx({ name: 'my-server', version: '1.0.0' });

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

**代码量减少 60%。不需要理解协议。不需要引入 Zod。完整的类型推断。**

## 快速开始

```bash
# 一行命令创建项目
npx mcpx init my-server
cd my-server
npm install

# 开发模式，热重载
npx mcpx dev
```

MCP 服务器已经跑起来了。接入 Claude：

```json
{
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["dist/index.js"],
      "cwd": "/path/to/my-server"
    }
  }
}
```

## 示例

| 示例 | 工具数 | 说明 |
|---|---|---|
| [Calculator](examples/calculator.ts) | 2 | `add`、`multiply` — 最简入门 |
| [Filesystem](examples/filesystem.ts) | 3 | `read_file`、`write_file`、`list_dir` |
| [GitHub](examples/github.ts) | 2 | `search_repos`、`get_issue` |
| [Web Fetch](examples/web-fetch.ts) | 2 | `fetch_url`、`fetch_headers` |

## CLI

```bash
mcpx init [name]     # 创建新项目
mcpx dev             # 开发模式（监听 src/ 自动重启）
mcpx build           # 生产构建 → dist/
```

## API

### `mcpx(options)`

创建一个 MCP 服务器实例。

```ts
const server = mcpx({
  name: 'my-server',     // 必填 — Claude 中显示的名称
  version: '1.0.0',      // 必填 — 语义化版本号
  description: '...',    // 可选 — Claude 工具列表中的描述
});
```

### `server.tool(definition)`

注册一个工具。返回实例本身，支持链式调用。

```ts
server.tool({
  name: 'do_thing',              // 唯一工具名（推荐 snake_case）
  description: '做什么事情',       // Claude 会读这个来决定何时调用
  parameters: {                    // 参数 schema
    input: {
      type: 'string',             // string | number | boolean | array | object
      description: '输入内容',     // 可选 — 帮助 Claude 理解参数含义
      required: false,            // 可选 — 默认为 true
    },
  },
  handler: async ({ input }) => {
    return '完成';                 // 返回 string | object | CallToolResult
  },
});
```

### `server.resource(definition)`

注册一个资源（向 Claude 暴露数据作为上下文）。

```ts
server.resource({
  name: 'config',
  description: '应用配置',
  uri: 'config://app',           // 可选 — 不填自动生成
  handler: async () => ({
    content: JSON.stringify(config),
    mimeType: 'application/json',
  }),
});
```

### 返回值

handler 可以返回以下任意类型：

| 返回类型 | 效果 |
|---|---|
| `string` | 直接作为文本返回 |
| `object` / `array` | JSON 格式化输出 |
| `{ content: [...] }` | 原生 MCP 内容，直接透传 |

handler 抛出异常时，框架自动捕获并返回标准 MCP 错误结果——不会静默崩溃。

### `server.start()`

通过 stdio 传输启动服务器。链式调用的最后一步。

## 故障排查

遇到问题？查看 [docs/troubleshooting_CN.md](docs/troubleshooting_CN.md)，了解 CLI、schema 校验、ESM、stdio 和 Windows 常见问题的解决方法。

## License

MIT

# MCPX

**MCP サーバーを数時間ではなく数分で構築。** TypeScript の関数 1 つが MCP ツール 1 つに対応します。定型的なコードは不要です。

> MCP 版の Next.js — Model Context Protocol の上に構築され、開発者体験を最優先したフレームワークです。

[English](README.md) | [中文](README_CN.md) | [日本語](README_JA.md)

```bash
npm install mcpx-framework
```

## なぜ MCPX なのか？

公式の MCP SDK では、トランスポートの管理、JSON-RPC の処理、Zod のインポート、そしてツールごとの反復的な定型コードが必要です。MCPX はこれらすべてを、ツール 1 つにつき関数 1 つにまとめます。

### MCPX を使わない場合（素の MCP SDK — 42 行）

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

### MCPX を使う場合（17 行）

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

**コード量 60% 削減。プロトコルの知識不要。Zod のインポート不要。型推論も完全対応。**

## クイックスタート

```bash
# 新しいプロジェクトを作成
npx mcpx init my-server
cd my-server
npm install

# ホットリロード付きの開発モード
npx mcpx dev
```

MCP サーバーの準備ができました。Claude に接続します:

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

## サンプル

| サンプル | ツール数 | 説明 |
|---|---|---|
| [Calculator](examples/calculator.ts) | 2 | `add`、`multiply` — 最小の入門サンプル |
| [Filesystem](examples/filesystem.ts) | 3 | `read_file`、`write_file`、`list_dir` |
| [GitHub](examples/github.ts) | 2 | `search_repos`、`get_issue` |
| [Web Fetch](examples/web-fetch.ts) | 2 | `fetch_url`、`fetch_headers` |

## CLI

```bash
mcpx init [name]     # 新しいプロジェクトを作成
mcpx dev             # ホットリロード付き開発モード（src/ を監視し自動再起動）
mcpx build           # 本番ビルド → dist/
```

## API

### `mcpx(options)`

新しい MCP サーバーインスタンスを作成します。

```ts
const server = mcpx({
  name: 'my-server',     // 必須 — Claude に表示される名前
  version: '1.0.0',      // 必須
  description: '...',    // 任意
});
```

### `server.tool(definition)`

ツールを登録します。インスタンスを返すのでチェーンできます。

```ts
server.tool({
  name: 'do_thing',              // snake_case を推奨
  description: 'Does a thing',    // 具体的に — Claude が読みます
  parameters: {
    input: {
      type: 'string',             // string | number | boolean | array | object
      description: 'The input',   // 任意
      required: false,            // 任意 — デフォルトは true
    },
  },
  handler: async ({ input }) => {
    return 'done';                // string | object | CallToolResult
  },
});
```

### `server.resource(definition)`

データをコンテキストコンテンツとして Claude に公開します。

```ts
server.resource({
  name: 'config',
  description: 'Application configuration',
  uri: 'config://app',           // 任意 — 省略時は自動生成
  handler: async () => ({
    content: JSON.stringify(config),
    mimeType: 'application/json',
  }),
});
```

### 戻り値

| 戻り値の型 | 結果 |
|---|---|
| `string` | テキストコンテンツとして送信 |
| `object` / `array` | JSON 文字列化（整形出力） |
| `{ content: [...] }` | 生の MCP コンテンツとしてそのまま渡す |

handler が例外をスローすると、エラーメッセージが自動的に MCP エラー結果として返されます — サイレントに失敗することはありません。

### `server.start()`

stdio トランスポートでサーバーを起動します。最後に一度だけ呼び出してください。

## トラブルシューティング

問題が発生した場合は、[docs/troubleshooting_JA.md](docs/troubleshooting_JA.md) に CLI、スキーマ検証、ESM、stdio、Windows のよくある問題と対処法をまとめています。

## ライセンス

MIT

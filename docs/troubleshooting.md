# Troubleshooting MCPX

Common fixes for `mcpx-framework` (Node.js >= 18, ESM, Zod 4, `@modelcontextprotocol/sdk` stdio transport).

[English](troubleshooting.md) | [中文](troubleshooting_CN.md) | [日本語](troubleshooting_JA.md)

## Quick checks

Run these from the project root:

```bash
node -v                 # must be >= 18
npm install
npm run typecheck       # framework repository only
npm run build
node dist/index.js      # should start and wait silently for stdio input; Ctrl+C to stop
```

- Generated projects have `npm run dev` (`mcpx dev`) and `npm run build` (`mcpx build`); the framework repository uses the scripts in `package.json`.
- No prompt after startup is not a hang: an MCP stdio server waits for JSON-RPC input on stdin.

## `mcpx` CLI

**`mcpx` is not found / `npx` cannot find the package**

- In a generated project, run `npm install` first so the local `mcpx-framework` bin is available, then run `npx mcpx <command>` or `npm run dev` / `npm run build`.
- In this repository: `npm install && npm run build`, then use `node dist/cli/index.js <command>` (or `npm link`). `mcpx --version` reports `0.1.0` in this release.

**`mcpx init` fails or uses the wrong template**

- Syntax: `mcpx init [name]`; the default name is `my-mcp`. `-t, --template <template>` defaults to `basic`.
- Only `templates/basic` is included. An unknown template fails while copying `templates/<template>` and may leave a partially created directory. Remove it and retry with `-t basic`.
- The generated package name is the basename of `resolve(process.cwd(), name)`.

**`mcpx build` fails**

- It runs `npx --no-install tsc` in the current directory. It needs a local `typescript` install (the template includes `^5.8.0`) and a valid `tsconfig.json`. Run `npm install` and run the command from the project root.
- For full compiler diagnostics, run `npx tsc --noEmit` or `npx tsc` directly.

**`mcpx dev` does not show errors or reload**

- It watches only `src/` with chokidar, ignores dotfiles/directories, and debounces changes for 200 ms. Changes to `package.json`, `tsconfig.json`, `examples/`, etc. do not trigger a rebuild or restart.
- The entry defaults to `src/index.ts`; override it with `-e, --entry <entry>`. Output maps `src/<path>.ts` to `dist/<path>.js`, so keep the entry under `src/` and ending in `.ts`.
- It compiles with `npx tsc`. On failure it prints `Build failed — waiting for changes...`. Only the build's stderr is forwarded; if diagnostics are missing, run `npx tsc --noEmit` manually.
- Fix the error and save a file under `src/`; the next successful build replaces the previous server process.
- On Windows, see the dedicated section below.

## Tool schema validation (Zod 4)

MCPX converts `parameters` into Zod schemas internally; you do not import Zod in your server. The MCP SDK validates arguments before calling the handler.

- **Required by default:** omitting `required` or setting it to `true` makes the parameter required. `required: false` adds `.optional()`.
- **Strict types, no coercion:** `string` maps to `z.string()`, `number` to `z.number()`, `boolean` to `z.boolean()`. Sending `"2"` for a `number` parameter fails validation.
- **Arrays:** `array` maps to `z.array(z.unknown())`; `items` is only mapped for `string`, `number`, and `boolean`. Nested array/object items fall back to `z.unknown()`.
- **Objects:** `object` maps to `z.record(z.string(), z.unknown())` (Zod 4's two-argument form). Keys are strings, and values are not shape-validated.
- **No parameters:** `parameters: {}` registers no input schema; do not expect argument validation or destructuring of handler arguments.
- **Validation error shape:** invalid arguments return a tool result with `isError: true` and text starting with `Input validation error: Invalid arguments for tool <name>: ...`. The handler is not called. Fix the caller's arguments or mark the parameter `required: false`.
- **Zod version:** the package depends on `zod ^4.0.0` (lockfile: 4.4.3). Do not downgrade to Zod 3 or mix incompatible Zod copies.
- **Handler errors:** exceptions thrown by a tool handler are caught by MCPX and returned as `isError: true` with `error.message` (or `String(error)`). Exceptions in `server.resource()` handlers are not wrapped by MCPX.

## MCP SDK and stdio

- `server.start()` uses `StdioServerTransport`. Only JSON-RPC may be written to stdout. A `console.log()` from server code can corrupt the protocol; use `console.error()` for logs.
- Client config: `command: "node"`, `args: ["dist/index.js"]`, `cwd: "<absolute project path>"`. Build first so `dist/index.js` exists.
- To test standalone, run `node dist/index.js`; it stays open waiting for stdin. Use Ctrl+C to stop. Startup errors go to stderr.
- Duplicate tool names throw `Tool <name> is already registered` during registration; keep tool names unique.
- Call `server.start()` once at the end. `getServer()` returns the underlying MCP SDK `Server` for advanced use.
- `description` in `mcpx()` options is accepted by TypeScript but is not passed to `McpServer` in this version; tool and resource descriptions are registered.
- The SDK dependency is `@modelcontextprotocol/sdk ^1.12.0` (lockfile: 1.29.0). Keep dependencies installed with `npm install`.

## ESM and imports

- The package requires Node.js >= 18, is `"type": "module"`, and exports only the `import` condition (no `require`). Use `import { mcpx } from 'mcpx-framework'`; CommonJS `require()` is not supported.
- The template uses `module: Node16` and `moduleResolution: Node16`. Relative imports in TypeScript must keep the `.js` extension even though the source file is `.ts`: `import { helper } from './helper.js'`. Otherwise TypeScript reports `TS2835`, or Node fails at runtime with `ERR_MODULE_NOT_FOUND`.
- `__dirname` and `__filename` do not exist in ESM. Use `fileURLToPath(import.meta.url)` plus `dirname()` (as the CLI does); on Windows this also avoids `/C:/...` path problems.
- Keep `"type": "module"` in the generated `package.json`; do not switch the project to CommonJS piecemeal.

## Windows paths and execution

- In MCP client JSON, escape backslashes (`"C:\\Users\\me\\my-server"`) or use forward slashes (`"C:/Users/me/my-server"`). Single backslashes such as `\t` or `\n` are JSON escapes and corrupt the path.
- Prefer an absolute `cwd`. If the client does not resolve `node` from `PATH`, use the full path to `node.exe`. `args` can stay `["dist/index.js"]` with `cwd` set, or use `["C:/Users/me/my-server/dist/index.js"]`.
- **`mcpx dev` on Windows:** `dev.ts` calls `spawn('npx', ['tsc'])` without a shell. Windows `npx` is normally `npx.cmd` / `npx.ps1`, so Node can fail with `Error: spawn npx ENOENT`. Use `mcpx build` (which runs through `execSync`) and restart `node dist/index.js` after changes, or run dev mode under WSL/Linux/macOS.
- **`mcpx build` on Windows:** it uses `execSync('npx --no-install tsc')`. If `npx` or `tsc` is missing, install dependencies and check `PATH`. `--no-install` means it will not download TypeScript.
- **`mcpx init` paths:** the target directory is `resolve(process.cwd(), name)`. Avoid shell/JSON-hostile characters, and note that names containing path separators create nested directories while the package name is the basename.

# MCPX 故障排查

`mcpx-framework` 常见问题的解决方法（Node.js >= 18、ESM、Zod 4、`@modelcontextprotocol/sdk` stdio 传输）。

[English](troubleshooting.md) | [中文](troubleshooting_CN.md) | [日本語](troubleshooting_JA.md)

## 快速检查

在项目根目录运行：

```bash
node -v                 # 必须 >= 18
npm install
npm run typecheck       # 仅框架仓库
npm run build
node dist/index.js      # 应启动并静默等待 stdio 输入；按 Ctrl+C 停止
```

- 生成的项目提供 `npm run dev`（`mcpx dev`）和 `npm run build`（`mcpx build`）；框架仓库使用自己的 `package.json` 脚本。
- 启动后没有提示符不是卡死：MCP stdio 服务器正在等待 stdin 上的 JSON-RPC 输入。

## `mcpx` CLI

**找不到 `mcpx` 命令 / `npx` 找不到包**

- 在生成的项目中先运行 `npm install`，让本地 `mcpx-framework` 的 bin 可用，再运行 `npx mcpx <command>` 或 `npm run dev` / `npm run build`。
- 在本仓库中：先运行 `npm install && npm run build`，然后使用 `node dist/cli/index.js <command>`（或 `npm link`）。当前版本的 `mcpx --version` 输出 `0.1.0`。

**`mcpx init` 失败或模板不对**

- 语法：`mcpx init [name]`，默认名称是 `my-mcp`。`-t, --template <template>` 默认为 `basic`。
- 仓库只包含 `templates/basic`。未知模板会在复制 `templates/<template>` 时失败，并可能留下创建到一半的目录。删除该目录后用 `-t basic` 重试。
- 生成的包名是 `resolve(process.cwd(), name)` 的 basename。

**`mcpx build` 失败**

- 它在当前目录运行 `npx --no-install tsc`，需要本地已安装 `typescript`（模板包含 `^5.8.0`）以及有效的 `tsconfig.json`。先运行 `npm install`，并在项目根目录执行命令。
- 要查看完整编译诊断，直接运行 `npx tsc --noEmit` 或 `npx tsc`。

**`mcpx dev` 不显示错误或不重载**

- 它只用 chokidar 监听 `src/`，忽略隐藏文件和目录，并对变更做 200 ms 防抖。修改 `package.json`、`tsconfig.json`、`examples/` 等不会触发重新构建或重启。
- 入口默认为 `src/index.ts`，可用 `-e, --entry <entry>` 覆盖。输出路径把 `src/<path>.ts` 映射到 `dist/<path>.js`，因此入口要放在 `src/` 下并以 `.ts` 结尾。
- 它通过 `npx tsc` 编译。失败时输出 `Build failed — waiting for changes...`。由于只转发构建的 stderr，如果缺少诊断信息，请手动运行 `npx tsc --noEmit`。
- 修复错误并保存 `src/` 下的文件；下一次构建成功后，旧服务器进程会被替换。
- Windows 上的问题见下方专门章节。

## 工具 schema 校验（Zod 4）

MCPX 在内部把 `parameters` 转换为 Zod schema，你不需要在服务器中导入 Zod。MCP SDK 会在调用 handler 之前校验参数。

- **默认必填：** 省略 `required` 或设为 `true` 表示必填。`required: false` 会添加 `.optional()`。
- **类型严格、不做转换：** `string` 映射为 `z.string()`，`number` 映射为 `z.number()`，`boolean` 映射为 `z.boolean()`。给 `number` 参数传 `"2"` 会校验失败。
- **数组：** `array` 映射为 `z.array(z.unknown())`；只有 `items` 为 `string`、`number`、`boolean` 时才会映射 item schema。嵌套的数组/对象 item 会退化为 `z.unknown()`。
- **对象：** `object` 映射为 `z.record(z.string(), z.unknown())`（Zod 4 的双参数形式）。键为字符串，值不做结构校验。
- **无参数：** `parameters: {}` 不会注册输入 schema；不要指望参数校验或对 handler 参数做解构。
- **校验错误形态：** 参数不合法时返回 `isError: true` 的工具结果，文本以 `Input validation error: Invalid arguments for tool <name>: ...` 开头，handler 不会被调用。修正调用方参数或把参数标为 `required: false`。
- **Zod 版本：** 包依赖 `zod ^4.0.0`（lockfile 为 4.4.3）。不要把 zod 降级到 3，也不要混用不兼容的 Zod 副本。
- **Handler 异常：** MCPX 会捕获工具 handler 抛出的异常，并返回 `isError: true`，文本为 `error.message`（或 `String(error)`）。`server.resource()` handler 中的异常不会被 MCPX 包装。

## MCP SDK 与 stdio

- `server.start()` 使用 `StdioServerTransport`。stdout 上只能输出 JSON-RPC；服务器代码里的 `console.log()` 会破坏协议，请用 `console.error()` 记录日志。
- 客户端配置：`command: "node"`、`args: ["dist/index.js"]`、`cwd: "<项目绝对路径>"`。先构建，确保 `dist/index.js` 存在。
- 单独测试时运行 `node dist/index.js`，它会保持打开并等待 stdin。按 Ctrl+C 停止。启动错误输出到 stderr。
- 工具名重复会在注册时抛出 `Tool <name> is already registered`；请保证名称唯一。
- `server.start()` 应在最后调用一次。`getServer()` 返回底层 MCP SDK `Server`，供高级用法使用。
- 当前版本中 `mcpx()` 的 `description` 选项会被 TypeScript 接受，但不会传给 `McpServer`；工具和资源的 description 会正常注册。
- SDK 依赖为 `@modelcontextprotocol/sdk ^1.12.0`（lockfile 为 1.29.0）。请通过 `npm install` 保持依赖已安装。

## ESM 与导入

- 包要求 Node.js >= 18，使用 `"type": "module"`，并且 `exports` 只提供 `import` 条件（没有 `require`）。请使用 `import { mcpx } from 'mcpx-framework'`；不支持 CommonJS `require()`。
- 模板使用 `module: Node16` 和 `moduleResolution: Node16`。TypeScript 中的相对导入必须保留 `.js` 扩展名，即使源文件是 `.ts`：`import { helper } from './helper.js'`。否则 TypeScript 会报 `TS2835`，或者 Node 在运行时报 `ERR_MODULE_NOT_FOUND`。
- ESM 中不存在 `__dirname` 和 `__filename`。请使用 `fileURLToPath(import.meta.url)` 加 `dirname()`（CLI 就是这么做的）；在 Windows 上这也能避免 `/C:/...` 路径问题。
- 保留生成项目 `package.json` 中的 `"type": "module"`；不要零散地把项目改成 CommonJS。

## Windows 路径与执行

- MCP 客户端 JSON 中的反斜杠必须转义（`"C:\\Users\\me\\my-server"`），或者使用正斜杠（`"C:/Users/me/my-server"`）。单个反斜杠如 `\t`、`\n` 是 JSON 转义，会破坏路径。
- 优先使用绝对路径的 `cwd`。如果客户端无法从 `PATH` 解析 `node`，请填写 `node.exe` 的完整路径。设置 `cwd` 时 `args` 可保持 `["dist/index.js"]`，也可以写成 `["C:/Users/me/my-server/dist/index.js"]`。
- **Windows 上的 `mcpx dev`：** `dev.ts` 直接调用 `spawn('npx', ['tsc'])`，没有启用 shell。Windows 的 `npx` 通常是 `npx.cmd` / `npx.ps1`，因此 Node 可能报 `Error: spawn npx ENOENT`。可改用 `mcpx build`（通过 `execSync` 执行），修改后手动重启 `node dist/index.js`；或者在 WSL/Linux/macOS 下运行开发模式。
- **Windows 上的 `mcpx build`：** 它使用 `execSync('npx --no-install tsc')`。如果找不到 `npx` 或 `tsc`，请安装依赖并检查 `PATH`。`--no-install` 表示不会自动下载 TypeScript。
- **`mcpx init` 路径：** 目标目录是 `resolve(process.cwd(), name)`。避免使用 shell/JSON 难以处理的字符；名称包含路径分隔符时会创建嵌套目录，而包名取 basename。

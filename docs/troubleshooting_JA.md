# MCPX トラブルシューティング

`mcpx-framework` のよくある問題と対処法です（Node.js >= 18、ESM、Zod 4、`@modelcontextprotocol/sdk` の stdio トランスポート）。

[English](troubleshooting.md) | [中文](troubleshooting_CN.md) | [日本語](troubleshooting_JA.md)

## クイックチェック

プロジェクトのルートで実行します:

```bash
node -v                 # 18 以上が必要
npm install
npm run typecheck       # フレームワークのリポジトリのみ
npm run build
node dist/index.js      # stdio 入力を待って静かに起動するはず。Ctrl+C で停止
```

- `mcpx` で生成したプロジェクトには `npm run dev`（`mcpx dev`）と `npm run build`（`mcpx build`）があります。フレームワークのリポジトリでは `package.json` のスクリプトを使います。
- 起動後にプロンプトが出なくても停止していません。MCP の stdio サーバーは stdin からの JSON-RPC 入力を待っています。

## `mcpx` CLI

**`mcpx` が見つからない / `npx` がパッケージを見つけられない**

- 生成したプロジェクトでは、まず `npm install` を実行してローカルの `mcpx-framework` の bin を使えるようにし、そのあと `npx mcpx <command>` または `npm run dev` / `npm run build` を実行します。
- このリポジトリでは `npm install && npm run build` のあと、`node dist/cli/index.js <command>` を使います（または `npm link`）。このリリースの `mcpx --version` は `0.1.0` を出力します。

**`mcpx init` が失敗する / テンプレートが違う**

- 構文は `mcpx init [name]` です。名前を省略した場合のデフォルトは `my-mcp` です。`-t, --template <template>` のデフォルトは `basic` です。
- 同梱されているテンプレートは `templates/basic` のみです。不明なテンプレートを指定すると `templates/<template>` のコピー時に失敗し、途中まで作成されたディレクトリが残ることがあります。削除してから `-t basic` で再実行してください。
- 生成されるパッケージ名は `resolve(process.cwd(), name)` の basename です。

**`mcpx build` が失敗する**

- カレントディレクトリで `npx --no-install tsc` を実行します。ローカルに `typescript` がインストールされていること（テンプレートには `^5.8.0` が含まれます）と、有効な `tsconfig.json` が必要です。先に `npm install` を実行し、プロジェクトのルートからコマンドを実行してください。
- コンパイラの診断をすべて確認するには、`npx tsc --noEmit` または `npx tsc` を直接実行します。

**`mcpx dev` でエラーが表示されない / リロードされない**

- chokidar で監視するのは `src/` のみで、隠しファイル・ディレクトリは無視され、変更は 200 ms でデバウンスされます。`package.json`、`tsconfig.json`、`examples/` などを変更しても再ビルドや再起動は行われません。
- エントリのデフォルトは `src/index.ts` です。`-e, --entry <entry>` で変更できます。出力先は `src/<path>.ts` から `dist/<path>.js` への対応になるため、エントリは `src/` の下に置き、拡張子を `.ts` にしてください。
- ビルドには `npx tsc` を使用します。失敗すると `Build failed — waiting for changes...` と表示されます。転送されるのはビルドの stderr のみなので、診断が出ない場合は手動で `npx tsc --noEmit` を実行してください。
- エラーを修正して `src/` 配下のファイルを保存すると、次のビルド成功時に以前のサーバープロセスが置き換えられます。
- Windows の場合は、下の専用セクションを参照してください。

## ツールスキーマ検証（Zod 4）

MCPX は内部で `parameters` を Zod スキーマに変換するため、サーバー側で Zod をインポートする必要はありません。MCP SDK が handler を呼び出す前に引数を検証します。

- **デフォルトは必須:** `required` を省略するか `true` にすると必須になります。`required: false` で `.optional()` が付きます。
- **厳密な型、変換なし:** `string` は `z.string()`、`number` は `z.number()`、`boolean` は `z.boolean()` にマップされます。`number` パラメータに `"2"` を渡すと検証に失敗します。
- **配列:** `array` は `z.array(z.unknown())` にマップされます。`items` がスキーマに反映されるのは `string`、`number`、`boolean` の場合のみです。ネストした配列・オブジェクトの item は `z.unknown()` になります。
- **オブジェクト:** `object` は `z.record(z.string(), z.unknown())`（Zod 4 の 2 引数形式）にマップされます。キーは文字列で、値の構造は検証されません。
- **パラメータなし:** `parameters: {}` では入力スキーマが登録されません。引数の検証や handler 引数の分割代入は期待しないでください。
- **検証エラーの形式:** 引数が不正な場合は `isError: true` のツール結果が返り、テキストは `Input validation error: Invalid arguments for tool <name>: ...` で始まります。handler は呼び出されません。呼び出し側の引数を修正するか、パラメータを `required: false` にしてください。
- **Zod のバージョン:** パッケージは `zod ^4.0.0` に依存しています（lockfile では 4.4.3）。Zod 3 にダウングレードしたり、互換性のない Zod のコピーを混在させたりしないでください。
- **Handler の例外:** ツール handler がスローした例外は MCPX が捕捉し、`isError: true` と `error.message`（または `String(error)`）で返します。`server.resource()` の handler 内の例外は MCPX ではラップされません。

## MCP SDK と stdio

- `server.start()` は `StdioServerTransport` を使用します。stdout に書き出してよいのは JSON-RPC のみです。サーバーコードの `console.log()` はプロトコルを壊す可能性があるため、ログには `console.error()` を使ってください。
- クライアント設定: `command: "node"`、`args: ["dist/index.js"]`、`cwd: "<プロジェクトの絶対パス>"`。先にビルドして `dist/index.js` を存在させてください。
- 単体でテストするには `node dist/index.js` を実行します。stdin を待って開いたままになります。Ctrl+C で停止します。起動時のエラーは stderr に出ます。
- ツール名が重複すると、登録時に `Tool <name> is already registered` がスローされます。ツール名は一意にしてください。
- `server.start()` は最後に 1 回だけ呼び出してください。`getServer()` は高度な用途向けに、基盤となる MCP SDK の `Server` を返します。
- このバージョンでは `mcpx()` の `description` オプションは TypeScript 上は受け付けられますが、`McpServer` には渡されません。ツールとリソースの description は登録されます。
- SDK の依存は `@modelcontextprotocol/sdk ^1.12.0` です（lockfile では 1.29.0）。`npm install` で依存関係をインストールした状態に保ってください。

## ESM とインポート

- このパッケージは Node.js >= 18 が必要で、`"type": "module"` を使用し、`exports` には `import` 条件のみがあります（`require` はありません）。`import { mcpx } from 'mcpx-framework'` を使用してください。CommonJS の `require()` はサポートされません。
- テンプレートは `module: Node16` と `moduleResolution: Node16` を使用します。TypeScript の相対インポートは、ソースファイルが `.ts` でも `.js` 拡張子を残す必要があります: `import { helper } from './helper.js'`。そうしないと TypeScript が `TS2835` を報告するか、Node の実行時に `ERR_MODULE_NOT_FOUND` になります。
- ESM には `__dirname` と `__filename` がありません。`fileURLToPath(import.meta.url)` と `dirname()` を使ってください（CLI もこの方法を使っています）。Windows では `/C:/...` のようなパスの問題も避けられます。
- 生成した `package.json` の `"type": "module"` は維持してください。プロジェクトの一部だけを CommonJS に切り替えないでください。

## Windows のパスと実行

- MCP クライアントの JSON では、バックスラッシュをエスケープする（`"C:\\Users\\me\\my-server"`）か、スラッシュを使います（`"C:/Users/me/my-server"`）。`\t` や `\n` のような単一のバックスラッシュは JSON のエスケープとして解釈され、パスが壊れます。
- `cwd` には絶対パスを指定してください。クライアントが `PATH` から `node` を解決できない場合は、`node.exe` のフルパスを指定します。`cwd` を設定する場合は `args` を `["dist/index.js"]` のままにできます。絶対パスなら `["C:/Users/me/my-server/dist/index.js"]` とします。
- **Windows の `mcpx dev`:** `dev.ts` は shell を使わずに `spawn('npx', ['tsc'])` を呼び出します。Windows の `npx` は通常 `npx.cmd` / `npx.ps1` なので、Node が `Error: spawn npx ENOENT` で失敗することがあります。`mcpx build`（`execSync` 経由で実行）を使い、変更後に `node dist/index.js` を手動で再起動してください。または WSL/Linux/macOS で開発モードを実行してください。
- **Windows の `mcpx build`:** `execSync('npx --no-install tsc')` を使用します。`npx` や `tsc` が見つからない場合は、依存関係をインストールして `PATH` を確認してください。`--no-install` は TypeScript を自動ダウンロードしないことを意味します。
- **`mcpx init` のパス:** 対象ディレクトリは `resolve(process.cwd(), name)` です。shell や JSON で扱いにくい文字は避けてください。名前にパス区切り文字が含まれる場合はネストしたディレクトリが作成され、パッケージ名は basename になります。

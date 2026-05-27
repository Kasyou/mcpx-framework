# MCPX Design Spec

**Date**: 2026-05-27
**Status**: Approved
**Goal**: 1000+ GitHub stars, pure influence play

## Overview

MCPX is a TypeScript framework that makes building MCP (Model Context Protocol)
servers dead simple. One TypeScript function = one MCP tool. Zero JSON-RPC
boilerplate, zero protocol knowledge required.

**Tagline**: Build MCP servers in minutes, not hours.

**Positioning**: Next.js for MCP — a framework layer on top of the raw protocol
that prioritizes developer experience.

## Why This Works

1. MCP is the fastest-growing integration standard in the AI ecosystem
2. Current MCP SDK requires understanding JSON-RPC, transports, tool registration
3. A 10x simpler API = viral potential among developers
4. Timing: MCP ecosystem is in its "Express.js moment" — the framework that
   wins developer hearts now becomes the default

## Architecture

```
mcpx (single npm package)
├── Core: mcpx() factory, tool/resource registration
├── CLI: init, dev, build commands
├── Transports: stdio (default), HTTP (future)
├── Templates: basic project scaffold
└── Examples: 4 reference MCP servers
```

### Core API Design

```typescript
import { mcpx } from 'mcpx';

const server = mcpx({ name: 'my-mcp', version: '1.0.0' });

server.tool({
  name: 'greet',
  description: 'Greet someone',
  parameters: { name: { type: 'string' } },
  handler: async ({ name }) => `Hello, ${name}!`,
});

server.start(); // Connects via stdio automatically
```

### CLI Design

- `mcpx init [name]` — Scaffold new project from template
- `mcpx dev` — Hot-reload development mode
- `mcpx build` — Production build via tsc

### Return Value Handling

Handlers can return:
- A string → sent as text content
- An object → JSON-stringified
- A CallToolResult → passed through directly

## Bundled Examples

1. **calculator** — Minimal 2-tool example
2. **filesystem** — Read/write/list local files
3. **github** — Search repos, get issues
4. **web-fetch** — Fetch URLs, return markdown

## Launch Strategy

### Assets
- 15-second terminal GIF: "From zero to running MCP in 15 seconds"
- Code comparison table: Raw MCP SDK vs MCPX
- One-liner install: `npm install mcpx`

### Channels
1. Show HN: "Build MCP servers with 10 lines of code"
2. r/programming, r/LocalLLaMA
3. Twitter (AI dev community)
4. Chinese: 掘金, 知乎

### Success Metrics
- Week 1: 100 stars (launch day traffic)
- Week 2: 300 stars (community sharing)
- Month 2: 1000+ stars (organic growth + word of mouth)

## MVP Scope (Week 1-2)

- [x] Core framework (mcpx factory, tool/resource registration)
- [x] stdio transport
- [x] CLI: init, dev, build
- [x] Basic project template
- [x] 3 example MCPs
- [ ] npm publish ready
- [ ] README with GIF and comparison table
- [ ] All 4 platforms launched simultaneously

## Out of Scope (v2+)

- HTTP/SSE transport
- MCP registry / marketplace
- Auth middleware
- Resource templates
- Prompt helpers
- Plugin system

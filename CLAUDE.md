# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# First-time setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (Turbopack)
npm run dev

# Build for production
npm run build

# Lint
npm lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/lib/__tests__/file-system.test.ts
```

Reset the database:
```bash
npm run db:reset
```

Set `ANTHROPIC_API_KEY` in `.env` to use Claude for generation. Without it, the app uses a `MockLanguageModel` that returns static component code.

## Architecture

### AI Generation Pipeline

The core flow is:
1. User sends a message in `ChatInterface`
2. `ChatContext` (`src/lib/contexts/chat-context.tsx`) wraps Vercel AI SDK's `useChat` and sends requests to `/api/chat` along with the serialized virtual file system
3. `/api/chat/route.ts` streams a response from Claude (or mock) using two tools: `str_replace_editor` and `file_manager`
4. Tool calls are intercepted client-side via `onToolCall` → `handleToolCall` in `FileSystemContext`, which applies changes to the in-memory VFS
5. `PreviewFrame` watches for VFS changes and re-renders the iframe using `createPreviewHTML` from `jsx-transformer`

### Virtual File System (VFS)

`src/lib/file-system.ts` — `VirtualFileSystem` class — is the central data structure. Files never touch disk; they live in memory as a `Map<string, FileNode>`. The VFS is serialized to JSON and sent with every chat request, and the AI's tool calls modify it.

Two AI tools operate on the VFS:
- `str_replace_editor` (`src/lib/tools/str-replace.ts`) — view, create, str_replace, insert commands
- `file_manager` (`src/lib/tools/file-manager.ts`) — rename, delete, list operations

### Preview

`src/lib/transform/jsx-transformer.ts` compiles JSX/TSX files in the VFS (using `@babel/standalone`) into blob URLs, builds an import map, and injects everything into an `<iframe srcdoc>`. The entry point is `/App.jsx` or `/App.tsx` by default.

### Auth & Persistence

- JWT-based session stored in an httpOnly cookie (`src/lib/auth.ts`). Uses `jose`. Secret from `JWT_SECRET` env var (falls back to a dev default).
- SQLite via Prisma (`prisma/schema.prisma`). Two models: `User` and `Project`. The Prisma client is generated to `src/generated/prisma/`.
- Anonymous users can work without logging in; their state is tracked in `src/lib/anon-work-tracker.ts`. Authenticated users get projects persisted to the DB after each AI response.
- Project route: `src/app/[projectId]/page.tsx`

### React Contexts

Two contexts wrap the app:
- `FileSystemContext` — owns the `VirtualFileSystem` instance, exposes `handleToolCall`, `getAllFiles`, `refreshTrigger`
- `ChatContext` — owns the Vercel AI SDK `useChat` hook, passes VFS state as body on each request

### Model Selection

`src/lib/provider.ts` — `getLanguageModel()` returns `anthropic("claude-haiku-4-5")` when `ANTHROPIC_API_KEY` is set, otherwise a `MockLanguageModel`. The mock produces deterministic multi-step tool calls for testing/demo purposes.

### Tests

Tests live alongside source in `__tests__/` subdirectories. Uses Vitest + jsdom + React Testing Library. Run with `npm test`.

---
name: contexter-scripts
description: Authoring and debugging executable Contexter TypeScript scripts (.script.ts) that run in the sandboxed QuickJS runtime with workspace and MCP tools.
---

# Contexter Scripts (`.script.ts`)

A `.script.ts` file is a valid TypeScript program that runs in Contexter's
sandboxed QuickJS runtime (`@ai-sdk/code-mode`). There is no network access,
host filesystem, Node APIs, or `import`/`require`; every external action goes
through the injected `tools` object.

## File structure

```ts
/**
 * @title Weekly model report
 * @description Lists top reasoning models under a credit budget and saves a summary.
 */

export const input = {
  maxCredits: {
    type: "number",
    default: 20,
    description: "Maximum input credits per 1M tokens",
  },
};

export default async function run(input: { maxCredits: number }, tools: Tools) {
  const { stdout } = await tools.sh({
    cmd: `xan filter 'reasoning eq "true" and input_credits_per_1m le ${input.maxCredits}' /models/models.csv | xan sort -s intelligence -N -R | xan select id,intelligence,input_credits_per_1m | xan head -n 10`,
  });
  console.log("Filtered models");
  return stdout;
}
```

## Conventions

- **Metadata**: put `@title`, `@description`, and optionally `@tool` (to expose the script as a callable `script_<slug>` tool in this place's chats) in the leading JSDoc block.
- **Inputs** *(optional)*: `export const input = { name: { type: "string" | "number" | "boolean", default?, description?, required?, options? } }` generates a Run form in the editor, defaults for `/run`, and JSON Schema for `@tool`. Keep `export const input` a plain static object literal (no runtime expressions).
- **Entry point**: `export default async function run(input, tools: Tools)`. Always `await` every `tools.*(...)` call (or `Promise.all([...])`) before returning — detached tool promises fail the run.
- **Logging & return value**: `console.log` / `console.warn` / `console.error` appear in the Console section; the return value (any JSON-serializable value) appears as the script's Result.
- **Running from chat**: Users can run any saved script directly without chat LLM tokens via `/run <script-name> [json-input]`, or let the chat model invoke scripts marked `@tool`.

## Available tools

Every script in a place receives:

- **Workspace**:
  - `tools.fs_list({ path })` → `{ name, path, dir }[]`
  - `tools.fs_read({ path })` → plain text string
  - `tools.fs_exists({ path })` → `boolean`
  - `tools.fs_write({ path, content })` → `{ path, length }`
  - `tools.fs_append({ path, content })` → `{ path, length }`
  - `tools.search({ query, ... })` → workspace + knowledge database hits
  - `tools.sh({ cmd, stdin? })` → `{ exitCode, stdout, stderr }` (`xan`, `jq`, `grep`, `sort`, `convert`, `drawing`, `mcp`, …)
  - `tools.llm({ prompt, system?, model?, schema? })` → `{ text, object?, model }` (billed LLM / structured-JSON step using Contexter credits; defaults to this place's chat model)
- **Place tools**: enabled built-in toolkits (web search, HTTP fetch, …) and enabled MCP servers for this place (check the editor's **API** tab for exact names and TypeScript signatures).
- **Approvals**: calling a mutating MCP tool pauses the script and asks the user to allow or deny before resuming.

## Limits & pitfalls

- Wall clock: 2 minutes; CPU: 10 seconds; max 500 tool calls; 1 MB per tool output; 256 KB return value.
- Do not use `import`, `fetch`, `process`, `Buffer`, or `setTimeout` — use `tools.*` instead (e.g. `tools.http` when enabled, or `tools.sh` for heavy text/CSV filtering).
- Parse JSON files (`.collection`, `.excalidraw`, `.geojson`) with `JSON.parse(await tools.fs_read({ path }))`.

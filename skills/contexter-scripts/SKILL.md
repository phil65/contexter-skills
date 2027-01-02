---
name: contexter-scripts
description: Authoring and debugging executable Contexter TypeScript scripts (.script.ts) that run in a sandbox with workspace and MCP tools.
---

# Contexter Scripts (`.script.ts`)

A `.script.ts` file is a valid TypeScript program that runs in Contexter's
script sandbox. There is no network access, host filesystem, Node APIs, or
packages to import; every external action goes through the injected `tools`
object.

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
- **Inputs** *(optional)*: `export const input = { name: { type: "string" | "number" | "integer" | "boolean", default?, title?, description?, required?, enum?, minimum?, maximum?, multipleOf? } }` (or a bare default like `{ days: 7 }`) generates a Run form in the editor, defaults for `/run`, and JSON Schema for `@tool`. Keep `export const input` a plain static object literal (no runtime expressions).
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
  - `tools.search({ query, n?, path? })` → workspace hits (`{ path, kind, score, content }[]`)
  - `tools.sh({ cmd, stdin? })` → `{ exitCode, stdout, stderr }` (`xan`, `jq`, `grep`, `sort`, `convert`, `drawing`, `mcp`, …)
  - `await tools.run_script({ path: "reports/count", input: { days: 7 } })` returns what another saved script returns. Use a /files/ path, relative name or unique basename, with or without .script.ts. Inputs override its defaults. Calls can go three levels deep and share limits. Writes are saved before and after each call. Use Promise.all for independent calls (ones that don't change the same file) and try/catch for failures. A called script cannot ask for approvals or answers.
  - `tools.llm({ prompt, system?, model?, schema? })` → `{ text, object?, model }` (billed LLM / structured-JSON step using Contexter credits; defaults to this place's chat model)
  - `tools.decide({ state, questions, model? })` → `{ answers, model }` (a small decision model: typed answers with probabilities, no text; about a hundredth of a credit a call, for many small judgments, see below)
- **Kinds of files**: what `house`, `cad`, `drawing` and `collection` do in bash, as typed functions: `house show` is `tools.house_show({ path })`, `collection add` is `tools.collection_add({ path, rows })`. They take the same fields and give the structured result (bash's `--json`), so there is nothing to quote or parse. Types: `/scripts/house.d.ts`, `cad.d.ts`, `drawing.d.ts`, `collection.d.ts`; read the one you need before the first call.
- **Place tools**: enabled built-in toolkits and MCP servers for this place:
  - **Inspect live signatures**: read `/scripts/tools.d.ts` (e.g. `cat /scripts/tools.d.ts`) to see the exact `declare const tools: { ... }` TypeScript declarations for every workspace, built-in, and MCP tool available in this place (also shown in the editor's **API** tab). Do not guess tool names or parameter shapes when MCP or toolkit tools are involved.
  - Common built-in toolkits (when enabled for the place):
    - `tools.webSearch({ query, search_depth?, topic?, days?, include_domains?, exclude_domains? })` → `{ results: [{ title, url, content, score, published_date? }], answer?, images? }`
    - `tools.webContent({ urls, extract_depth?, format?, include_images? })` → `{ results: [{ title, url, content, raw_content? }], failed_results? }`
    - `tools.http({ url, method?, headers?, body?, timeout? })` → HTTP fetch response
- **Approvals**: calling a mutating MCP tool pauses the script and asks the user to allow or deny before resuming.

## Many small judgments: `tools.decide`

For the same question over many items (sort 300 mails, pick the rows about X,
pull a date out of each file), let `tools.decide` judge each item instead of
`tools.llm`, and hand only the unsure ones on:

```ts
const judged = await Promise.all(
  files.map(async ({ path }) => {
    const { answers } = await tools.decide({
      state: await tools.fs_read({ path }),
      questions: {
        deadline: { type: "noul", instructions: "The text names a deadline" },
        due: { type: "extract_date", instructions: "The date it is due" },
      },
    });
    return { path, ...answers };
  }),
);
const sure = judged.filter((j) => j.deadline.type === "noul" && j.deadline.noul > 0.8);
const unsure = judged.filter(
  (j) => j.deadline.type !== "noul" || (j.deadline.noul > 0.3 && j.deadline.noul <= 0.8),
);
```

- **Questions**: `noul` (how likely a statement is true, 0 to 1), `choice` (`criteria: { option: "what it means" }`), `score` (`criteria: ["lowest", …, "highest"]`), `extract_text` / `extract_number` / `extract_date` / `multi_extract_text` (`value`, `null` when the text has none). Several questions about one item go into one call. Ask what the item's text alone can answer, one clear statement each.
- **Check `type` first**: a question can come back as `{ type: "refusal" }` (declined, unreadable, or the model read only the text's start). That is not a no: treat it as unsure.
- **Thresholds are per model and question**: look at a dozen items around the threshold before trusting it, and pass the middle on to `tools.llm`, or return it to be read.
- **Not for** a few items or one text you read anyway (judge those yourself), nor for what needs a reason, writing or several texts at once (`tools.llm`). One item is at most 100,000 characters.
- **In a task** the calls run one after the other: hundreds of items take longer than a script's two minutes. There, have an agent task use `decide` in bash.

## Limits & pitfalls

- **Wall clock & budgets**: 2 minutes, paused while only agents are working (5 minutes per agent, 10 minutes overall, 20 agent calls including nested calls); 10 seconds CPU; max 500 tool calls; 1 MB per tool output; 256 KB return value.
- **Sandbox globals**: there is no `fetch`, `process`, `setTimeout`, `Intl` (`toLocaleString` takes a locale), `Proxy`, `Reflect`, `globalThis` or `eval`: use `tools.*` instead (e.g. `tools.http` when enabled, or `tools.sh` for heavy text/CSV filtering). TypeScript's types are only stripped: no `enum`, no `namespace`; and no `#private` members.
- **Log**: at most 200 lines (the first and last 100), 1,000 characters each.
- **Tool parameter names**: `tools.sh({ cmd })` (not `command`), `tools.fs_read({ path })`, `tools.fs_write({ path, content })`, `tools.fs_list({ path })`.
- **`xan` in `tools.sh` (important!)**:
  - In `just-bash`'s `xan filter`, **string equality uses `eq` / `ne`**, whereas **`==` / `!=` compare booleans and numbers** (`reasoning eq "true"` or `reasoning == true` works; `reasoning == "true"` silently matches **zero rows**!). Use `and` / `or` (or `&&` / `||`) and numeric `<=`, `>=`, `<`, `>`, `le`, `ge`.
  - **Prefer `| xan to json`** and `JSON.parse(stdout)` in your script instead of hand-parsing CSV with `.split(",")` (handles commas/quotes and coerces numbers/booleans cleanly):
    ```ts
    const { stdout } = await tools.sh({
      cmd: `xan filter 'reasoning eq "true" and input_credits_per_1m <= ${input.maxCredits}' /models/models.csv | xan sort -s intelligence -N -R | xan to json`,
    });
    const rows = JSON.parse(stdout || "[]");
    ```
  - Test your `xan` pipeline at most once in `bash` (if needed), then write the `.script.ts` file directly.
- **Static `input` export**: keep `export const input = { ... }` a plain static object literal (no computed keys or runtime expressions; `as const` is fine) so the parser can build the Run form and `@tool` JSON Schema.
- **JSON workspace files**: parse `.collection`, `.excalidraw`, and `.geojson` with `JSON.parse(await tools.fs_read({ path }))`.

## Reviewing a draft together

`await tools.run_agent({ agent, prompt, schema? })` asks the named agent in
`/agents/<name>.md` and returns `{ text, object?, model?, credits? }`.
With a JSON Schema of type `object`, read `object`. The agent gets one
reminder if it leaves out a valid answer. Use `try/catch` for failures,
including a missing agent or a second miss. Read-only scripts and model
selectors have no `run_agent`. In a task, use agents on Contexter's engine.

Save a draft as `/files/draft.md` and name two agents `editor` and `critic`.
Both review the same text at once. The exact quote identifies a passage
even when the two explain the problem differently. Keep one finding per
passage if both flag it or either calls it serious.

```ts
export default async function run(input, tools) {
  const schema = {
    type: "object",
    required: ["findings"],
    properties: {
      findings: {
        type: "array",
        items: {
          type: "object",
          required: ["quote", "issue", "severity"],
          properties: {
            quote: { type: "string" },
            issue: { type: "string" },
            severity: { type: "string", enum: ["minor", "serious"] },
          },
        },
      },
    },
  };
  const draft = await tools.fs_read({ path: "/files/draft.md" });
  const prompt = "Review this draft. Quote each affected sentence exactly. " +
    "Explain each issue and rate its severity. Do not edit files.\n\n" + draft;
  const [a, b] = await Promise.all(
    ["editor", "critic"].map(agent => tools.run_agent({ agent, prompt, schema })),
  );
  const left = a.object.findings;
  const right = b.object.findings;
  const kept = new Map();
  for (const item of [...left, ...right]) {
    const same = other => other.quote === item.quote;
    if (item.severity === "serious" ||
        (!kept.has(item.quote) && left.some(same) && right.some(same))) {
      kept.set(item.quote, item);
    }
  }
  const lines = [...kept.values()].map(f => `- **${f.severity}** “${f.quote}” — ${f.issue}`);
  const content = ["# Draft review", "", ...lines].join("\n");
  await tools.fs_write({ path: "/files/review.md", content });
  return lines.length;
}
```

## Picking a model

Save this as `/files/pick.script.ts` and set `model: pick.script.ts` in an
agent or task. The script gets `{ prompt, agent, task, images }`. The agent
name and task title can be null. It has 20 seconds, read-only workspace
access and nobody to ask. Paid calls count as usual. Return an offered
model id or `{ model, reasoning?, why? }`. Contexter keeps the choice for
that agent in the chat and chooses afresh for each task run or subagent call.

Here the decision model answers small questions about the request. It gives
no reasons, so the answers are the reason, and the script puts them in `why`.
Plain code then takes the cheapest model that comes near the best one: 90 %
of its score for long or subtle work, else 60 %. A share and no fixed number,
as the scores move with every new model. Prices are compared for four input
tokens per output token. Adjust all of it to your work.

```ts
export default async function run(input, tools) {
  const { answers } = await tools.decide({
    state: input.prompt,
    questions: {
      kind: {
        type: "choice",
        instructions: "What does this request involve?",
        criteria: { code: "Writing or debugging code", other: "Other work" },
      },
      long: { type: "noul", instructions: "This takes several steps that build on each other." },
      subtle: { type: "noul", instructions: "A mistake here is easy to make and hard to notice." },
    },
  });
  const is = (name) => answers[name].type === "noul" && answers[name].noul >= 0.5;
  const kind = answers.kind.type === "choice" ? answers.kind.choice : "other";
  const reasons = ["long", "subtle"].filter(is);
  const score = kind === "code" ? "coding_agent" : "intelligence";
  const { stdout, stderr, exitCode } = await tools.sh({
    cmd: `xan join id /models/models.csv id /models/scores.csv |
      xan select id,images,input_credits_per_1m,output_credits_per_1m,${score} |
      xan to json`,
  });
  if (exitCode) throw new Error(stderr);
  const able = JSON.parse(stdout)
    .filter((m) => Number(m[score]) > 0 && (!input.images || String(m.images) === "true"))
    .map((m) => ({
      id: m.id,
      points: Number(m[score]),
      cost: 4 * Number(m.input_credits_per_1m) + Number(m.output_credits_per_1m),
    }))
    .filter((m) => m.cost > 0);
  const top = Math.max(...able.map((m) => m.points));
  const enough = Math.round(top * (reasons.length ? 0.9 : 0.6));
  const [best] = able.filter((m) => m.points >= enough).sort((a, b) => a.cost - b.cost);
  if (!best) throw new Error(`No model has a ${score} score`);
  const work = [kind, ...reasons].join(", ");
  return { model: best.id, why: `${work}: cheapest with ${score} of ${enough} or more (best: ${top})` };
}
```

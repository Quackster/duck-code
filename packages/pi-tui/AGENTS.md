# pi-tui

This file supplements the root `AGENTS.md` and covers only `packages/pi-tui`.

This package is a fork brought into the repository, upstream is `packages/tui` of [`earendil-works/pi`](https://github.com/earendil-works/pi). Keep the fork as small as possible so syncing with upstream stays cheap.

**When syncing from upstream, adding local patches, or reviewing a pi-tui diff:** read [UPSTREAM.md](./UPSTREAM.md). The fork is the diff against a pinned upstream commit; that file records why these diffs exist.

## Modifying this package

TUI product behavior lives in `apps/duck-code/src/tui` (composition, subclassing, existing host callbacks). Only modify this package when the public API cannot express that behavior.

Patches merged here must:

1. Fix a library defect (crash, rendering bug), or provide an extension point the application cannot reach (input state machine, render hot path, tokenizer).
2. Be additive only: optional parameters, callbacks, or switches that default to off. Default behavior matches upstream.
3. Add an intent card in `UPSTREAM.md`, plus a test that fails without the change.

Skipping step 3 means the change is not complete. Do not rewrite the rendering strategy.

## Testing

This package runs `node --test` via `pnpm --filter @moonshot-ai/pi-tui test`. The vitest run at the repository root does not execute these tests.

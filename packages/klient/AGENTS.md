# klient agent guide

This file supplements the root `AGENTS.md` and covers only `packages/klient`.

## Architecture

This package is layered; strictly preserve the layering when changing code:

- **Facade** (`src/core/facade/`, `src/core/klient.ts`): the only public API, i.e. the aggregated `global.*` / `session(id).*` / `session(id).agent(id).*` methods and their `events.*` event hubs. No engine service tokens appear, no `onDid*`/`onWill*` naming, and **no escape hatch to raw services**: do not reintroduce service locators (`core()`/`service()`/`makeProxy`).
- **Contract** (`src/contract/`): zod input/output schemas for every wire method, plus schemas for event payloads. These schemas are hand-mirrored from agent-core-v2 types and pinned by the compile-time alignment assertions in `test/contract-parity.ts`; when an engine type changes, tsc reports the error here first. The `maybe()`/`noResult()` helpers in `src/contract/helpers.ts` encode the semantic difference between `null` and `undefined` on the HTTP wire: every `X | undefined` / `void` result must use them.
- **Transports** (`src/transports/{ipc,memory}`): each transport only implements the `KlientChannel` SPI (`src/core/channel.ts`) and does nothing else. ipc frames the same dispatcher traffic as NDJSON and sends it over a unix socket, and shares the in-process dispatcher with memory; memory puts every value through a JSON round trip, so both transports return byte-identical data.

The facade covers only services whose behavior is identical across both transports (the in-process dispatcher replicates the server's scope resolution, including instantiating the `main` agent through `ensureMainAgent`). onWill/hook-style interception cannot be exposed over the wire (engine hooks are in-process `OrderedHookSlot`s); the terminal interface exists only in v1 and lives in the legacy test suite. File upload is on the facade (`global.files`): bytes cross the wire base64-encoded, and the dispatcher adapts the engine's `IFileService` stream in both directions.

## Testing

- A shared conformance suite (`test/helpers/conformance.ts`) runs as-is on every transport, with one test file per transport under `test/`. Add new **global** facade coverage to this shared conformance suite, not per transport.
- `test/e2e/legacy/` + `test/e2e/harness/`: the legacy `/api/v1` real-server test suites (migrated from server-e2e). They skip unless `KIMI_SERVER_URL` points at a running server; they **must keep running unchanged**. The v1 interface has no in-memory equivalent, so these suites only run against a real server; do not try to run them with the in-process transports.
- The retired `scenarios/` scripts have been rewritten as test suites: image upload and terminal (v1-only interfaces) live in `test/e2e/legacy/`.

## Observability (inherited from server-e2e)

- Observability lives inside each e2e case; every real-server case prints structured, case-scoped details (requests, envelopes, WS handshakes, terminal frames, error envelopes) through the shared logging utility in `test/e2e/legacy/log.ts`, rather than ad-hoc `console.log`.
- Logs must remain visible for passing Vitest cases too: write to stdout.
- When adding or modifying an e2e case, update its observability at the same time; do not add a scenario just to print data that an existing case should already expose.

## Command reference

- `pnpm --filter @moonshot-ai/klient test`: all Vitest suites (unit + conformance + e2e; real-server cases skip when the required environment variables are missing).
- `KIMI_SERVER_URL=http://127.0.0.1:58627 pnpm --filter @moonshot-ai/klient test`: connects to a running server and includes the legacy real-server cases.
- `pnpm --filter @moonshot-ai/klient docker:e2e`: docker e2e; at runtime the runner's name/namespace is derived from the current workspace to avoid collisions between workspaces.
- `pnpm --filter @moonshot-ai/klient typecheck` / `pnpm smoke` (in-process smoke test based on the memory transport; see `examples/smoke.ts`).
- `pnpm --filter @moonshot-ai/klient smoke:select-tools`: a select_tools (progressive tool disclosure) probe for kimi-type providers: first verify the kimi-specific wire encoding of dynamic tool declarations with a stub, then actually run the two-step select→use flow against each real kimi model (see `examples/kimi-select-tools.ts`).

# packages/agent-core-v2

This file supplements the root `AGENTS.md` and covers only `packages/agent-core-v2`.

## Structure

- The engine uses a DI × Scope architecture. `LifecycleScope` has three levels: `App`, `Session`, `Agent` (`src/app/scopes.ts`).
- The L3 unit layer provides `Service` and `Fiber` units, collection contribution points, and the Feature seams under `src/features/`.
- `ProjectInstance` and the `Program` graph are instantiated at runtime through `IProjectInstanceManager`; the App-scoped `ISessionManager` creates a session controller for each project through `Program`.

## Remote execution (`src/remote`)

- `src/remote` is the remote execution stack: between the local `ExecBridge` (ssh, docker, and `command` launchers) and the lightweight `duck exec-server` executor, it communicates over a self-contained, line-framed NDJSON RPC (the codex exec-server dialect); there is also a provider that registers declared targets as `Environment`s.
- The fs and process RPC stubs are an OS backend under `src/os/backends/remote`, alongside `node-local`.
- The stack is exported as `@moonshot-ai/agent-core-v2/remote` and `@moonshot-ai/agent-core-v2/remote/server`.
- The executor stays lightweight: `src/remote/server` may only import Node built-in modules, relative-path modules, `#/remote/protocol`, `#/os/interface`, `#/_base/execEnv`, and the node-local `hostFsService` and `hostProcessService` it adapts.
- The CLI accesses the executor only through the SDK's lightweight subpath `@moonshot-ai/duck-code-sdk/exec-server`, loaded dynamically in `apps/duck-code/src/cli/exec-server.ts`.

## Import boundaries

`pnpm lint` runs `scripts/check-import-boundaries.mjs`, which checks import boundaries within the package (you can also run `pnpm --filter @moonshot-ai/agent-core-v2 lint:imports` on its own). In addition to the executor rules above, it governs the boundaries of `src/remote/askpass.ts`, `src/os/backends/remote`, `src/environment`, `src/remote/declaration`, and `src/human`, and forbids engine code from importing `src/remote/server`. On violation, the error message states which imports are allowed; this script is the source of truth for the specific rules.

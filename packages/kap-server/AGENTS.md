# kap-server agent guide

`@moonshot-ai/kap-server` exposes the Kimi Agent Protocol (KAP `1.0.0`) over REST (`/api/v1`) and WebSocket (`/api/v1/ws`). The main external callers include AI agents that manage Duck Code live over plain HTTP (using `:wait`, `/interactions`, `/turns`, `/prompts`, `/steer`), as well as lightweight bots and custom interfaces. The first-party desktop and web clients also use this protocol.

## Core session compatibility and host management interfaces

- **Core sessions and conversation flows stay backward compatible.** The default parameter semantics and response structures of the external interfaces below must remain compatible with existing callers.
  - REST interfaces include `/api/v1/meta`, `/api/v1/kap.md`, `/api/v1/sessions` (including `:wait`, `:cancel`, `:fork`, `:undo`, `:archive`, `:restore`, and `/profile`), `/agents/{agent_id}/turns`, `/prompts`, `/steer`, `/interactions`, and `/files`.
  - WebSocket core conversation frames and state frames include `subscribe`, `turns`, `turn.*`, `item.*`, `interaction`, `agent`, and `task.*`.
  - New behavior that requires callers to opt in is provided through optional parameters or new `:action` suffixes. If an agent or client needs to probe new external capabilities at runtime, declare them in `data.capabilities` of `GET /api/v1/meta`.
- **First-party host management interfaces may evolve with the product.** `/config`, `/providers`, `/models`, `/oauth/*`, `/mcp/*`, `/plugins/*`, `/capabilities/*`, `/hosts*`, `/remote-control*`, `/workspaces*`, and `/fs:*` are for the first-party desktop and web clients. When changing them, update the affected callers in the desktop and web clients in this repo (protocol adaptation is in `packages/app-core/src/api/daemon`) and refresh the contract docs under `packages/kap-server/schema/` with `pnpm qa:refresh schema`; do not add a compatibility layer for external callers.

## Protocol fields and built-in documentation

- **Field names in the public protocol use `snake_case`.** This applies to request bodies, query strings, response `data` payloads, and WebSocket frames. Exceptions are payloads explicitly documented as pass-through.
- **Update the built-in protocol guide when core flows change.** The running binary serves `packages/kap-server/docs/kap.md` directly via `GET /api/v1/kap.md`. When changing the connection setup flow (`duck web --json`, `server.token` / `instances`), core session, conversation, or interaction interfaces, or `meta.capabilities`, update this guide. When the connection setup flow changes, also update the public skill `skills/use-duck-code/SKILL.md` and the user guide `docs/en/customization/other-agents.md`. Keep `docs/kap.md` concise (about 500 lines); field-level definitions are served by the running service through `/openapi.json` and `/asyncapi.json`.

## Testing

- **Unit tests enable the read model of the session index by default, as production does** (`[database] base`), following the same path users take. testkit's `UNIT_TEST_SWITCHES` disables it for speed; kap-server removes that disable value with `PRODUCT_DEFAULT_READ_MODEL` from `test/helpers/readModel.ts`: `test/setup.ts` passes it to `useIsolatedTestProcess`, `test/globalSetup.ts` deletes the variable in the main process, and `kapFixtures(...)` passes it via `env` (testkit reapplies `UNIT_TEST_SWITCHES` when it starts the server). New `kapFixtures` calls must also pass `env: PRODUCT_DEFAULT_READ_MODEL`.
- The read model is a projection of session data on disk. Sessions written directly to disk after the server starts, bypassing the server, appear in lists and counts only after the next reconciliation (at most about 60 seconds). To simulate data left behind by an older version, write to disk before the server starts; in all other cases, write through the server or engine interfaces. For cases that truly must use the old path, set the switch to `'0'` with `vi.stubEnv` and write the reason into the `describe` block or case name.

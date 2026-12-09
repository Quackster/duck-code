# apps/duck-code development guide

This file contains only rules local to `apps/duck-code`. For repository-wide rules, see the root `AGENTS.md`.

> **Writing or modifying the TUI?** Use the `write-tui` skill (`.agents/skills/write-tui/SKILL.md`). It covers the architecture tour, where new features go, where tests go, the theme mechanism, and the interaction and visual spec for dialogs (`DESIGN.md`). This file keeps only the map, boundaries, and hard constraints.

## TUI file layout

`apps/duck-code` is the terminal UI / CLI application. The entry chain is:

`src/main.ts` -> `src/cli/commands.ts` -> `src/cli/run-shell.ts` -> SDK `KimiHarness` -> `src/tui/kimi-tui.ts`

Main directories:

- `src/constant/`: non-copy constants shared by the CLI and TUI, including product, protocol, paths, terminal control, updates, and so on.
- `src/cli/`: command-line arguments, subcommands, and CLI startup.
- `src/tui/`: the interactive terminal interface.
- `src/tui/kimi-tui.ts`: the `KimiTUI` coordinator, which wires together state, layout, the editor, sessions, SDK events, and dialogs, and dispatches slash command handlers. Heavy logic is delegated to `controllers/` rather than piling up here.
- `src/tui/tui-state.ts`: `TUIState`, `createTUIState`, `createInitialAppState`, i.e. the single global UI state structure.
- `src/tui/controllers/`: independently testable responsibilities, including `session-event-handler` (SDK event routing), `streaming-ui` (streaming rendering), `session-replay` (resume/replay), `tasks-browser`, `editor-keyboard`, `auth-flow`.
- `src/tui/commands/`: definition, parsing, and ordering of slash commands, plus dynamic generation of skill commands.
- `src/tui/components/`: pi-tui components, organized by UI type.
- `src/tui/constant/`: non-copy constants reused across TUI modules, including symbols, terminal sequences, render dimensions, streaming parameter matching rules, etc.
- `src/tui/components/chrome/`: persistent UI chrome, including the footer, todo panel, welcome message, loading indicator, and device code.
- `src/tui/components/dialogs/`: selectors, approval panels, question popups, and settings dialogs that temporarily replace the editor.
- `src/tui/components/editor/`: the custom input box and file mention provider.
- `src/tui/components/media/`: media display such as images, diffs, and code highlighting.
- `src/tui/components/messages/`: message blocks in the conversation transcript, including assistant, user, tool call, thinking, usage, sub-agent, etc.
- `src/tui/components/panes/`: panes in the right-hand / activity area, such as the activity pane and queue pane.
- `src/tui/reverse-rpc/`: the adapter layer that bridges SDK approval/question callbacks to the UI.
- `src/tui/theme/`: themes, color tokens, style helpers, terminal background detection, and the pi-tui markdown theme.
- `src/tui/utils/`: utility functions used only by the TUI.
- `src/utils/`: utilities used across the whole application, including clipboard, git, history, images, processes, usage, etc.

## Module responsibilities

- `cli` only parses command-line input, assembles startup parameters, and invokes the TUI. Do not put TUI interaction logic in the CLI.
- `KimiTUI` coordinates; it does not accumulate complex business rules. New logic that can be tested independently should preferably be split into `controllers`, `commands`, `components`, `reverse-rpc`, or `utils`.
- `controllers` carry the heavy, independently testable parts (event routing, streaming rendering, session replay, task browser, editor keyboard, auth). Event routing and rendering logic belong here, not in the `KimiTUI` class.
- `commands` are only responsible for declaring slash commands, parsing them, and the types of parse results. Execution may be dispatched by `KimiTUI`, but complex logic should continue to sink downward.
- `components` are only responsible for presentation and local interaction; they must not call the SDK directly or read/write session state directly.
- `reverse-rpc` converts SDK approval/question requests into the data structures that UI panels/dialogs need, then converts the user's choice back into an SDK response.
- `theme` is the single source of truth for colors and styles. Components must not bypass the theme system and use chalk named colors directly.
- `utils` holds utility functions that do not depend on UI state. Logic that needs `TUIState` or a component instance cannot live in the application-level `src/utils`.

## TUI coding conventions

- Do not over-abstract, especially for one- or two-line functions: do not introduce two layers of wrapping, inline directly.
- Functions without state / UI side effects should not be private methods of the `KimiTUI` class; put them in external utils.
- Constants must live in the corresponding `constant` directory, not scattered through component or logic code.
- When comparing printable characters (letters, digits, spaces, punctuation) in `handleInput(data)`, literal comparisons like `data === 'q'` are **forbidden**. In terminals such as VSCode with the Kitty keyboard protocol enabled, these keys are sent as CSI-u sequences (e.g. `\x1b[113u`), so direct comparison will never match. Decode first with `printableChar(data)` from `src/tui/utils/printable-key.ts`, then compare; functional keys continue to use `matchesKey(data, Key.*)`; control characters (code points < 32) can still be compared against the raw `data`. `test/tui/printable-key-guard.test.ts` enforces this rule in CI.

## Color rules (normative)

The mechanism for applying/switching themes is described in the `write-tui` skill. The rules below are hard rules. The first and last are checked in CI by `test/tui/chalk-named-color-guard.test.ts`, but it only checks direct calls (the `chalk.red(` form), not `chalk.dim` and chained calls; the remaining rules have no check:

- Do not use chalk named colors such as `chalk.red`, `chalk.cyan`, `chalk.white`, `chalk.gray`, `chalk.dim`, or `chalk.yellow` directly.
- When a component already has `colors`, use `chalk.hex(colors.<token>)(text)`.
- When a component already has `state.theme.styles` or styles passed in, prefer helpers such as `styles.error(text)` and `styles.dim(text)`.
- When a new visual semantic has no corresponding token, first add a semantic field to `ColorPalette` and fill in both `darkColors` and `lightColors`.
- In the light theme, text tokens must have a contrast ratio of at least 4.5:1 against the white background; borders and large UI chrome elements must be at least 3:1.
- Do not cache styled chalk functions at module top level. Theme switching must take effect within a single render, so styles must be generated on the render path from the current palette.
- Chalk named colors such as `chalk.white`, `chalk.cyan`, `chalk.red`, `chalk.green`, `chalk.gray`, `chalk.yellow`, `chalk.blue`, `chalk.magenta`, `chalk.whiteBright`, or `chalk.blackBright` must not appear in non-comment code. `test/tui/chalk-named-color-guard.test.ts` enforces this rule in CI.

## General coding requirements

- `src/cli/exec-server.ts` loads the executor only through the SDK's lightweight subpath `@moonshot-ai/duck-code-sdk/exec-server`; the process entry must not import the SDK main module or heavy CLI modules (checked by `test/cli/exec-server.test.ts`).
- The SDK main entry `@moonshot-ai/duck-code-sdk` loads the entire agent-core-v2 engine. Only modules that use `createKimiHarness`, `SDKRpcClientV2`, config RPC (`createKimiConfigRpc`, `KimiConfigRpcClient`), or `KimiForCodingProvider` import values from the main entry; other modules import errors, logging, config, directories, and similar capabilities from `@moonshot-ai/duck-code-sdk/lite`, otherwise every test file that passes through this module loads the engine an extra time. When only taking types from the main entry, write `import type`: under `verbatimModuleSyntax`, `import { type X }` is preserved as a side-effect import and still loads the engine. `test/cli/sdk-entry.test.ts` checks that every statement in `src` that imports a value from the main entry uses at least one export that `/lite` does not have; `packages/node-sdk/test/lite.test.ts` checks that `/lite` does not load the engine root entry and does not register config sections and scope services.
- On the startup path before the workspace trust gate (`KimiTUI.start()` -> `maybeRunWorkspaceTrustPrompt()`), subprocesses must not be launched by bare command name: on Windows, cmd.exe / CreateProcess resolve the command name from the current directory first, so a binary planted in an untrusted workspace would run before the user confirms trust. When an external command truly cannot be avoided, resolve it with `resolveCommandPath` from `src/utils/process/resolve-command.ts`: it returns the absolute path found on PATH and rejects matches located inside the cwd.

## Browser Web UI artifacts

- The desktop app shares `apps/desktop/src/renderer` with the browser. Run `pnpm build:web` at the repository root and the web build is generated into `apps/desktop/web-dist`.
- To package it for the CLI, run `pnpm sync:web` at the repository root. It builds the web version via `scripts/sync-web-dist.mjs` and copies it to `apps/duck-code/web-dist`. A full `pnpm build` syncs automatically during the CLI prebuild phase, and `scripts/check-web-assets.mjs` checks the entry files at packaging time. Both artifact directories are ignored by Git.
- For local integration testing, run `pnpm dev:server` and `pnpm dev:web` separately at the repository root. The web dev server proxies `/api/v1` and `/api/v2` to `KIMI_SERVER_URL`, which defaults to `http://127.0.0.1:58627`.

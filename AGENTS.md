# Repository-Level Agent Guide

Reply in the same language as the user.

This is a TypeScript monorepo built for agent-collaborative development. The root `AGENTS.md` holds only hot-path rules: the project map, hard constraints, and workflow requirements — the things every task needs to know.

## Working Principles

- Think from first principles: start from real requirements, code facts, and verification results; when the goal is unclear, discuss it with the user first.
- Confirm current behavior from the code. Unless the user explicitly asks, or an `AGENTS.md` at some level points to a specific design doc, don't read general Markdown to understand the implementation. When docs and code conflict, check the requirements and published contracts first. If the implementation violates the contract, fix the implementation; if the docs are indeed stale, correct them along with the change.
- Before changing code, read the relevant code and the latest constraints, and follow the `AGENTS.md` closest to the change in the directory tree.
- Keep changes focused; don't slip unrelated refactors in.
- Don't add any co-author attribution when committing; don't reveal the agent's identity in commit messages, PR descriptions, or any explanatory text.

## Project Map

- `apps/duck-code`: The CLI / TUI app; the main TUI path uses core capabilities through `@moonshot-ai/duck-code-sdk`.
- `apps/desktop`: The Electron desktop app, sharing `apps/desktop/src/renderer` with the browser Web UI; the Web bundle is synced during the CLI build, see `apps/duck-code/AGENTS.md`.
- `apps/vis`, `apps/vis/server`, `apps/vis/web`: Visualization debugging tools for sessions and replays.
- `apps/vscode`: The VS Code extension.
- `docs`: The user documentation site (VitePress), English-only under `docs/en/`.
- `packages/agent-core-v2`: The DI × Scope agent engine (the v2 port behind kap-server), including the remote execution stack under `src/remote`.
- `packages/core`: The Loop, LLM, tool, and Store runtime without DI; the design guide for the LLM module is `packages/agent-core-v2/docs/en/llm.md`.
- `packages/node-sdk`: The public TypeScript SDK and harness.
- `packages/oauth`: Kimi OAuth and managed authentication utilities.
- `packages/telemetry`: Shared client telemetry infrastructure.
- `packages/session-import`: A standalone Node.js module that converts an external session into one user message, independent of the engine or UI; the caller provides the attachment directory and context budget for the target session.
- `packages/kap-server`: The Duck Code server, built on `@moonshot-ai/agent-core-v2`, exposing the Kimi Agent Protocol (KAP) over REST (`/api/v1`) and WebSocket (`/api/v1/ws`); see `packages/kap-server/AGENTS.md` and `packages/kap-server/docs/kap.md`. The internal reflection RPC endpoints `/api/v1/debug/*` are enabled only when `--debug-endpoints` is on and the service is bound to a loopback address, and they require bearer authentication.
- `packages/remote-control`: The Duck Code Remote Control tunnel client, which registers the local machine with a relay and forwards traffic to the local service, with a machine-wide single-instance lock; used by kap-server (the `/api/v1/remote-control` switch) and the CLI (`duck web --remote-control`).
- `packages/klient`: The client SDK, a contract-driven facade over agent-core-v2 that selects the transport by subpath (`@moonshot-ai/klient/ipc|memory`); the e2e test suite also lives here.
- `packages/tree-sitter-bash`: A pure TypeScript bash parser that only parses and makes no security judgments; callers must treat an aborted or `hasError` syntax tree as "unanalyzable" and degrade gracefully. For differences from the original tree-sitter-bash, see the "Known differences from tree-sitter-bash" section of that package's README.
- `packages/app-core`: The KAP client and session logic shared by the desktop and Web apps.
- `packages/app-client`: Renderer-side state, panels, and Vue composables.
- `packages/app-components`: Product UI components such as chat and settings.
- `packages/app-composer`: The message editor and its input and send logic.
- `packages/app-i18n`: Renderer-side localization resources.
- `packages/app-markdown`: Markdown rendering.
- `packages/app-ui`: Base UI components and styles.
- `packages/vite-preset`: Shared Vite build configuration.
- `packages/acp-server`: The Agent Client Protocol (ACP) host, built directly on agent-core-v2.
- `packages/product`: Duck Code product logic shared by clients and hosts.
- `packages/migration-legacy`: Migrates kimi-cli data (`~/.kimi/`) to duck-code (`~/.duck-code/`).
- `packages/pi-tui`: The terminal UI library, a fork of `packages/tui` from the upstream `earendil-works/pi`.
- `packages/testkit`: Fake models and KAP fixtures.
- `tests/scenarios`: Real KAP scenario tests.
- `tests/e2e`: The new E2E suite, which runs the same scenario on all four surfaces — TUI, Web, Desktop, and ACP — using only testkit fake models and fixtures.

## Verification Before Finishing

Before finishing any code change, you must run `pnpm lint`; choose type checks and tests from the table below according to what the change touches.

| Check | Command | Notes |
|---|---|---|
| Lint and repository checks | `pnpm lint` | Must exit 0. It runs the comment check, oxlint, agent-core-v2 import-boundary checks, and the guard, ratchet, and instruction-file checks in `scripts/checks/`. If an error appears in code you didn't touch, run `pnpm install` first and retry: when installed dependencies are older than the lockfile, type-aware rules report errors that don't exist |
| Single-project type check | `pnpm exec tsc -p <directory>/tsconfig.json --noEmit` | CI checks the CLI and each package separately; `packages/app-*` is checked with the desktop app via `pnpm --filter duck-code-app run typecheck`. `pnpm typecheck` builds the libraries first |
| Affected tests | `pnpm exec vitest run --reporter=agent <file or directory>` | Only failures are printed. Don't run the full suite by default |
| pi-tui | `pnpm --filter @moonshot-ai/pi-tui test` | Uses `node --test` |

- For both bug fixes and features, choose the layer per the "Where tests go" section of [`tests/AGENTS.md`](tests/AGENTS.md) and write it in the Tests section of the PR: a bug fix ships a regression guard that fails before the fix, and a feature ships an acceptance test that walks the normal path. Pick the lowest layer that crosses the implementation code and observes at a boundary visible to dependents; when the module's public interface can reproduce the issue, test that interface — for the engine, that means session RPC. `tests/e2e` holds only the parts each surface implements itself and the host wiring; other triggers of the same behavior go in the lowest layer that can reproduce them.
- Regular PR tests run on Linux; when a change touches paths such as the desktop app, `.github/workflows/desktop-ci.yml` also runs a dedicated set of cases on Windows. The full Vitest unit suite runs on Windows on `main` every night alongside the E2E night run, and failures go on the same Feishu card as E2E failures. To verify your branch on Windows, trigger desktop-ci manually: `gh workflow run desktop-ci.yml --ref <branch> -f tests="<file or directory>"`; without `tests`, it runs the full suite in `shards`. When a change involves paths, subprocesses, shells, or terminal input, state in the PR which platforms you verified on and how.
- Report only the commands you actually ran and their results. If a check can't be run, write "not verified" and why; don't report an existing failure as a pass.

## Environment Requirements

- **Node.js**: `>=24.16.0` (from `engines` in the root `package.json`; `.nvmrc` is `24.16.0`, which nvm / fnm / mise use to select the recommended minimum version).
- **pnpm**: `10.33.0` (from `packageManager` in the root `package.json`).
- When the Node version doesn't satisfy this, `pnpm install` fails because `.npmrc` sets `engine-strict=true`.

## Monorepo Workspace Maintenance

- `pnpm-workspace.yaml` is the single source of truth for workspace members, but `flake.nix` also has **hardcoded** `workspacePaths` and `workspaceNames` lists.
- **Every time you add or remove a workspace package, you must update both `pnpm-workspace.yaml` and `flake.nix`. Update it for every package, including leaf packages that nothing depends on, test packages, and e2e packages.**
  - `pnpm-workspace.yaml` uses globs (`packages/*`, `apps/*`), so most packages are included automatically; `flake.nix` is entirely handwritten, which is where omissions come from.
  - If `workspacePaths` in `flake.nix` is missing a path, the Nix build's `src` file set silently drops those files.
  - If `workspaceNames` in `flake.nix` is missing a name, `pnpmConfigHook` fails because the workspace's dependencies won't be fetched.
- `scripts/check-nix-workspace.mjs` only validates the transitive dependency closure of `@moonshot-ai/duck-code`. Even if the check passes, manually verify packages outside that closure.

## General Coding Rules

- Don't write comments in JS/TS code. `pnpm lint` (`scripts/check-comments.mjs`) rejects all comments and only allows tool directives (`@ts-*`, `oxlint-`/`eslint-` disable directives, `prettier-ignore`, etc.), shebangs, `/// <reference>`, and single-tag JSDoc `@type` assertions in JS files. Express what the code does through names, types, and structure; to express a constraint, turn it into a type, a test, or a lint rule instead of a comment.
- Paths listed in `.commentignore` (gitignore syntax) are exempt from this check. Unless the user asks, don't touch existing comments in those files; only add entries to `.commentignore` when the user asks.
- Optional object properties don't need to additionally allow `undefined` in the type.
  - Yes: `interface Options { user?: User }`
  - No: `interface Options { user?: User | undefined }`
- Don't turn an internal method with a single parameter into an options object just for stylistic consistency.
- Split functions only by level of abstraction: each function should read as a narrative at one level (the Step-down Rule); wrapper functions that add no new level of abstraction — especially those with a single call site — should be inlined rather than extracted.
- Apart from a package's own `index.ts`, prefer writing other `index.ts` files as `export * from './module';`.
- Unless the user explicitly asks, don't sacrifice code quality for external compatibility. But behavior must not change silently: write every behavior change into the PR's behavior-change table; breaking changes need a changeset and a `major` bump; before writing `major`, stop and wait for the user to confirm (see the changeset rules in "Workflow Requirements").

## Testing

- Read the [testing guide](tests/AGENTS.md) first, and only create a new test file when the module has no suitable one.
- When a test fails, first confirm the expectation from the issue, the requirements spec, or a published contract, then locate the fault. Don't copy the current output as the expected value.
  - When requirements intentionally change behavior, update the implementation, assertions, and related docs together, and fill in the PR's behavior-change table.
  - If the implementation violates the contract, fix the implementation. If a fixture, tool, or the runtime environment is broken, fix that component and verify again.
  - If you suspect an old assertion is itself wrong, list the doubts and the contract basis in the PR. Don't change assertions just to make this change pass.
- Never make tests pass by weakening assertions, deleting tests, using sleeps or timeout-based synchronization, retrying until green, or rewriting snapshots without looking at the diff. In Vitest files covered by lint, `.only` is an error, the number of disabled tests (including `.skip`) is frozen per file, fixed waits are frozen per file in `scripts/checks/fixed-waits.mjs`, and writing `process.env` directly is forbidden and enforced by `scripts/checks/process-env-writes.mjs` (use `vi.stubEnv` instead; the testkit preset restores it around every case). pi-tui and `.mjs` `node:test` cases are checked by review.
- Flaky tests are no exception: don't skip them, add sleeps, or retry — find the root cause and fix it. If you can't find the root cause, deleting the test is the only case where deleting a failing test is allowed.
- When rewriting, porting, or moving code deletes a test, move its assertions to the new code path unless the behavior is intentionally being removed.
- When deleting a test, state in the PR the case, the coverage it provided, why it was deleted, and which case continues to verify that contract. If it was the last coverage, explicitly list the guarantees that will be lost and let the maintainers decide whether to accept it.
- Before modifying or deleting tests or snapshots for contract-guard files (see "Code Review Rules"), stop and ask the user.
- If the same failure still isn't fixed after three attempts, stop and report what you tried and what you suspect. After pushing, fix CI failures for at most two rounds; if it still fails, stop and hand it to a human.

## Before Changing Behavior

- Don't put porting, rewriting, or moving in the same PR as a behavior change.
- Before adding state, a list, or a mapping table, find where this already belongs and reuse it; don't copy it.
- When adding an event, message type, or enum member, update every place that branches on it; a `default` branch must not silently swallow it.
- Check your change against the situations past bugs in this repository missed:
  - sessions written by an older version being restored or replayed;
  - the server or CLI restarting mid-session;
  - events arriving mid-turn: background task results, queued or interjected messages, approvals;
  - cancellation, undo, or compaction while work is still in progress;
  - two clients connected to the same session;
  - Windows paths, CRLF line endings, UTF-8 BOM;
  - invalid or incomplete configuration: it must report an error, and must not be ignored.
- Before opening a PR, check your diff against "Code Review Rules" below and add what they require.

## Experimental Features

- Features that aren't public yet go behind experimental flags, are off by default when unconfigured, and have no `default` field in the registration structure; when fully rolled out, remove the flag outright (when one surface rolls out first, you can set that surface to `'ga'` in `stages`; it then no longer appears in that surface's experimental list and is unaffected by a disabled value written in that profile's `config.toml` sub-table).
- Experimental flags have two tiers, `beta` and `experimental`, and are split by host profile in `config.toml` into two sub-tables: `[experimental.cli]` (shared by `duck`, `duck web`, and `duck rc`) and `[experimental.desktop]` (shared by the desktop app and its Remote Control Web). Cross-surface features share a single canonical ID and don't split into `_app` variants. `DUCK_CODE_EXPERIMENTAL_<NAME>` controls an individual flag (the desktop app does not import `DUCK_CODE_EXPERIMENTAL_*` from the login shell); `DUCK_CODE_EXPERIMENTAL_FLAG` and `beta = true` in the corresponding sub-table only enable all `beta` features, not `experimental` features. Precedence: for `beta`, per-flag environment variable > Beta master switch (`DUCK_CODE_EXPERIMENTAL_FLAG` or `[experimental.<profile>].beta`) > `[experimental.<profile>].<id>` > `false`; for `experimental`, per-flag environment variable > `[experimental.<profile>].<id>` > `false`.
  - Modules in `packages/agent-core-v2` and kap-server: there is no central flag directory. Declare each surface's `stages` and `effectTiming` in the owning domain with `registerFlagDefinition`, then check with `IFlagService.enabled(id)`.
- New experimental flags default to `'experimental'` on every surface; promoting a surface to `'beta'` makes it active by default for users who have the Beta master switch on for that surface, so don't set `'beta'` directly without an explicit requirement and evidence that it is usable. Stages evolve independently per surface and transitions are reversible: if a feature already at `'beta'` on a surface is reworked from scratch in its interaction or core implementation, move that surface back to `'experimental'` (other surfaces that weren't reworked are unaffected).
- Official features must not depend on capabilities still in the `'experimental'` or `'beta'` stage; an entry point, UI, or sub-feature built on an un-promoted experimental capability must either reuse the underlying experimental flag directly, or use a separate flag whose stage on that surface is not higher than the underlying flag's (when the underlying flag is `'experimental'`, the upper flag must not be set to `'beta'`) and also check that the underlying flag is enabled (unless the underlying capability is first promoted on its own).

## Skills

Skills live under `.agents/skills/`. Each skill's operational details live in the skill itself; don't copy them into `AGENTS.md`. The changeset rules in "Workflow Requirements" are hard constraints and are deliberately kept here.

| Skill | When to use |
|---|---|
| `write-tui` | Writing or modifying the terminal UI under `apps/duck-code/src/tui` |
| `write-pr` | Creating or updating PR descriptions |
| `gen-changesets` | Generating changesets: deciding whether to write one, which package to list, the bump level, and the wording |
| `gen-docs` | When a code change affects product behavior or user experience and the user docs need updating |
| `review-pr` | Reviewing PRs; only when the user explicitly asks |
| `review-duplication` | Finding reusable capabilities before implementing, and checking for parallel implementations when self-reviewing or reviewing a PR |
| `pre-changelog` | Previewing the user-facing CLI and desktop changelogs before merging a release PR |
| `sync-changelog` | Syncing CLI release notes to the docs site, or preparing changelogs for the desktop update dialog |

## How to Maintain Instruction Files

- When a code change makes a fact in some `AGENTS.md` (a path, command, or project-map entry) no longer true, update it in the same PR.
- Propose new or changed team processes and empirical rules in a separate PR. Contracts for new interfaces, architectural constraints that take effect with the implementation, and preventive measures with a clear risk basis are reviewed in the same PR that introduces them.
- Rules needed for almost every task go in the root `AGENTS.md`; local rules go in the nearest subdirectory `AGENTS.md`.
- In the project map, write one line per workspace package, and only one line; in-depth notes for a package go in that package's own `AGENTS.md`.
- If a lint rule, test, or script can catch this kind of error, add a check instead of writing a rule; for a rule enforced by a check, note which check enforces it next to it.
- Changes to instruction files must be focused and backed by code facts.
- Before writing an experience into a team rule, confirm the same mistake has happened at least twice, the rule would change what agents do, and it will still apply six months from now.
- `scripts/checks/instructions.mjs` in `pnpm lint` checks that inline links and repository paths in backticks in every `AGENTS.md` exist. When a path points outside this repository or to a build output, add it to `unresolved` in `scripts/checks/instructions.json` and state the reason.

## Release Process

- Changesets accumulate on `main`; `release/*` branches maintain the `ci: release packages` PR. Merging the version PR authorizes the official release, and the release workflow runs unit tests on the same release commit and publishes the corresponding version once they pass. Regular pushes never publish an official release.
- The CLI publishes to npm and GitHub, desktop installers publish to GitHub Release, and the VS Code extension publishes to the extension marketplace. CDN uploads and routing require separate approval. See `.changeset/README.md` for migration and syncing back.

## Workflow Requirements

- Prefer `rg` / `rg --files` when reading code.
- When designing a change, follow the existing boundaries and local conventions first.
- Fix lint errors in the code. Don't add disable directives, modify `.oxlintrc.json` or `.oxlintrc.ratchet.json`, rewrite lint snapshots, or raise the ratchet baselines in `scripts/checks/baselines/` just to make things pass; if a rule doesn't fit your case, stop and report. When a disable directive is genuinely needed, name the rule and write the reason after ` -- `. Changing `.oxlintrc.json` is caught by `scripts/checks/guards.mjs`, new violations are blocked by `scripts/checks/ratchet.mjs`, and it also errors when `.oxlintrc.ratchet.json` disables or changes rules from `.oxlintrc.json`; other changes to `.oxlintrc.ratchet.json` and changes to baseline files can only be caught by review.
- Rules in `.oxlintrc.ratchet.json` already have violations in existing code, frozen per file in `scripts/checks/baselines/oxlint-ratchet.json`. New code must not add violations; after fixing existing violations, run `node scripts/checks/ratchet.mjs --update` to lower the baseline. `pnpm lint` runs oxlint once with this config only: rules from `.oxlintrc.json` report as errors and must have zero findings; rules added by this config all report as `warn`, and their finding counts are compared against the baseline.
- Don't run `pnpm lint:fix`: some oxlint autofixes change behavior (for example, `unicorn/no-unnecessary-await` removes an `await`, changing when the code after it runs).
- In public text and test data, replace real internal identifiers with neutral placeholders (for example, `example.com`, `example.test`, and `YOUR_API_KEY`). Before opening a PR, ask a read-only agent to review the diff for internal identifiers tied to a specific environment.
- When creating a PR, use the `write-pr` skill (`.agents/skills/write-pr/SKILL.md`) to write the PR description. PR titles must use Conventional Commit format, for example `chore: remove legacy format commands` (checked by `.github/workflows/pr-title-checker.yml`).
- When an AI agent creates or updates a PR, fill in `.github/pull_request_template.md`: link the relevant issue or explain the problem, then describe what changed. Don't leave placeholder text, and don't give only a generic diff summary.
- Don't submit vague, AI-generated PR text. The human author submitting the PR must understand the change well enough to explain the code, the edge cases, and why this approach suits this repository.
- After finishing the task and before submitting a PR, you must run the `gen-changesets` skill (see `.agents/skills/gen-changesets/SKILL.md`) and generate a changeset under `.changeset/` following its rules.
- When the CLI, desktop app, or VS Code extension has user-visible changes, write a short English changeset per product. Write library source changes as technical entries per the skill's rules; see that skill for how to handle docs-only, test-only, and ignored packages.
- When generating a changeset, **never** decide on a `major` bump yourself: stop first, explain the reason, and only proceed after the user explicitly confirms; default to `minor`, then `patch`. See `.agents/skills/gen-changesets/SKILL.md`.
- Prefer `import ... from '#/...'` for imports; it behaves the same as `import ... from '@/...'`.
- Don't commit temporary drafts or exploratory files. Never stage:
  - agent work notes, or handover and summary documents (for example, `HANDOVER-*.md`, `HANDOFF-*.md`, `handoff.md`).
  - temporary UI/UX prototypes or design drafts (for example, `*-designs.html`, `*-mockup.html`, `*-demo(s).html` in the repository root or under `design/`). The only `.html` file that should be tracked is Vite's `index.html` entry.

  Before committing or opening a PR, run `git status` and `git diff --staged --stat`, and remove files matching these patterns from the staging area and this commit. Keep drafts in `.tmp/` (already gitignored), not in the repository root or the source tree.

## Code Review Rules

These rules apply to every PR review, automated or human. The user groups and contract files mentioned in the rules are listed in `.agents/skills/review-pr/surfaces.md`.

### Review scope: the PR's diff, not the whole repository

- Review only the PR's diff against the base. Problems in code the PR doesn't touch (already on the base) can only be raised as non-blocking notes, never as blockers; the only exception is existing code that the PR's behavior directly triggers or amplifies.
- Report all instances of one class of problem at once: when a problem appears in multiple places in the diff, list every location in one pass, not over several rounds.
- Don't raise purely stylistic or personal-preference issues. Mark each issue with a severity: P0 blocker / P1 should fix / P2 suggestion.
- Re-review is incremental: look only at what changed since the last review; don't repeat issues about code that wasn't changed, and don't re-raise discussions that are already resolved. Before treating a resolved discussion as settled, verify the current code: stop reporting only when the problem is actually fixed or no longer applies.
- Each domain's rules have their own formal home: changesets (`.agents/skills/gen-changesets/SKILL.md`), comments ("General Coding Rules"), and PR text (`write-pr` skill). Review against those homes, not against ad-hoc personal taste.

### List changed behavior, don't just look for bugs

Any input that worked before the change must behave the same after it, unless the PR declares that change. These inputs include configuration options, environment variables, CLI arguments, structures returned by the model service, sessions written by older versions, client requests, and hook payloads. For every branch, condition, default value, or prompt sentence that is removed or narrowed, ask: who used to reach this, and where do they go now. For every new condition, ask: which existing inputs will match it first. When a PR claims a path "hasn't changed" but its branch conditions actually moved, point it out.

### Flipping a default or deleting behavior must state the loss and provide an escape hatch

Everyone who uses the old default is affected. Three things are required: the changeset states the behavior users lose, not just the new default; an escape hatch in the form of configuration, an environment variable, or a flag is provided, or the PR has an explicit maintainer sign-off; and a test pins the old behavior for the people still using it.

### Prompt text is behavior

Editing or deleting sentences under `packages/agent-core-v2/src/**/*.md` (system prompts, tool descriptions, reminders, overlays, built-in skills) changes agent behavior for every user who receives that text. "No test references this sentence" does not prove there is no impact. The PR must state: which user groups receive this text (every session, plan mode, flag-controlled features like Tower), what the sentence used to constrain, who relied on it, and what constrains that now.

### Contract files are tripwires

The following files define cross-component or external contracts: the manifest files under `packages/agent-core-v2/docs/` (`config-manifest.toml`, `wire-manifest.d.ts`, `state-manifest.d.ts`), `packages/kap-server/schema/contract.txt`, `packages/kap-server/docs/kap.md`, `packages/node-sdk/src/index.ts`, `packages/agent-core-v2/src/features/externalHooks/`, `packages/acp-server/`, and `apps/duck-code/src/cli/`. Consumers include this repository's desktop and Web apps, external agents and bots that drive core sessions and conversation flows over KAP, the VS Code extension, ACP clients such as Zed, SDK users, hook scripts, and programs that parse headless output. When these files change, the PR must state who the consumers are and how data and clients from the previous version continue to work.

### Ports and refactors must carry the old path's feature inventory

When a change replaces or bypasses an existing path, require a list of what the old path did (supported environment variables, fallback logic, accepted inputs) and state where each item lives in the new path. Silently dropping an item is a regression, not a cleanup.

### Silent failures are worse than crashes

Changes that make the product silently ignore configuration, silently approve or skip an action, or silently lose data are the most serious problems: users get no signal, so they have no way to report them.

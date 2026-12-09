# Groups and Surface Inventory

Repository-specific inventory used by the third pass of `review-pr`: who depends on existing behavior, and what the diff must touch for a behavior-change row to be required. It goes stale; add a row after every regression retrospective, as described in "Retrospective backfill" in `SKILL.md`.

## 1. Groups: who depends on existing behavior

### Clients and entry points

| Group | Description | Contract location |
|---|---|---|
| TUI interactive users | Default entry point of `duck` | `apps/duck-code/src/tui/` |
| Print-mode users | `duck -p`, including scripts that parse `--output-format stream-json` output. Script parsers are a secondary group, but output-format changes must be written into the changeset (#3146) | `apps/duck-code/src/cli/options.ts` |
| Desktop and web users | Desktop and web share `apps/desktop/src/renderer`. When changing kap-server's `/api/v1` REST or `/api/v1/ws`, check the calls in this repository under `packages/app-core/src/api/daemon` and the affected UI | `packages/kap-server/src/routes/`, `packages/kap-server/src/transport/ws/`, `packages/kap-server/docs/kap.md` |
| External AI agents and lightweight bots/custom UIs driving through KAP | Drive sessions over plain HTTP (`duck web --json` or `server.token` + `:wait` / `/interactions` / `/turns` / `/prompts` / `/steer`) or `/api/v1/ws`; only core session and conversation-flow interfaces stay backward compatible, and incremental capabilities are discovered via `meta.capabilities`; host-management interfaces are excluded | `packages/kap-server/AGENTS.md`, `packages/kap-server/docs/kap.md`, `skills/use-duck-code/SKILL.md`, `docs/en/guides/other-agents.md` |
| VS Code extension users | Go through the SDK event adaptation layer; the webview has its own rendering contract (#3250: v2 no longer sends the `display` field, leaving cards blank) | `apps/vscode/` |
| ACP client users | Zed and others, `duck acp`. stdio MCP is ACP's default transport and clients send it unconditionally (#3167); the capability matrix is a public promise (#3081) | `packages/acp-server/`, `docs/en/reference/duck-acp.md` |
| SDK callers | Export surface of `@moonshot-ai/duck-code-sdk`; `KimiForCodingProvider` uses the node-sdk local provider contract, and error classes come from agent-core-v2 | `packages/node-sdk/src/index.ts`, `exports` in `packages/node-sdk/package.json`, `packages/node-sdk/src/model-provider.ts` |
| Remote Control users | `duck web --remote-control`; credential slot and relay are selected by login region (#3969) | `packages/remote-control/` |

### Provider dialects

| Group | Description |
|---|---|
| Kimi official | Default path, OAuth-managed login, regional and relay differences |
| `openai` Chat Completions-compatible gateways | The most varied group: relays such as new-api, OpenRouter shape (a `reasoning` string and a `reasoning_details` array coexist, #3900), gateways that only send `reasoning_content`, gateways that strictly validate history messages (#2819), third-party models' handling of `anyOf` parameters (#3383) |
| `anthropic`, `openai_responses`, `google-genai`, `vertexai` | Their own thinking, tool-call, and usage field shapes |
| Custom model configuration | `api_key_env`, models.dev catalog import, manually configured thinking parameters (#3448), `[secondary_model]` and the subagent model pool (#3192, #3903) |

Code location: `packages/agent-core-v2/src/human/llm/requester/bases/`.

### Platforms and environments

| Group | Known sensitivities |
|---|---|
| Windows | Deep paths and recursive-watch pressure (motivation for #3931), drive roots and UNC (#2876), IME composition input (#3915), CSI-u keyboard sequences |
| Linux | Filesystems without hardlinks (#3535), OOM from massive file counts at the root directory (#3892) |
| macOS | Default development environment; most easily mistaken for "all users" |
| Network proxies | Background subagent retries (#3721) |
| Native binary vs npm install | Different startup paths and update mechanisms |
| Installation channel | npm package, native binaries per platform, VS Code marketplace package, bundled web artifacts; determined by release and packaging workflows, and a platform can be lost even if no line in `src/` changes |

### Git repository shapes

| Group | Known sensitivities | Contract location |
|---|---|---|
| Users starting inside a submodule or worktree | `core.worktree` is set; when the path contains symlinks (macOS `/tmp`, linked home, Windows mapped drives), realpath and the literal path differ. The git probe in #3964 failed entirely here and was rolled back with #4013 | `packages/agent-core-v2/src/app/git/gitService.ts` |
| git-lfs and git-crypt users | Filter drivers in `.git/config` carry `required = true`; any hardening that "clears filter commands" makes `git status` fail hard for modified filtered files unless `required` is cleared too. Hit in #3964 and rolled back with #4013 | Same as above |
| Large-repository users | Depend on `core.fsmonitor`; the footer's background git has a timeout budget and silently treats a timeout as clean | `apps/duck-code/src/utils/git/` |
| Repositories requiring signed commits or husky hooks | Any automatic commit path (Tower, etc.) that disables hooks or signing changes the resulting commit | `packages/agent-core-v2/src/features/tower/` |

### Configuration states

| Group | Description | Contract location |
|---|---|---|
| Default-configuration users | Any default flip is a behavior change for them | `packages/agent-core-v2/docs/config-manifest.toml` |
| Experimental flag users | `[experimental]` and `DUCK_CODE_EXPERIMENTAL_*`; flipping a flag's `default` to true is equivalent to releasing it to everyone | `packages/agent-core-v2/src/app/flag/flagRegistry.ts`, each domain's `flag.ts` |
| Legacy flag users | `DUCK_CODE_LEGACY_FLAG` (#3820: silently ignored in TUI and print mode) | |
| Custom agent users | Policies such as `disallowedTools` for `--agent` (#3417) | |
| Users with hooks configured | Event names and payloads are contracts for external scripts; when a hook is configured, the approval panel is not rendered and the call is silently approved (#3888), and v2 does not trigger PreToolUse (#3431) | `packages/agent-core-v2/src/features/externalHooks/internal/types.ts`, `docs/en/customization/hooks.md` |
| Skills, plugins, and MCP users | Includes stdio MCP, user-level skill roots, `[watch]` hot reload (#3931 turned it off by default, #4015 flipped it back on; turning it off also disables AGENTS.md change notifications, and `/reload` only covers config and skills) | `docs/en/customization/` |
| Environment variable users | The same variable must behave consistently in TUI, print mode, and kap-server (#3498: three entry points, two behaviors) | `docs/en/configuration/env-vars.md` |
| Users customizing themes, keybindings, or TUI modes | `tui.toml` | `docs/en/customization/themes.md`, `docs/en/reference/keyboard.md` |

### Data eras

| Group | Description | Contract location |
|---|---|---|
| Sessions written by older versions | Wire logs, turn numbers, compacted transcripts (#3561, #3866, #3922); whether the new version can read them and whether they can be read after rollback | `packages/agent-core-v2/docs/wire-manifest.d.ts`, `packages/agent-core-v2/docs/state-manifest.d.ts` |
| Sessions migrated by `duck migrate` | From `~/.kimi/` to `~/.duck-code/` | `packages/migration-legacy/` |
| Session index | Built-in `node:sqlite` single backend (`database/session-index-v<schemaVersion>.sqlite`, currently `session-index-v4.sqlite`); rebuildable derived cache; when unavailable, degrades to reading authoritative session files directly, and the old `cache/session-index-v1.sqlite` and `cache/query-store/` are not read or written | `packages/agent-core-v2/src/persistence/backends/sqlite/sqliteQueryStore.ts`, `packages/agent-core-v2/src/app/sessionIndex/` |
| Background tasks and cron persistence | Recovery after abnormal exit (#3924) | |
| Directory layout | Any code that reads or writes `~/.duck-code/` | `docs/en/configuration/data-locations.md` |

### External automation

| Group | Contract |
|---|---|
| Scripts parsing `stream-json` | Event shape and order |
| Hook scripts | Event names, payload fields, return-value semantics |
| Consumers of `duck export` | Export format |
| Users who disable telemetry | `KIMI_DISABLE_TELEMETRY` takes effect in all entry points |

### Model behavior groups

Prompt text changes affect all users, and no test can prove "no impact". Groups known to depend on specific sentences:

- Those relying on "do not touch files outside the working directory" (#3879 removed this rule).
- Those relying on "cwd is the project root" (#3929 removed this assertion).
- Plan-mode reminder pacing (#3489).

A prompt change based on external benchmark analysis essentially trades one group's benefit for another group's loss; it must name both sides.

## 2. Trigger clues: if the diff touches this, a behavior-change row is mandatory

| Appears in the diff | Surface it represents | Required check |
|---|---|---|
| `packages/agent-core-v2/src/app/agentProfileCatalog/system.md`, and `packages/agent-core-v2/src/**/*.md` (tool descriptions, reminders, overlays, built-in skills) | Model behavior | Every deleted or changed sentence gets its own row: what behavior did it constrain before, who relied on it, and what constrains it now |
| `packages/agent-core-v2/docs/config-manifest.toml` (generated by `src/app/config/configSectionContributions.ts`, kept in sync by `test/app/config/configManifest.test.ts`) | Config keys, defaults, validation | Default flips and validation tightening must be listed; changing the manifest without updating `docs/en/configuration/config-files.md` is treated as stale docs |
| `packages/agent-core-v2/src/**/flag.ts`, `packages/agent-core-v2/src/app/flag/flagRegistry.ts` | Experimental flags | Flipping `default` is equivalent to releasing to everyone; treat it as a behavior change |
| `packages/agent-core-v2/src/human/utils/watch.ts` (hot-reload switch), and any module-level default constant or `?? true` / `?? false` fallback overridden by a config key | Default value sources | Default flips must be listed; the escape-hatch config path needs a guard test, not just env; whether the escape hatch depends on ConfigService being constructed before consumers |
| `packages/agent-core-v2/docs/wire-manifest.d.ts`, `packages/agent-core-v2/docs/state-manifest.d.ts` | On-disk session format | Can old sessions be read, can they be read after rolling back to the previous version, is there a migration |
| `packages/kap-server/schema/contract.txt`, `packages/kap-server/src/{routes,protocol,transport/ws}/` | Desktop, web, VS Code, and external agents/bots connected through KAP | Check the desktop and web callers in this repository. If the change is part of core session and conversation-flow interfaces (`/sessions`, `:wait`, `:cancel`, `/turns`, `/prompts`, `/steer`, `/interactions`, and core WS conversation frames), check whether existing parameter default semantics remain stable and whether `meta.capabilities` and `packages/kap-server/docs/kap.md` are in sync (first-party management interfaces such as host settings/providers/OAuth/MCP may evolve freely with the product and do not block on external compatibility) |
| `packages/node-sdk/src/index.ts`, `packages/node-sdk/package.json` | SDK export surface | Removing or changing a signature is a breaking change |
| `packages/klient/src/` | Client facade contract beneath the SDK and ACP | A PR that only changes klient does not touch the node-sdk export surface; check behavior changes for the SDK caller and ACP client groups |
| `.github/workflows/release.yml`, `_native-build.yml`, `manual-native-bundle.yml`, `vscode-publish.yml`, `apps/duck-code/scripts/native/`, `apps/duck-code/scripts/check-web-assets.mjs` | Release artifacts | Check by installation method and platform: npm package contents, native binaries per platform, VS Code marketplace package, and bundled web artifacts are all complete |
| `packages/acp-server/` | ACP clients | Check item by item against the capability matrix in `docs/en/reference/duck-acp.md` |
| `apps/duck-code/src/cli/` | CLI arguments, subcommands, `--output-format` | Check against `docs/en/reference/duck-command.md` |
| `packages/agent-core-v2/src/features/externalHooks/` | Hook events and payloads | Check against the event reference in `docs/en/customization/hooks.md` |
| `packages/agent-core-v2/src/human/llm/requester/bases/` | Provider dialect branches | Enumerate which branch each upstream payload shape took before and after the change, especially gateways where multiple fields coexist |
| `packages/agent-core-v2/src/app/git/`, `apps/duck-code/src/utils/git/` | Background git invocation, config overrides, timeouts | Check row by row against the "Git repository shapes" groups: whether a failed pre-check makes all background git silently unavailable; whether overridden config keys include keys such as `required`, `gpgSign`, `hooksPath` that turn "disable" into "failure"; whether all Windows cases are skipped |
| `packages/migration-legacy/`, `packages/minidb/`, any code that reads or writes the `~/.duck-code/` layout | Data eras | Whether old data is still readable and migratable |
| Any environment variable read point added, removed, or semantically changed, regardless of syntax (`process.env.X`, `process.env['X']`, dynamic keys, helpers) and regardless of the `KIMI_` prefix | Environment variables | Check against every entry in `docs/en/configuration/env-vars.md`; whether TUI, print mode, and kap-server are consistent |
| `packages/agent-core-v2/src/app/scopes.ts`, `packages/agent-core-v2/src/features/featureAssemblyService.ts`, config-ready related code | Startup order and lifecycle | Who relied on the original order; #3471 was fully reverted by #3486 34 minutes after merge |
| Reference, configuration, and customization pages under `docs/en/**` | Public promises | Point out both changing behavior without updating docs and changing docs without changing behavior |
| Tests that replace old assertions with new behavior | Direct evidence of behavior change | Map each one to the behavior-change inventory |

## 3. Historical cases: used to calibrate levels

| Type | Case | What was missed at the time | Resulting level |
|---|---|---|---|
| Dialect branch narrowed | Introduced in #3492, reported by users in #3900, fixed in #3910 | The PR body stated "read the string only when the array is absent", but nobody asked who sends both fields at once | L2 with no escape hatch; silently dropped input raises it to L3; OpenAI-compatible gateway group |
| Default flipped | #3931, flipped back to on by default five days later in #4015 | The changeset only stated the new default and did not say that editing config, skills, AGENTS.md, agent files, or mcp.json during a run would no longer take effect automatically; AGENTS.md change notifications stopped working, and `/reload` and `/new` did not reread AGENTS.md; review did not cover the behavior change | L1 with an escape hatch, but editing files had no effect and gave no signal, so silent raises it to L2; the changeset did not state the lost behavior, and the config-path escape hatch had no guard test |
| Prompt sentence deleted | #3879, #3929 | "No test references this sentence" was treated as evidence of no impact | L2 with no escape hatch, all users; behavior is publicly visible, so not silent |
| Refactor dropped functionality | Introduced in #2961, reported by users in #3081 and #3167, fixed in #3183 | The refactor removed ACP's local execution fallback and stdio MCP acceptance while the documented promise remained | L3, functionality entirely unusable, ACP group; the error is loud but there is no escape hatch |
| Port missed items | #3498, #3098, #3250, #3431, #3820 | Present in the v1 path but missing in the v2 path: env variables, context usage, card fields, hooks, legacy flags; nobody listed the old path's feature inventory | L2 with no escape hatch; silently ignored configuration raises it to L3 |
| Fix introduced timing change | #3471 was reverted by #3486 34 minutes after merge | Deferred assembly changed the startup order | All users |
| Output contract changed silently | #3146 | Headless event output changed with no changelog | L2, script parsers |
| Silent approval | #3888 | When a hook was configured, the approval panel was not rendered and pending calls were silently approved | L3, security boundary |
| Security tightening collateral | #3964 (2.1.0), fully rolled back two days later in #4013 | The blind review listed four items: the background git probe failed entirely under submodules + symlinked paths; `git status` failed hard in repositories with `required = true` filter drivers; print, ACP, and SDK had no trust entry point, so `additional_dir` was silently empty; a `~` entry invalidated the entire local.toml and exited silently. The PR body did not list any group | L3 candidate; all four had no escape hatch and the changeset did not mention them; after rollback the code is no longer on main |

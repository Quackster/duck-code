# Docs Agent Guide

This file supplements the root `AGENTS.md` and covers only the docs site under `docs/`.

This repository builds the docs site with VitePress. User-facing pages live under `docs/en/`; add and update content there.

When writing and reviewing pages, check formatting, page structure, and examples against the [docs writing guide](../.agents/skills/gen-docs/references/writing-guide.md), and go through its checklist before delivering.

## Structure

- Pages live under `docs/en/`, and their paths and file names follow the site hierarchy.
- The main sections (navbar + sidebar) are:
  - Guides covers getting-started, migration, use-cases, interaction, sessions, worktrees, tower, web, remote-control, remote-environment.
  - Customization: mcp, skills, plugins, agents, hooks, ides, other-agents, themes
  - Configuration: config-files, providers, overrides, env-vars, data-locations
  - Reference: duck-command, tools, slash-commands, keyboard
  - Release notes: changelog
- The navbar and sidebar are defined in `docs/.vitepress/config.ts`. New or renamed pages must be configured there.
- The user guide for connecting external agents to Duck Code lives in `docs/en/customization/other-agents.md`. `skills/use-duck-code/SKILL.md` is a cross-version public skill, copied to `/skills/use-duck-code.md` at build time. `packages/kap-server/docs/kap.md` is the KAP protocol guide matching the running version, served by the service via `GET /api/v1/kap.md`. Don't write endpoint-specific payloads in the public skill; let agents read API usage (`GET /api/v1/kap.md`) and field definitions (`GET /openapi.json`) from the running service.

## Single Source of Truth

- **Changelog page**: `docs/en/release-notes/changelog.md` is the single source of truth. The changelog is currently generated manually by running a skill after each release, and that skill syncs content from the CLI package's `CHANGELOG.md`.
- **All other pages**: every page lives under `docs/en/`, and paths, titles, and section structure follow the site navigation.

Before a release, make sure the docs match what ships. Check the pages you changed for accuracy, correct terminology, and dead links.

## Writing Process

- Every page follows the section order already established by neighboring pages. The changelog is the exception, because it is generated from release history.
- Other pages: edit the page in place under `docs/en/`.

Before rewriting a page, always: (1) understand why the original page has its current structure, (2) identify what readers really need to know, (3) sketch the section structure, then (4) fill in the content. Skipping steps 1–3 loses content while reformatting.

## Readers

Duck Code docs serve two overlapping groups of readers. Write for both at the same time.

**Technical users**: familiar with terminals, config files, API keys, and environment variables. Give them commands and paths directly; don't explain the basics.

**Non-technical AI users**: product managers, designers, operations staff. They use AI tools but aren't familiar with terms like "stdin", "exit code", or "regex". They mostly use the product through VS Code or config files rather than writing scripts.

Both kinds of readers behave the same way: they arrive with a specific goal, scan headings and first sentences before reading on, follow steps in order, and copy-paste code blocks directly. The moment they hit an unexplained term, they leave the page.

**Writing goals**:
- Technical users: finish a task in 5 minutes, no fluff.
- Non-technical users: copy-paste their way to a working setup and roughly understand what it does, without needing to understand the underlying mechanics.

**Terminology rule**: the first time a term appears, add a plain-language explanation in parentheses. After that, use the term normally.

> Example: `stdin` (the channel a program reads input from), `exit code` (the status number a program returns when it finishes; 0 means success).

## Naming Conventions

- File names use kebab-case.
- Section names stay consistent and match the sidebar titles.
- Mark flags, commands, subcommands, command arguments, file paths, code identifiers, type names, field names, field values, and keyboard shortcuts with backticks.

## Wording Conventions

- Don't change H1 titles or navbar/sidebar labels.
- English H2+ headings use sentence case (capitalize only the first word, except proper nouns). Treat "Wire", "Plan mode", "Thinking mode", and the permission mode names "Always Ask", "Ask When Needed", "Never Ask" as proper nouns; don't treat "agent" as a proper noun.
- Use `API key`; keep `JSON`, `JSONL`, `OAuth`, `macOS`, `Node.js`, `npm`, `pnpm`, and `TypeScript` as-is.
- Use straight double quotes for quotations: `"quoted content"` (no curly quotes).
- When both apply, prefer "terminal" over "command line" (for example, "runs in the terminal", "terminal UI", "terminal operations").
- Use "tool call", not "tool use".
- Mark tool names with inline code (for example, `Read`, `Grep`, `Bash`).

### Kimi Platform Rules

There are two distinct platforms, and they must never be mixed up:

| | Duck Code platform | Kimi Open Platform |
|---|---|---|
| Target users | Individual developers, subscription-based | Enterprise / product integration, billed per token |
| OpenAI-compatible base URL | `https://api.kimi.com/coding/v1` | `https://api.moonshot.cn/v1` |
| Anthropic-compatible base URL | `https://api.kimi.com/coding/` | Not supported |
| API key entry point | [Duck Code Console](https://www.kimi.com/code/console) | [platform.kimi.com](https://platform.kimi.com) |

Rules:
- When writing docs for Duck Code CLI or VS Code: always use `api.kimi.com/coding/…`. Never write `api.moonshot.cn` in this context.
- When writing docs for Open Platform integration: use `api.moonshot.cn/v1`.
- Distinguish the contexts explicitly: "in Duck Code CLI / VS Code" versus "in third-party tools / your own product".
- Full product names: **Duck Code CLI** and **Duck Code for VS Code**. Don't abbreviate them to "Kimi CLI".

## Formatting Choices

- Use ordered lists for sequential operations, with no nested lists in steps. Use unordered lists for independent items, tables for multi-dimensional comparisons, and paragraphs to explain reasons.
- Mark fenced code blocks with a language, except for natural-language prompts. Use callouts with short category titles and put detailed explanations in the body.
- Link to a specific page or section when a concept first appears. When rewriting, verify where the original content went and explain intentional removals in the PR.

## Build and Preview

- Docs are built by VitePress from `docs/`.
- Common commands (run from the `docs/` directory):
  - `npm install`
  - `npm run dev`
  - `npm run build`
  - `npm run preview`
- Build output is in `docs/.vitepress/dist`.

## Changelog Sync

- The changelog generation process is described in the `sync-changelog` skill.

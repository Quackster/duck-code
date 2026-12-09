---
name: gen-docs
description: Update Duck Code CLI user documentation after meaningful code changes that affect product behavior or user experience.
---

# Gen Docs

## Overview

Update the affected user documentation under `docs/en/` in the same change.

Use this skill to update the corresponding documentation whenever the codebase has changes that affect product behavior or user experience. The documentation is English-only and every page lives under `docs/en/`.

Read `docs/AGENTS.md` for the docs structure, naming conventions, and wording rules. Use the [writing guide](references/writing-guide.md) for page structure, examples, and the review checklist.

For the CLI documentation changelog or the desktop update dialog, follow [sync-changelog](../sync-changelog/SKILL.md).

## Workflow

1. **Inspect changes**

   - `git log main..HEAD --oneline` — commits on the current branch
   - `git diff main...HEAD --stat` — committed changes since the branch diverged
   - `git status --short`, `git diff`, and `git diff --cached` — new files and local changes awaiting commit
   - `ls .changeset/*.md` (excluding `README.md`) — pending changeset entries

2. **Understand user-facing impact**

   For each change, read the actual implementation when needed; **do not infer behavior from commit messages or PR titles alone**. Skip:

   - Internal refactors with no externally visible behavior change
   - Tests, CI, type-only changes
   - Tooling / build-system changes that do not change how users invoke the CLI

   If after the scan you conclude there is no user-facing impact, say so and stop.

3. **Update user docs**

   Following the rules in `docs/AGENTS.md`, edit the affected pages under `docs/en/`. Match terminology with the existing wording in surrounding pages and with the naming and wording conventions in `docs/AGENTS.md`.

   Cover all relevant sections:

   - Guides (getting-started, use cases, interaction, sessions, web, print, IDE integration, other agents — keep `skills/use-duck-code/SKILL.md` and `packages/kap-server/docs/kap.md` aligned when local server bootstrap or core KAP capabilities change)
   - Customization (skills, agents, MCP, hooks, plugins, etc.)
   - Configuration (config files, env vars, providers, data locations)
   - Reference (CLI subcommands, slash commands, keyboard shortcuts)

4. **Review the affected pages**

   Check each changed page against the implementation and follow the [writing guide’s review checklist](references/writing-guide.md#checklist).

## Rules and conventions

- **Terminology**: Follow the naming and wording conventions in `docs/AGENTS.md`. Use the terms already used by neighboring pages; do not invent synonyms.
- **English only**: Edit the pages in place under `docs/en/`; do not create translated copies or mirror directories.
- **Scope discipline**: Only update sections affected by the recent changes. Do not opportunistically rewrite unrelated docs.
- **Public examples**: Never write real internal endpoints, key names, account names, or service names into docs. Use neutral placeholders such as `https://api.example.com/v1`, `https://registry.example.com/v1/models/api.json`, `example.test`, and `YOUR_API_KEY`.
- **Breaking changes**: In each affected guide or reference page, explain the previous behavior, who is affected, and how to migrate.

## Common mistakes

- Describing what code changed instead of what the user can now do (or can no longer do).
- Adding a new section heading per feature instead of weaving the change into existing prose.
- Inventing new terminology that drifts from the conventions in `docs/AGENTS.md`.
- Using real internal values in examples instead of neutral `example` placeholders.
- Rewriting unrelated sections instead of updating only what the change affects.

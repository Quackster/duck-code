---
name: write-pr
description: "Use when creating or updating a PR in the duck-code repository: how to write a PR description that lets a reviewer understand the change logically and architecturally from the description alone, including the core idea and structure diagram, the Behavior Changes and Affected Users table, visual outlines, and screenshots and recordings of UI/UX changes."
---

# Write a PR Description

Create or update a PR for the current branch. The goal is that a reviewer can read only the description and understand the change logically and architecturally: why it exists, what the core idea is, what the system looks like after the change, what existing users lose, and where to start reading the code.

## Workflow

1. Read the PR template:

   `Read(.github/pull_request_template.md)`

2. Check the pending changes before pushing:
   - When only editing the PR description, go directly to step 3. When an open PR exists, use `gh pr view --json url,number,title,state,baseRefName,baseRefOid` to get the actual target branch and commit, and use `baseRefOid` as `<base-sha>`; if the commit is missing locally, fetch it from the target repository. When creating a new PR, first run `git fetch <target-repo-remote> refs/heads/<target-branch>`, then use the result of `git rev-parse FETCH_HEAD` as `<base-sha>`.
   - On the first check, read `git diff <base-sha>...HEAD`, then combine with `git status --short` to inspect staged, unstaged, and new files intended for this commit. When updating an existing PR, if a duplication check was already done before, only check code changed since then.
   - If the code adds or rewrites a capability that may already exist, or introduces a third-party tool dependency, first use [review-duplication](../review-duplication/SKILL.md) for author self-review. If duplication is found, report to the user with a recommendation per that skill, pause the PR process, and wait for an explicit decision. If the decision is to keep an independent implementation, explain why in Code Changes.
   - Commit this change according to the repository's git conventions. Before every push, run `pnpm run check:duplication <base-sha>`, including commits that only change docs. jscpd compares newly added duplication within the source scope configured in `.jscpd.json`; documentation prose and code blocks inside it are not compared. If the scan scope contains changes outside this commit, run in a clean worktree at the HEAD to be pushed. If jscpd reports newly added duplication, read both locations of `isNew` entries from `.tmp/jscpd/jscpd-report.json`, report to the user per the same process, and wait for a decision. If the user chooses to modify, rerun the check afterward.
   - After the check passes, push the branch. If a new PR needs a number to upload visual evidence, create it now with `gh pr create`; otherwise create it in step 5 when publishing the description.

3. Gather the context needed to explain the change:
   - Read the linked issue and related task artifacts.
   - Read the full diff against the target branch (`git diff <base>...HEAD`) and enough surrounding code to understand behavior and ownership.
   - If the PR already exists, use `gh pr view` to get metadata and the changed file list.
   - If the change alters what users see in the UI or output, prepare visual evidence; see "Visual evidence for UI/UX changes".

4. Write the description following each template section. Write the description in the language the user is currently using, including the behavior-change table; only three things are fixed: the PR title stays an English Conventional Commit, changesets stay English (see the `gen-changesets` skill), and section headings use the template's original text.
   - **Screenshots / Recordings**: The template has no such section. When there are visible UI/UX changes, put it as the first section at the top of the description (before Requirement or Bug) so reviewers see the effect as soon as they open the PR; omit it otherwise. See "Visual evidence for UI/UX changes".
   - **Requirement or Bug**: In two or three sentences, state who ran into what problem and what becomes possible after this PR; if there is an issue, write `Resolve #<number>` and add a sentence of background. Leave the solution to Code Changes.
   - **Bug Reproduction Steps**: Only for bug PRs; write `N/A` for features. If the steps are already in the issue, write `See linked issue`.
   - **Root Cause**: Only for bug PRs; write `N/A` for features. Explain the root cause and whether this is a fundamental fix or a workaround. When the mechanism only becomes clear through timing or state, use a diagram; see "Visual outline of code changes".
   - **Tests**: Required for both bug and feature PRs; choose the layer per "Where tests go" in `tests/AGENTS.md`, one row per item: role (primary guard, addendum, acceptance, variant), the row it hits, file and test title, evidence. Evidence for a bug is that it was red before the fix; evidence for a feature is the commands run and their results. For docs-only or config-only changes with no tests, write `N/A` and the reason.
   - **Code Changes**: First decide whether to establish overall understanding, then describe the concrete changes; see "Explain the change".
   - **Behavior Changes and Affected Users**: Fill in the behavior-change table first, then list affected modules and test coverage; see "Behavior changes and affected users". Coverage only states conclusions: which scenarios have tests and which are unverified.
   - **How This Was Verified**: Write only commands actually run and their results; for anything not run, write `Not verified` and the reason. Put the test file list, full-run results, and fix process in a collapsible block.
   - **Checklist**: Check every applicable item.

5. Publish the description:
   - If the description contains images, upload them first per "Visual evidence for UI/UX changes" and replace them with real links.
   - Save to a temporary file first, then use `gh pr edit <number> --body-file <path>` or `gh pr create --body-file <path>`.
   - Confirm the update succeeded.

## Behavior changes and affected users

This section answers one question: after merge, what will existing users lose. Most past regressions in this repository came from nobody answering this question, not from logic errors.

Criterion: **any input that worked before the change (config key, environment variable, CLI argument, provider response shape, session data written by an older version, client request, hook payload) must behave the same after the change, unless the change is explicitly declared here with an escape hatch.**

How to write it:

1. List every observable behavior the diff changes, one per row. Include those you consider "unchanged" but whose branch conditions moved: will new conditions hit existing inputs before old ones; who was reaching a branch that is deleted or narrowed. Internal packages ship in the CLI release package, so "internal" does not mean users cannot notice. Use the PR description's language for the table; the example below is in English only to show the shape:

   | Behavior | Before | After | Who relies on the old behavior | Escape hatch |
   |---|---|---|---|---|
   | reasoning parsing when `reasoning_details` is an array | string `reasoning` also read | string ignored | OpenAI-compatible gateways that send both (OpenRouter dialect) | none |

2. Name the group; do not write "some users". Take it from `.agents/skills/review-pr/surfaces.md`: clients (TUI, print mode, desktop and web, VS Code, ACP, SDK), provider dialects, platforms, configuration states, data eras, external scripts.

3. If prompt text (system prompt, tool descriptions, reminders) changed, each sentence gets its own row: what behavior it constrained before, who relied on it, and what constrains it now. "No test references this sentence" is not evidence of no impact.

4. If an old path is replaced or bypassed (port, runtime binding, protocol replacement), additionally list the old path's feature inventory: which environment variables it recognized, what fallbacks it had, which inputs it accepted, and where each item lives in the new path.

5. If there truly is no observable change, write `None` and explain the evidence: which branches, defaults, and contract files were not touched.

6. After the table, list affected modules and the test coverage corresponding to each row. For a default flip or removed behavior, there must be a test that pins the old behavior for the unaffected group, and the changeset must state what users lose; see the `gen-changesets` skill. When there is no escape hatch, ask a maintainer to explicitly sign off in the PR.

## Explain the change

Code Changes should let a reviewer understand this PR logically and architecturally without reading the diff. First decide whether to establish overall understanding first:

- Needed: the change spans multiple modules, introduces new concepts, new data flows, or a new deployment shape, replaces an old path, or the diff is too large for a reviewer to know where to start.
- Not needed: changing one point within an existing structure, such as fixing a condition. Use "Visual outline of code changes" directly to describe the change.
- When unsure, ask yourself: can the reviewer understand the concrete changes without first knowing what the system looks like after the change?

When needed, write in the following order, omitting parts with no content:

1. **Core idea**: An opening paragraph that explains the approach to the problem, the key changes to the system, and what it means for existing users. The standard is that reading this paragraph alone lets someone restate the PR.
2. **Concepts**: When introducing or changing concepts, define them first, one per line: `Concept | What question it answers | After this PR`.
3. **Structure diagram**: Use Mermaid to draw what the system looks like after the change: modules, responsibilities, data flow, or deployment topology. Nodes are modules and responsibilities, not function names. Follow the diagram with one or two sentences explaining why it is organized this way.
4. **Key decisions**: `Decision | Chosen | Not chosen | Rationale`. List only decisions a reviewer might ask "why not…" about. Rationale must come from the author's real considerations; if a reason was not mentioned in conversation or the issue and you inferred it from code, confirm with the user before writing it.
5. **Walkthrough**: Pick a typical scenario and walk through the new path with a `sequenceDiagram`. Omit when the structure diagram already explains the flow.
6. **Reading guide**: List core files in reading order, each with one sentence on "what reading it tells you"; then list in one sentence the parts that can be skimmed, such as parameter pass-through, wiring, renames, wholesale deletions, tests, and docs.

Then describe the concrete changes with a visual outline. With a reading guide, the file-tree diff can usually be omitted.

Follow these regardless of PR size:
- Diagrams state facts; sentences explain causality. Follow every diagram or table with one or two complete sentences explaining "because, therefore, rather than"; do not pile noun phrases and function names into one line.
- Explain a new term the first time it appears.
- Keep only what is needed for understanding in the body. Put secondary sub-flows, long lists, and verification processes in `<details><summary>Title</summary>…</details>` collapsible blocks; leave a blank line after `</summary>` so the Markdown inside renders.

## Visual outline of code changes

Use structured views for concrete changes, with one or two sentences explaining causality. Use the smallest combination that explains the implementation; omit categories that did not change.

Use a pseudocode diff for logic or algorithm changes:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

Use a call-tree diff for runtime control flow:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

Use a shallow file-tree diff for file responsibility changes:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

Use a tree diff for component or UI structure changes:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

Use Mermaid `sequenceDiagram` for interactions and timing between components, especially useful for explaining a bug mechanism:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

Use `flowchart` for branch decisions and `stateDiagram-v2` for state transitions:

```mermaid
flowchart TD
    A[tool output arrives] --> B{hides 2+ lines?}
    B -- yes --> C[collapse with hint line]
    B -- no --> D[show all lines]
```

Use a code block in the corresponding language for key data-structure or type changes:

```ts
interface SessionEvents {
  onTurnStart(cb: (turn: Turn) => void): void;
  onTurnEnd(cb: (turn: Turn) => void): void;
}
```

Rules for visual outlines:
- When the focus is "what changed" and the surrounding shape already exists, use a `diff` block.
- When most of it is new content, or diff notation would hide ownership and order, use a full target shape in the corresponding language or a `text` block.
- Explain in the easiest-to-understand order: files first or data structures first, whichever fits.
- Diagrams save reviewer time: do not draw what one or two sentences can explain; one diagram should explain one thing, and split it when there are so many nodes that readers have to search back and forth.
- Talk like one person to another: simple, coherent, concise.
- When drawing with Mermaid, mind the syntax (quote node and edge labels containing special characters, avoid reserved-word IDs and English semicolons), and open the PR page after publishing or updating the description to confirm diagrams render correctly; fix errors before delivering.

## Visual evidence for UI/UX changes

When what users see changes, let the reviewer see the before and after directly instead of describing it only in words. Scope: TUI (`apps/duck-code/src/tui`, `packages/pi-tui`), `apps/vis/web`, `apps/vscode/webview-ui`, `web-dist` sync, and user-visible text output (print-mode output, error messages, CLI help).

Choose the lowest-cost form that explains the change:

| Form | Applies to | How to obtain |
|---|---|---|
| Terminal text snapshot (`text` code block) | TUI layout, copy, alignment, collapsed truncation | Render with `packages/pi-tui/test/virtual-terminal.ts`, or copy the screen content after a real run |
| Screenshot | Colors, themes, web and webview UI | Take a screenshot after a real run |
| GIF | Only for interaction and timing: key presses, expand/collapse, streaming output, animation | Record if a screen recorder is available; otherwise fall back to key-frame screenshots or text snapshots, and do not install a tool just for this |

How to write it:
- Put it as the first section at the top of the description (before Requirement or Bug), with the heading `## Screenshots / Recordings`.
- Put before and after side by side in a two-column table; for an entirely new UI, include only the after state. Precede each group of images with one sentence saying where to look.
- Evidence must come from a real run or test render on the PR branch; do not fake it with hand-drawn diagrams. Keep text snapshots as-is and do not manually adjust alignment.
- Record only the few seconds of a GIF that explain the problem, and keep the size within a few MB.
- Put assets in `.tmp/pr-media/` first; do not commit them to the PR branch.

Upload: `gh` cannot upload images as GitHub attachments, so push assets to an isolated branch named `pr-assets` on origin dedicated to images, stored under `<number>/<file>`. Run from the repository root:

```bash
url=$(git remote get-url origin)
dir=$(mktemp -d) && cd "$dir" && git init -q
git fetch -q "$url" pr-assets && git checkout -q FETCH_HEAD  # base on the latest commit of the shared branch, keeping all existing assets
mkdir -p <number> && cp "$OLDPWD"/.tmp/pr-media/<files> <number>/
git add <number> && git commit -qm "chore: add screenshots for #<number>"
git push -q "$url" HEAD:refs/heads/pr-assets || {
  git fetch -q "$url" pr-assets && git rebase -q FETCH_HEAD && git push -q "$url" HEAD:refs/heads/pr-assets
} && git rev-parse HEAD  # output <sha> for links only after the push succeeds
```

Reference images as `![description](https://github.com/Quackster/duck-code/blob/<sha>/<number>/<file>?raw=true)`.

- Use `<sha>` in links, not the branch name: when updating the same `<number>/<file>` later, referencing the branch name would change old images.
- Concurrent uploads may be rejected; the command above automatically fetches, rebases, and retries once, and only outputs `<sha>` when the push succeeds. If the rebase conflicts, run `git rebase --abort` first and do not force push.
- Only push the shared `pr-assets` branch; do not create per-PR `pr-assets/<number>` branches or releases. CI triggers only on pushes to `main` and `release/*`, so `pr-assets` does not run CI.
- Do not force push, and do not delete this branch after merge, or the referenced commits become unreachable and images break.
- This repository is public, so uploading publishes the material. Check every image before uploading: use a neutral workspace and sample data; the image must not contain local username paths, API keys, real session content, or internal identifiers such as internal domains or unreleased model names.
- When working with a human in the session, list the files to upload and wait for confirmation before pushing.

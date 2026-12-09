---
name: review-pr
description: 'Use when reviewing a PR in the duck-code repository: check the description against the diff section by section, and run a separate "regression and user impact" review that assigns an impact level and produces a review summary in the language the user is currently using.'
disable-model-invocation: true
---

# Review PR

Most past regressions in this repository were not logic errors. The change was correct relative to its own intent, but it silently altered behavior that some existing group relied on: a dialect branch narrowed, a default flipped, a system-prompt sentence was deleted, a refactor or port dropped functionality from the old path, or a fix introduced a startup-order change. Generic review treats these "intentional feature changes" as out of scope for bugs, so this skill makes them a separate pass.

There is one criterion: **any input that worked before the change (config key, environment variable, CLI argument, provider response shape, session data written by an older version, client request, hook payload) must behave the same after the change, unless the PR explicitly declares the change and provides an escape hatch.**

## Workflow

1. Fetch PR metadata and description:

   ```bash
   gh pr view <number> --json title,body,url,files,additions,deletions,baseRefName,headRefName
   ```

2. Read the full diff (for large PRs, read it in batches by file):

   ```bash
   gh pr diff <number>
   ```

3. Read enough surrounding code to verify every claim in the description. The diff alone does not show who reached a branch before the change.

4. **First pass: classify.** Determine the change type to decide the depth of the third pass; see "First pass: classify".

5. **Second pass: check the template section by section.** See "Template section-by-section check".

6. **Third pass: regression and user impact.** Run it in a separate subagent when possible: give it only the PR number, base and head, a two- or three-sentence summary of the change, and the path to `surfaces.md`; do not give it the author's conclusions about impact scope. Let it build its list independently from the diff and code first, then compare with the author's table. If no subagent is available, do the same order yourself: build the list first, then read the author's table. See "Third pass: regression and user impact".

7. Write the review summary in the language the user is currently using, in the format described in "Output".

## First pass: classify

| Change type | Third-pass depth |
|---|---|
| Purely internal refactor, tests, docs, test CI | Only provide evidence that "there is no observable change": which branches, defaults, and contract files were not touched |
| Release and packaging: release, native builds, VS Code publish workflows, packaging scripts, web artifact sync | Do all of it; split groups by installation method and platform: npm package, native binaries per platform, VS Code marketplace, bundled web artifacts |
| New feature that does not touch existing paths | Only check whether the new branches take over existing inputs: do new conditions come before old ones? |
| Behavior change, default flip, validation or permission tightening or loosening | Do all of it |
| Prompt text changes: system prompt, tool descriptions, reminders, overlays, built-in skills | Do all of it, and each changed sentence gets its own row |
| Port, replacement of an old path, large refactor: v1 to v2, runtime binding, protocol replacement | Do all of it, and require the author to provide an inventory of the old path's features |
| Changes to protocol, on-disk format, SDK exports, hook payloads, CLI contract | Do all of it, and name consumers outside the repository |
| Fix that changes startup order, lifecycle, or async timing | Do all of it; focus on who relied on the original order |

A PR can belong to multiple types; use the heaviest one.

## Third pass: regression and user impact

### 1. Behavior change inventory

List every observable behavior the diff changes, including those the author calls "unchanged" and those the author considers "internal". Internal packages ship in the CLI release package, so "internal" does not mean users cannot notice.

For each row record: behavior, before, after, change type (added / modified / removed / default flipped / tightened / loosened), evidence (one `file:line` before and one after the change; when one side does not exist, give the reachable path).

How to read:

- For every deleted or narrowed branch, condition, default, or sentence, ask "who reached this before the change, and where do they go now".
- For every new branch or condition, ask "which existing inputs will now hit the new branch first". The regression in #3492 happened this way: the string field was no longer read when the array field was present, while OpenRouter-shaped gateways send both.
- Test changes that "replace an old assertion with the new behavior" are direct evidence of a behavior change; map each one to the inventory.
- First check whether the diff file list hits any "trigger clue" in `surfaces.md`. Every matched surface must have a corresponding row in the inventory; otherwise it is a missing item.

### 2. Affected groups

Map each row to a concrete group in `surfaces.md`, and write the group name plus evidence that the group exists: a docs page, an issue, a config example, a provider payload shape. If no group can be found, do not make it a finding; put it under "needs author confirmation".

### 3. Impact level

The level is determined only by the facts of the change, not by remediation status such as changesets, docs, or tests. Three-step determination:

1. Data loss, a loosened security boundary, unreadable old data, or a group's functionality becoming entirely unusable: L3 directly.
2. Otherwise, noticeable with a one-step escape hatch (config, env, flag): L1; noticeable with no escape hatch and the old behavior unrecoverable: L2; no observable change: L0.
3. Silent upgrade: user-provided input (config, environment variable, data, request field) is ignored or dropped with no error signal, so users cannot discover it themselves: raise one level, up to L3. A change that is publicly visible and that users can see in output is not silent.

Breadth has three tiers, and you must name the group: all users / a class of configuration or platform users / edge environments.

Each row is graded separately; the PR's level is the highest. Rationale for the silent upgrade: no signal means no report, and the regression survives until someone stumbles on it.

### 4. Remediation check

Four fixed questions; answer yes / no / not applicable for each with evidence:

- Escape hatch: is there a config, env, or flag that restores the old behavior?
- Changeset: does it state what users **lose**, not just what the new default is; when there is no escape hatch, does it say the old behavior cannot be restored?
- Old data and old clients: are sessions written by older versions, migrated data, and clients from the previous release (desktop, web, VS Code, ACP) still usable; is rolling back to the previous version safe?
- Guard test: is there a test that pins the old behavior for the **unaffected group**?

One more question: whether the promises for this surface in `docs/en` are updated in sync.

### Handling requirements by level

- L3: recommend blocking. A guard test must be added, and an escape hatch, flag gate, or migration must be provided; neither can be omitted.
- L2: a maintainer must explicitly sign off in the PR; the changeset must state the lost behavior; docs must be updated in sync.
- L1: checking the changeset and docs is enough.
- L0: one sentence explaining why it is L0, with evidence.

### Boundary between findings and "needs author confirmation"

- A finding must have both: one `file:line` of evidence before and after the change, and a named group plus evidence that it exists. If either is missing, downgrade to "needs author confirmation". When a whole file is added or an entire implementation is deleted, one side is naturally empty; in that case, give the existing side plus a `file:line` of the reachable path that is affected.
- "Needs author confirmation" has at most 5 items, sorted by possible impact level; report only the count for the rest.
- Do not report: problems that existed before the PR (if severe, a single "incidentally noticed" sentence), problems lint and type checks would catch, style issues.
- Do not treat these as evidence of "no impact": the author says "unchanged", no test references the deleted sentence, the change is only in an internal package.

## Template section-by-section check

Use the template's original section names: `Requirement or Bug`, `Bug Reproduction Steps`, `Root Cause`, `Tests`, `Code Changes`, `Behavior Changes and Affected Users`, `How This Was Verified`, `Checklist`.

Old PRs that still use the `Impact Scope` section are checked against the "Behavior Changes and Affected Users" standard.

### Requirement or Bug

- Is the linked issue valid and relevant?
- Without an issue, is the requirement stated clearly in one or two sentences?

### Bug Reproduction Steps

- Bug PRs: are the steps clear and reproducible?
- Can the bug be confirmed on the base branch by following the steps?

### Root Cause

- Bug PRs: is the root-cause explanation convincing?
- Does the described root cause match the diff?
- Is it a fundamental fix or a workaround, and is that stated clearly?

### Tests

- Does each row hit the right row in "Where tests go" in `tests/AGENTS.md`? A test placed higher or lower than that row is a finding.
- Bug PRs: does every guard have proof that it was red before the fix? A test guard without proof is a finding; if the author says it is still green after reverting the fix, the test does not reproduce the original failure.
- Feature PRs: is there an acceptance test that walks the normal path? Are variants placed at the lowest layer that can reproduce them instead of being piled into a new E2E?
- Do the test files and titles in the table actually exist in the diff?

### Code Changes

- Does the description match the actual diff?
- Is the visual outline (diff block, call tree, file tree) accurate and helpful?
- Is the approach sound? Is there a simpler alternative?
- Are there edge cases the author missed?

When the diff adds or rewrites logic that may already exist (for example protocol clients, test drivers, normalization, or UI components), or introduces third-party tool dependencies, use [review-duplication](../review-duplication/SKILL.md) to check existing capabilities and include evidence-backed conclusions in this section.

### Behavior Changes and Affected Users

- Compare the independently built third-pass inventory with the author's table row by row: behaviors the author omitted are findings; items the author wrote but you could not find evidence for go to "needs author confirmation".
- Are groups named, or does it just say "some users"?
- Where `None` is written, does the evidence hold?
- Do the affected modules and test coverage match the diff file list? Are there risky untested paths?

### How This Was Verified

- Does it list commands actually run and their results, or just a vague "tests pass"?
- Per "Verification before finishing" in the root `AGENTS.md`, were all checks required for this diff run? For any not run, is "Not verified" written with a reason?
- For changes touching paths, subprocesses, shells, or terminal input, does it state which platforms were verified?

### Checklist

- Are all applicable items checked?
- Do you agree with items marked "not needed"?

## Output

Write in the language the user is currently using, in the following order:

```markdown
## Conclusion
One sentence: ready to merge / needs changes / recommend blocking. Include the PR impact level and change type.

## Regression and User Impact
- Change type: …
- Impact level: Lx (breadth: …; silent: …)

| Behavior | Before | After | Affected group | Evidence | Level | Escape hatch |
|---|---|---|---|---|---|---|

Remediation check:
- Escape hatch: …
- Does the changeset state the lost behavior: …
- Old data and old clients: …
- Guard test: …
- Docs: …

Needs author confirmation (at most 5):
1. …

## Template Section-by-Section Check
Explain for each section whether it is sufficiently filled in, and point out omissions, inaccuracies, and inconsistencies with the diff.

## Items That Need Changes
An actionable list; write "None" if there are none.
```

## Retrospective backfill

After every production regression retrospective, add newly discovered groups or trigger clues to `surfaces.md`, and add a row to its "Historical cases" section. An inventory that is not updated will go stale.

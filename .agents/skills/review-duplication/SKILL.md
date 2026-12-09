---
name: review-duplication
description: Find reusable interfaces before implementing in Duck Code, and identify duplicate implementations during pre-PR self-review or PR review.
---

# Check for Duplicate Implementations

When used standalone, start from the capability or code the user specifies. During PR review, use the code diff against base as the entry point, and start re-review from code changes since the last review. The subject is implementations in source code; documentation prose and code examples inside it do not count as duplication. Evidence may cross packages, and comments should land on problems introduced, triggered, or amplified by this change.

## 1. Extract the core logic

Describe in the caller's language what the new code is responsible for, which inputs it accepts, and what results it promises. Replace business names with searchable clues, such as protocol paths, field names, underlying APIs, data structures, or component interactions. Even when `jscpd` finds nothing, these clues can locate parallel implementations written differently.

## 2. Locate ownership and trace dependencies

First determine who most likely maintains this capability, then trace from the definition to actual callers. Start from the project map in the root `AGENTS.md` and the public exports of the relevant packages. For example:

- For sessions and protocols, first distinguish server-side implementation, client operations, and test drivers. Test drivers live in `packages/testkit`, the KAP server in `packages/kap-server`, and desktop and web session logic in `packages/app-core`.
- For components, first distinguish terminal and graphical UI. TUI lives in `apps/duck-code/src/tui` and `packages/pi-tui`; product components for desktop and web live in `packages/app-components`, and base components in `packages/app-ui`.
- For configuration, services, or general algorithms, trace from the consumer's import to the owning domain, and check who interprets the configuration, who maintains state, and who provides the interface.

When a new third-party import appears, search the repository for other uses of the same dependency and determine whether the project already has a wrapper. For hand-written algorithms, check the target package's `package.json`, exports, and runtime environment, and confirm whether an existing dependency or standard-library API covers the required behavior. If the dependency appears only in other workspaces or the lockfile, also verify whether the target package can use it directly.

## 3. Search and compare candidate implementations side by side

When clues are clear, use `rg` directly to search symbols, APIs, or field names. To broaden the search, try synonymous naming, the same underlying call, and the behavior described in test names and assertions. Per KC conventions, contract vocabulary can be supplemented from the design or protocol docs pointed to by the nearest `AGENTS.md`; verify conclusions back in code and callers.

For cross-package investigation, prefer delegating candidate location to an available read-only subagent. Give it the change location, the responsibility to find, search clues, and package boundaries, and ask it to return candidate symbols, file locations, and actual callers. If multiple candidates need item-by-item comparison, delegate another read-only comparison with the same set of inputs and ask it to explain behavioral differences and reusable parts. When delegation is unavailable, do the same search and comparison directly.

## 4. Verify whether reuse is appropriate

Compare results for the same inputs and boundary behaviors callers depend on, such as pagination, cancellation, error reporting, and resource release. Then check applicable local conventions: whether errors go through the same reporting path, whether a store or service already owns state, and whether the UI uses the theme and components of its surface. Point out the concrete impact of these differences on callers.

Check dependency direction and public entry points to decide whether to reuse directly, extend an existing interface, or keep two independent contracts. For example, when testkit needs to start product code, the caller should inject the entry point. Two places that happen to call the same underlying API may still need different lifecycles.

## 5. Report to the user and wait for a decision

When duplication is found, verify read-only first, then report call sites with the same cause together in the current conversation. Whether from code comparison or a jscpd hit, state:

- The repository-relative paths, line numbers, and symbols on both sides, and the responsibility they share.
- Whether the two behaviors are consistent. If they differ, give the trigger conditions, affected callers, and consequences; clearly mark anything not yet verified.
- How you suggest handling it, the rationale, and the main cost. For example, reuse an existing interface directly, extend the interface, or keep both implementations because caller contracts differ. State which you recommend and ask the user to decide.

Only make the corresponding change after the user makes an explicit choice. While waiting, do not refactor on your own, commit fixes, or adjust detection rules to let it pass.

For example, if a cold-recovery test reads the full history with one GET, you can report: "When history exceeds one page, this assertion only verifies the current page. The existing `KapHarness.turns()` in `packages/testkit/src/kap/harness.ts` follows `before_ordinal` to fetch every page. Let the subprocess driver also call this pagination logic, and verify recovery with history spanning two pages." In a formal review, add the call sites and line numbers from that diff.

When used standalone before implementation, just list candidate interfaces, requirements already covered, and parts that still need to be added.

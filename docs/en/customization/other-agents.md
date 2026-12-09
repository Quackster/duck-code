# Working with Other Agents

Duck Code CLI and the Duck Code desktop app include a built-in **Kimi Agent Protocol (KAP)** local server, allowing other AI agents — such as Claude Code, Codex, and Cursor — to interact directly with your local Duck Code: handing off sessions in either direction, organizing session history across workspaces, or assembling an Agent Team for multi-round plan discussions.

## Choosing an integration method

| What you want to do | Protocol & usage | Characteristics |
| --- | --- | --- |
| Run one-shot tasks such as benchmarks or fire-and-collect prompts | `duck -p` — see [Print mode](../reference/duck-command.md#print-mode) | Executes a single unattended prompt and exits once finished. |
| Embed Duck Code into another client such as an IDE or custom client | ACP via `duck acp` — see [Duck Code ACP](../reference/duck-acp.md) | Connects to ACP-capable editors (Zed, JetBrains, etc.), bound to the host window with editor-delegated file and terminal operations. |
| Collaborate across agents or manage sessions | Kimi Agent Protocol (this guide) | Connects to your local Duck Code for richer multi-turn workflows: bidirectional session handoff, cross-workspace session cleanup, and Agent-to-Agent discussions. |

## Prerequisites

- **Version requirements**: Duck Code CLI >= v2.7.0; Duck Code Desktop >= v1.4.0;
- **Logged in or model configured**: Complete login (`duck login`) or configure a model provider beforehand — see [Getting Started](../guides/getting-started.md).

## Usage scenarios

Tell your agent what you want in plain language.

You can install the `use-duck-code` Skill:

Install via CLI:

```sh
npx skills add https://code.kimi.ai/duck-code/skills/use-duck-code.md -g
```

Install via your agent:

> Read `https://code.kimi.ai/duck-code/skills/use-duck-code.md` and save it as a local `use-duck-code` skill.

### Example 1: Session Handoff

Hand off to Duck Code:

> Organize our current goal, modified files, and next steps into a HandOff brief, hand it off to a new session in my local Duck Code to continue, and give me the Session ID.

Pick up from Duck Code:

> Read the session about `[topic or session ID]` in my local Duck Code, understand its current progress and blockers, and wait for my next instructions.

### Example 2: Organize local session history

Review recent sessions across workspaces, replace vague titles, and batch-archive completed sessions:

> Organize my local Duck Code session history across workspaces: rename vague titles with clear ones, archive completed sessions, and summarize the work still in progress.

### Example 3: Assemble an Agent Team to discuss a plan

A minimal example — combine and adapt freely for your workflow:

> Use the `use-duck-code` skill to discuss this plan with Kimi K3.1 Pro for up to 5 rounds, then bring me the conclusion.

## Related docs

- [Print mode](../reference/duck-command.md#print-mode) — one-shot runs, structured JSONL output, and exit codes
- [Using in IDEs](./ides.md) — connect Zed and JetBrains IDEs via `duck acp`

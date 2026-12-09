---
name: check-duck-code-docs
description: Answer questions about the Duck Code product using the official documentation — CLI usage, configuration, slash commands, features, membership and quota, API onboarding, third-party tool setup, and error codes. Use when the user asks how Duck Code works, how to set something up, or what a Duck Code error message means.
---

# Check Duck Code docs (check-duck-code-docs)

Answer Duck Code **product** questions from the official documentation site, not from memory. This skill covers product usage ("how do I configure a provider", "what does this error mean", "how does membership quota work"); it is not for developing the Duck Code repository itself.

## The single source of truth

Official documentation (English):

```
https://www.kimi.com/code/docs/en/
```

Fetch pages with **FetchURL** before answering. All page links below are relative to this base.

## Which page to read for which question

| Question topic | Page (relative to the base URL) |
| --- | --- |
| What Duck Code is; Base URL / API Key; standard vs high-speed model; platform comparison | `./` (home overview) |
| Membership plans, quota and rate limits, fuel packs | `duck-code/membership.html` |
| Install / login / usage FAQ | `duck-code/faq.html` |
| Error codes and their meaning (e.g. 401 for high-speed model access) | `duck-code/error-reference.html` |
| Product news and recent changes | `duck-code/whats-new.html` |
| Community guidelines; contact and feedback | `duck-code/community-guidelines.html`, `duck-code/contact-and-feedback.html` |
| `config.toml` fields, providers/models, environment variables, data locations, config overrides | `duck-code-cli/configuration/` — `config-files.html`, `providers.html`, `env-vars.html`, `data-locations.html`, `overrides.html` |
| Skills, MCP, hooks, plugins, themes, agents/sub-agents, Kimi Datasource | `duck-code-cli/customization/` — `skills.html`, `mcp.html`, `hooks.html`, `plugins.html`, `themes.html`, `agents.html`; Kimi Datasource lives at `plugins.html#kimi-datasource` |
| Getting started, sessions and context, goals, interaction and input, IDEs, migration, use cases | `duck-code-cli/guides/` — `getting-started.html`, `sessions.html`, `goals.html`, `interaction.html`, `ides.html`, `migration.html`, `use-cases.html` |
| Slash commands, keyboard shortcuts, builtin tools, `duck` command flags, ACP | `duck-code-cli/reference/` — `slash-commands.html`, `keyboard.html`, `tools.html`, `duck-command.html`, `duck-acp.html` |
| CLI changelog | `duck-code-cli/release-notes/changelog.html` |
| Using Duck Code in Claude Code and other third-party agents | `third-party-tools/other-coding-agents.html` |

If no row fits the question, fetch the docs home page and follow its navigation links.

## How to answer

1. Pick the page from the table above.
2. **FetchURL the page before answering** — answer strictly from the fetched content, never from memory.
3. Cite the page link(s) you used at the end of the answer.
4. If the fetch fails or the docs do not cover the question, say so plainly: answer from what you already know, attach the docs entry link (`https://www.kimi.com/code/docs/en/`), and mark which parts you could not verify. **Never invent config keys, command names, model IDs, or product behaviors.**

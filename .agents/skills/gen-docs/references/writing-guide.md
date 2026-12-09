# Documentation writing and review

## Formatting

- **Keyboard shortcuts**: join modifiers and keys with a hyphen (`Ctrl-C`, `Ctrl-D`, `Shift-Tab`, `Alt-V`), not a plus sign. Exception: application output quoted verbatim (for example, the product’s own `Press Ctrl+C again to exit` prompt) stays as-is.
- **Code block language**: always mark fenced code blocks with a language (for example, ` ```sh `, ` ```toml `, ` ```json `, ` ```ts `). Exception: natural-language examples such as user prompts may omit the language.
- **Callout titles**: callout containers (`::: tip`, `::: warning`, `::: info`, `::: danger`) use a short category title. Put the detailed explanation in the block body, not in the title.
  - English: omit the title, or use a short word, for example `Note` for a warning.
  - ✓ `::: tip` + content that starts with a bullet
  - ✓ `::: warning Note` + content `Some \`.agents\` resources are not affected by \`DUCK_CODE_HOME\`. ...`
  - ✗ `::: warning Does not affect .agents` (the title is too long; it belongs in the body)
  - ✗ `::: tip .agents path is independent of DUCK_CODE_HOME` (the title is too long)
- **Version information blocks**: callouts that describe version changes use `::: info` with a category title (`Added` / `Changed` / `Removed`). Write the content as full sentences.
  - ✓ `::: info Added` + content `Added in 0.2.0.`
  - ✗ `::: info Added in 0.2.0` (the title is too long)
  - ✓ `::: info Changed` + content `Renamed in 0.2.0. ...`
  - ✗ `::: info Renamed in 0.2.0` (the title is too long)
- **Callout container syntax**: use `:::` for standalone callout containers. `::::` is only for the outer fence of a nested container, and it must be closed correctly; an unclosed or mismatched `::::` breaks page rendering. When you don’t need nesting, use a `>` blockquote inside the callout for secondary notes.

## Writing style

- **Natural narrative**: organize content the way you would write an article, guiding the reader smoothly from one point to the next.
- **Avoid fragmentation**: don’t turn every point into a subheading; use transitions between paragraphs instead. This applies to narrative content — explanations, motivation, and step-by-step reasoning written as connected prose.
- **Global view**: “Getting Started” introduces only the core concepts; put detailed usage on later pages.
- **Progressively deeper**: Guides → Customization → Configuration → Reference, with information deepening at each step.
- **No navigation callouts**: VitePress provides previous/next navigation automatically; don’t add a `::: tip Next` block at the end of a page. When a closely related follow-up page exists, add a `## Next steps` section instead, see [Page structure](#page-structure).
- **One point per paragraph**: each paragraph makes a single point. Aim for 3–4 sentences; split a paragraph that runs longer than 5 sentences.
- **Map first, then details**: start each page and each major section with a “map” sentence that says what this part covers and how it relates to what came before, then expand into details. Readers should know where they are before they go deeper.

  > ❌ Jumping straight into details: “Credential resolution has three steps: first read `api_key`…”
  >
  > ✓ Map first, then details: “Provider credentials follow a separate resolution path from ordinary runtime parameters — the CLI reads only from `config.toml` and never falls back to shell environment variables. The priority order is:…”

- **Parallel content needs formatting**: this is the counterpart of “Avoid fragmentation”; the difference is what kind of content you have. Several items of the same kind (file descriptions, configuration field explanations, caveats) written as paragraphs without visual differentiation force readers to decode the form instead of understanding the meaning. Fixes:
  - When every item is “name + one sentence”, use an unordered list: `- **Name**: description`
  - When there are multiple dimensions (name + type + description), use a table
  - When every item runs longer than two sentences, use a `###` subheading

### Example: good writing versus bad writing

Outline prompt:

```
* Install and upgrade
  * System requirements: Node.js 24.15.0+, recommend pnpm
  * Install, upgrade, uninstall steps
```

**Bad writing** (mechanically converted into headings):

```markdown
## Install and upgrade

### System requirements

- Node.js 24.15.0+
- Recommend pnpm

### Install

...

### Upgrade

...
```

**Good writing** (natural narrative):

```markdown
## Install and upgrade

Duck Code CLI requires Node.js 24.15.0 or later. We recommend using pnpm for installation and management.

If you haven't installed pnpm yet, please refer to the pnpm installation docs first. Install Duck Code CLI:

(code block)

Verify the installation:

(code block)

Upgrade to the latest version:

(code block)
```

## Format choices

Choose the format based on the structure of the content itself, not the one that looks most comprehensive.

**Ordered lists**: steps that must happen in order (installation, configuration, migration). Don’t nest sublists inside steps.

**Unordered lists**: parallel items with no ordering dependency. Format: `- **Name**: one-sentence description`.

**Tables**: multi-dimensional reference content that readers compare or look up (configuration field name + type + required + description; keyboard shortcuts; platform comparisons). When a cell needs line breaks to be readable, avoid a table.

**Paragraphs**: explanations, motivation, caveats, and other content that unfolds naturally in connected sentences. Don’t turn paragraphs into lists just to add visual structure.

## Cross-references

Readers never read only one page. Complete understanding is usually spread across several pages. Add a link whenever it helps.

**Always add a link in these cases**:
1. A concept mentioned on this page is fully explained on another page: link the first time it is mentioned, not the second or third. When the relevant content lives in a specific section, prefer linking to the anchor (`#section`) rather than the top of the page.
2. This page gives only a brief overview while another page has the full field reference or examples: link from the overview to the details.
3. A later section of this page depends on a concept defined earlier on the page: link back with `[term](#anchor)` so readers don’t have to scroll back and forth.

**Don’t write**:
- “See related documentation”: which documentation? Readers skip this kind of sentence.
- Links only in a “Next steps” list at the bottom of the page: a reader who gets stuck halfway won’t scroll to the footer to look for a link.
- No link on the first mention, then a link on the second or third: the first mention is exactly when the reader most wants to click.

**Inline links and “Next steps”**: inline links serve readers who need more information halfway through. The “Next steps” section at the end of a page serves readers who finished the page and want to keep going. Each has its purpose; neither replaces the other.

## Page structure

```
# Title (noun phrase, no period)

Opening sentence or two + plain-English summary (only when the concept has a learning curve)

> blockquote (optional: Beta notice, prerequisites)

Supplementary context / use-case list (optional)

Diagram (optional)

::: warning Banner (deprecation, breaking change, security notice — after opening content, before first ##)

## First section

Body…

## Next steps (optional, only when related pages exist)
- [Page name](/path) — one sentence describing what the reader can do there
```

**Banner placement rule**: a banner must come after all opening content (opening sentences, blockquotes, diagrams) and before the first `##`. A banner must never be the first item on the page.

## Content completeness

**Default: keep everything**. When editing a page, every block of existing content needs a clear destination: either keep it, or remove it deliberately with a stated reason.

**Valid reasons to remove content**:
- It is too low-level / purely an implementation detail that users never need to act on
- Another page already explains it more completely, and this page links to that page
- The content is vague or looks outdated: flag it instead of silently deleting it

**Invalid reasons**:
- “It doesn’t look important”: that’s a guess, not a reason
- “I’m not sure about this part”: find out, don’t delete it
- “The page is getting long”: adjust the structure, don’t cut content

If you remove content, state it explicitly in the PR description or commit message. Don’t write removal notes in the page body.

## Checklist

Every documentation change goes through this checklist before it is marked ready for review.

### Formatting

| Problem | Fix |
|---|---|
| `::::` unclosed or mismatched | Close the fence; if you don’t need nesting, switch to `:::` |
| Callout containers nested inside each other | Change the inner one to a `>` blockquote |
| Banner comes before the first `##` but also before the opening content | Move it after the opening sentences / blockquote / diagram |
| Steps written as an unordered list | Change to an ordered list |
| Multi-dimensional comparison written as prose | Change to a table |
| Technical term appears for the first time without explanation | Add a plain-language explanation in parentheses |
| Cross-reference says “see …” without a link | Add an inline link; prefer a section anchor over just the page top |
| A concept depends on an earlier definition but has no back-link | Add `[term](#anchor)` |
| Code block has no language marker | Add a language (for example `sh`, `toml`, `json`); exception: natural-language prompt examples may omit it |

### Kimi consistency

Before publishing, confirm these values match the rest of the documentation:

- **Base URL**: match the table in [Kimi Platform Rules](../../../../docs/AGENTS.md#kimi-platform-rules)
- **Upgrade command**: match the getting-started guide ([getting-started](../../../../docs/en/guides/getting-started.md))
- **Model ID**: use `kimi-for-coding`, not versioned model names
- **Login command**: `/login`, not `/setup`
- **Full product name**: **Duck Code CLI** or **Duck Code for VS Code**, never “Kimi CLI”
- **Platform URLs**: the Duck Code platform uses `api.kimi.com/coding/…`; Open Platform uses `api.moonshot.cn/v1`; never mix the two

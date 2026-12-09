# TUI Design Spec

> Single source of truth for every dialog / selector / input in this directory. Read this file before adding or reworking an interactive component, and check the self-review checklist at the end before submitting.
> Reference component: `components/dialogs/model-selector.ts` (`/model`). Every list dialog aligns its header, hint, search, and selected/current states to it.

---

## 1. Visual States

| Semantics | Spec | Constant / token |
|---|---|---|
| Selected-item pointer | `❯ ` (`primary`) | `constant/symbols.ts` → `SELECT_POINTER` |
| Selected-item text | `primary` + bold | `chalk.hex(colors.primary).bold` |
| Current / active item | End of line ` ← current` (`success`) | `constant/symbols.ts` → `CURRENT_MARK` |
| Dangerous item / action | `error` (plus bold when selected) | `chalk.hex(colors.error)` |
| Dangerous confirmation `[y/N]` | `warning` + bold | `chalk.hex(colors.warning)` |
| Toggle item state: on | `  enabled` after the name (`success`) | `chalk.hex(colors.success)` |
| Toggle item state: off | `  disabled` after the name (`textDim`) | `chalk.hex(colors.textDim)` |
| List / selector border | Flat `─` (`primary`), one at top and one at bottom only | — |
| Input box border | Rounded `╭ ╮ ╰ ╯` (`primary`) | — |

- **Do not** invent selection pointers (`>` / `▶` / `→`, etc.); always use `SELECT_POINTER`.
- **Do not** use `● ` / `(current)` to mark the current item; always use `CURRENT_MARK` (end of line, `success`, preceded by one space).
- The current item and the selected item are **independent**: the current item is "the value in effect now" (end-of-line marker), the selected item is "the row the cursor is on" (pointer + highlight); both can land on the same row.

## 2. Color

- Always use **semantic tokens**: `chalk.hex(colors.<token>)`. The repo's `chalk-named-color-guard` enforces this; named colors such as `chalk.red` / `chalk.gray` are **forbidden**.
- `ThemeStyles` (`state.theme.styles.*()`) is an optional convenience wrapper; use it or not, but colors must come from `ColorPalette` tokens.
- Available semantic tokens are defined in `theme/colors.ts`: `primary` `accent` `text` `textStrong` `textDim` `textMuted` `border` `borderFocus` `success` `warning` `error` `status` …
- **Do not highlight keybindings in the hint line**: the whole line is `textMuted`; do not color `Enter` / `Esc` / `D` and other keys individually.

## 3. Standard List Dialog Layout

Following `model-selector`, each row from top to bottom is fixed:

```
─────────────────────────────────────────  ① Top border (primary, full-width ─)
 Select a model  (type to search)          ② Title (primary+bold) + suffix when searchable and query empty (textMuted)
 ↑↓ navigate · Enter select · Esc cancel    ③ hint (textMuted, right below the title, no key highlighting)
                                            ④ Blank line
 Search: gpt                                ⑤ Search line: only when there is a query (` Search: ` primary + query text)
  ❯ GPT-5            openai                  ⑥ List item: pointer + name (left) + secondary column (right, textMuted)
    Kimi K2          Duck Code ← current         Current item ends with ` ← current` (success)
                                            ⑦ Blank line
  ▼ 3 more                                   ⑧ Scroll / match indicator: `▼ N more` without a query, `x / y` with one
─────────────────────────────────────────  ⑨ Bottom border (primary, full-width ─)
```

Hard rules:

- **The header has only one `─` at the top.** The hint follows the title immediately; **never** insert another `─` below the title. The full-width `─` appears only twice per dialog (top + bottom).
- **`(type to search)` appears only as the title suffix** (when searchable and the query is empty); the hint line **does not** repeat "type to search".
- **The `Search:` line sits below the blank line and above the list**, rendered only when there is a query.
- The hint follows the title directly (no blank line in between); there is one blank line between the hint and the body.
- Every line finally goes through `truncateToWidth(line, width)` so wide characters / narrow terminals do not overflow.

## 4. Hint Line And Wording (English UI)

Each hint segment takes the form "**key token + description**", with segments separated by ` · ` (single space, middle dot).

| Action | Key token | Description word | Full segment |
|---|---|---|---|
| Move | `↑↓` | navigate | `↑↓ navigate` |
| Page | `←→` or `PgUp/PgDn` | page | `←→ page` |
| Confirm / select | `Enter` | select | `Enter select` |
| Cancel / close | `Esc` | cancel | `Esc cancel` |
| Delete | `D` | delete | `D delete` |
| Clear search | `Backspace` | clear | `Backspace clear` |
| Switch provider | `Tab` | toggle provider | `Tab toggle provider` |
| Search (title suffix) | typing | — | `(type to search)` |

- **Key tokens are capitalized** (`Enter` / `Esc` / `Tab` / `Backspace` / `D`), **description words are lowercase** (navigate / select / cancel / page / delete / clear); arrows `↑↓` / `←→` stay as-is.
- Use `↑↓` for vertical movement (not `▲/▼`).
- "Leave the dialog" always says `cancel` (never mix close / back / exit / dismiss). Business semantics (such as an approval's reject) are exceptions.
- Hints shrink with state: for a searchable list with no query, "type to search" already appears as the title suffix, so the hint does not repeat it; with a query, append `Backspace clear` to the hint.

## 5. Tab Bar (provider switching in `/model`)

`tabbed-model-selector` wraps the flat `model-selector` in a provider tab row, styled after the **AskUserQuestion** tabs:

```
 Select a model  (type to search)
 Tab toggle provider · ↑↓ navigate · Enter select · Esc cancel   ← the hint's first item is Tab switching
                                            ← blank line
 All   Duck Code   openai                   ← tab row: active item filled background (primary bg + text fg + bold), others textMuted
                                            ← blank line
  ❯ ...
```

- Tab row position: **below the hint line**, with **one blank line above and below** (separated from both the hint and the list).
- Active tab: `chalk.bgHex(colors.primary).hex(colors.text).bold(\` ${label} \`)`; inactive: `chalk.hex(colors.textMuted)`. Both have the same visible width, so switching does not jitter.
- The first tab is always `All` (aggregating all providers); **the default is `All`**. Only an explicit `initialTabId` (for example, navigation after adding via `/provider`) lands on a specific provider tab.
- `Tab` / `Shift+Tab` cycle; the first hint item is `Tab toggle provider`.
- The current model stays marked with `❯` + ` ← current` inside its tab; switching tabs does not lose the position.

## 6. Keys

| Action | Key | Detection |
|---|---|---|
| Move | `↑` / `↓` | `matchesKey(data, Key.up/down)` |
| Page | `PgUp` / `PgDn` | `matchesKey(data, Key.pageUp/pageDown)` |
| Confirm / select | `Enter` | `matchesKey(data, Key.enter)` |
| Cancel / close | `Esc` | `matchesKey(data, Key.escape)` |
| Delete | `D` | `printableChar(data) === 'D'` (also accepts `'d'`) |
| Search | typing | `printableChar(data)` |

- **Character comparison must go through `printableChar()`** (Kitty protocol), enforced by `printable-key-guard`; function keys use `matchesKey(data, Key.*)`.
- **Two-stage `Esc`**: with a query, clear the query first (`list.clearQuery()`); only without a query call `onCancel()`.
- `←` / `→` have no fixed meaning: components without a paging structure use them for "value switching" (such as thinking on/off in `/model`); lists without horizontal values such as `choice-picker` use them for paging. **Do not** also use `←→` for paging in a component that switches thinking.
- **Delete always uses the letter `D`** (`/provider` and `/plugins` are consistent). A letter key requires the list to be **non type-to-search** (otherwise the key types into the search box) — all lists with a delete action are currently non-searchable; if a list needs both search and delete, delete must switch to a non-printable key.

## 7. Toggle Lists And Multi-Select (toggle / multi-select)

Applies to lists where "each row can be independently on / off" (such as installed plugins in `/plugins`, and the MCP server list). Unlike single-select (`Enter` commits and closes), a toggle list uses `Space` to flip each row in place without closing the dialog.

```
 Plugins
 ↑↓ navigate · Space toggle · Enter details · Esc cancel
                                            ← blank line
 Installed plugins (2)                      ← section title (textStrong / bold)
  ❯ Kimi Datasource  enabled                ← selected row (❯ + primary+bold name) + status label (success)
    id kimi-datasource · 1 skill · MCP 1/1 · via code.kimi.com · official   ← secondary info row (textMuted, separated by ` · `)
    Superpowers  disabled                   ← unselected row (text name) + off label (textDim)
    id superpowers · 14 skills · via code.kimi.com · curated
```

Conventions:

- **`Space` toggles the current row** (on ↔ off), takes effect immediately, and the dialog stays open; the hint includes `Space toggle`.
- **Status labels** follow the name after two spaces: on ` enabled` (`success`), off ` disabled` (`textDim`). Other semantics (such as `installed`=success, `install…`=primary) go through the same `statusStyle` source.
- `Enter` means something else in a toggle list (such as `Enter details`), never toggle.
- With multiple independent actions (toggle / details / delete / submenu), list them all in the hint, key tokens capitalized: `Space toggle · Enter details · D remove` (see the capitalization rule in section 4).
- Each row may carry one secondary info line (id / count / source / trust level), `textMuted`, separated by ` · `.

## 8. Thinking Control (`/model` only)

Below the list, show the selected model's three-state thinking control, with a fixed `[ On ] Off` segmented look:

- Title: `Thinking  (←→ to switch)` (the parenthesized hint appears only in the `toggle` state); other states show just `Thinking`.
- `toggle`: `[ On ]  Off` / `On  [ Off ]`, active segment `primary+bold`.
- `always-on`: `[ Always on ]`.
- `unsupported`: `[ Off ]` + `unsupported` (textMuted).
- `←` / `→` flip the draft; on submit normalize via `effectiveThinking()` (always-on→true, unsupported→false).

## 9. Input Boxes (multi-field)

- Rounded box `╭ ╮ ╰ ╯` (`primary`).
- Field switching: `Tab` / `Shift+Tab` / `↑` / `↓`.
- `Enter`: non-last field → advance to the next field; last field → submit.
- Cancel: `Esc` / `Ctrl+C` / `Ctrl+D`.
- The footer follows focus: a non-last field shows `Enter next`, the last field shows `Enter submit`.
- Required-field validation locates fields in order (for example custom-registry: empty URL → focus the URL field, empty token → focus the token field), and errors use the corresponding sub-prompt state.

## 10. Shared Components (reuse first, don't reinvent)

| Form | Component |
|---|---|
| List cursor / search / paging state machine | `utils/searchable-list.ts` → `SearchableList` |
| Paged view | `utils/paging.ts` → `pageView` |
| Kitty printable characters | `utils/printable-key.ts` → `printableChar` / `isPrintableChar` (with guard) |
| Selection pointer / current-item marker | `constant/symbols.ts` → `SELECT_POINTER` / `CURRENT_MARK` |

New list components **must reuse `SearchableList`** (cursor / search / paging), and manually align layout, keys, and wording with sections 3–8 of this file.

## 11. Self-Review Checklist For New / Reworked Dialogs

- [ ] Header follows section 3: one `─` at the top, title (+ `(type to search)` suffix), hint, blank line, `Search:` line, list, one `─` at the bottom; there is **no** inner `─` below the title.
- [ ] The hint line is entirely `textMuted` with **no** key highlighting; key tokens are capitalized, description words lowercase, separated by ` · `.
- [ ] The selection pointer uses `SELECT_POINTER`, the current item uses `CURRENT_MARK`, and no self-invented `>` / `▶` / `→` / `● ` / `(current)` is used.
- [ ] All colors come from `colors.<token>`; no named colors.
- [ ] Keys: `↑↓` moves, `PgUp/PgDn` pages, `Enter` confirms, `Esc` cancels (searchable lists use two-stage `Esc`: clear the query first, then close), `D` deletes; character comparison goes through `printableChar()`.
- [ ] "Leave the dialog" always says `cancel`, never mixing close / back / exit / dismiss.
- [ ] Toggle lists use `Space toggle` to switch in place without closing; status labels ` enabled` (`success`) / ` disabled` (`textDim`) follow the name after two spaces (see section 7).
- [ ] Long lists have a scroll / paging indicator (`▼ N more` or `x / y`), and empty states use clear wording (`No matches`, etc.).
- [ ] Every line goes through `truncateToWidth(line, width)`, so it does not overflow on wide characters / narrow terminals.
- [ ] `SearchableList` is reused; input boxes use the rounded box, and multi-field inputs support `Tab/↑↓` switching with Enter advancing / submitting on the last field.
- [ ] There are corresponding component tests (render snapshots + handleInput key behavior).

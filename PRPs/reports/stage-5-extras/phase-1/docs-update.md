# Docs Update — stage-5-extras

**PR:** n/a (implement-time sync, Phase 1 · Command Palette and shortcuts)
**Merged at:** 2026-11-27 (not merged yet; code-review APPROVED)
**Source PRD:** PRPs/prds/stage-5-extras.prd.md
**Effective configuration:** diff_source=patch, non_interactive=true, docs_sync=true

## Files Edited

### `.worktrees/stage-5-extras/docs/context/architecture.md`

**Change type:** additive
**Rationale:** The folder table now lists the Phase 1 palette and shortcut modules, `CommandPalette`/`ShortcutsDialog` and the nav button, the new `src/layouts/` row (`Dialogs.astro`, head script `data-has-js`/`data-platform`), `palette-commands.ts`, the `theme-toggle` `setTheme` export, and the removal of `reopen()` from `layer.ts` (dock `expand` became `palette`).

---

### `.worktrees/stage-5-extras/docs/context/testing.md`

**Change type:** additive
**Rationale:** Added the Phase 1 Stage 5 AC-to-spec mapping (AC-1..AC-7, palette parts of AC-15/AC-16, the two updated specs) from test-suite.diff, and the Stage 5 Phase 1 budget measurements (JS 16.6, runtime 12.8, critical 13.6, CSS 8.0 KB gzip).

---

## Candidate Decisions (for operator review)

- The nav palette button's visible key label is generated content (`data-key` via `::before`) so axe's label-content-name-mismatch does not reject the accessible name. Consider recording it as a convention if reused.
- The shortcuts dialog title is a `<p>`, not a heading, to keep one h2 per section.
- `shortcuts.ts` listens in the bubble phase and never prevents the native Esc, so the runtime's capture-phase Esc keeps working.

## Deferred Questions

- Should the generated-content key label pattern be added to `docs/context/conventions.md`? — suggested default: no, wait until a second use appears.

## Files Scanned — No Edit Required

- `docs/context/conventions.md` — the new files follow existing naming (PascalCase `.tsx`, kebab-case `.ts`, `sp-` classes, CSS import first); no new convention stated explicitly.
- `docs/decisions.md`, `docs/anti-patterns.md`, `docs/context/constraints.md`, `docs/domain/areas/*` — Stage 5 decisions and N1–N16/B24/B25/B31/B32 were amended at PRD approval (eaee374).
- `CLAUDE.md`, `docs/KNOWLEDGE_BASE.md` — no new commands or docs files.

---
*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Status: APPROVED*

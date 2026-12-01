# Docs Update — stage-5-extras

**PR:** n/a (implement-time sync, Stage 5 phase 5, Easter eggs)
**Merged at:** 2026-11-27
**Source PRD:** PRPs/prds/stage-5-extras.prd.md
**Effective configuration:** diff_source=patch, non_interactive=true, docs_sync=true

## Files Edited

### `docs/context/architecture.md`

**Change type:** additive
**Rationale:** Phase 5 diff adds `Toast.ts`, the optional `onClose` on the first `BuildWindow` dot, `{ text, level }` `BootTerminal` entries (row `src/components/build/`), and the B25 close path, the Coffee roll and the `layer-timing.ts` helpers `coffeeSelected`, `bootLogCount` extra param, Toast timing and `toastOpacity` (row `src/runtime/`). Appended sentences only.

---

### `docs/context/testing.md`

**Change type:** additive
**Rationale:** Added the Stage 5 Phase 5 budgets measurement (JS 19.3, runtime 14.1, critical 15.0, CSS 8.1 KB gzip; Lighthouse not run locally, CI authoritative). Added AC-8 to AC-12 rows to the Stage 5 AC-to-spec mapping (all spec paths verified to exist in the worktree), filled the 404 part of AC-15 and the closing part of AC-16, and updated the section intro. AC-13 and AC-14 are one row marked as authored by the test pair after this sync. The AC-10 row notes that the persisted-restore branch never ran in this environment.

---

## Candidate Decisions (for operator review)

- None. B25/B31 and the Coffee rules were already amended at PRD approval.

## Deferred Questions

- None.

## Files Scanned — No Edit Required

- `docs/decisions.md`, `docs/anti-patterns.md`, `docs/context/methodology.md`, `docs/context/conventions.md`, `docs/context/constraints.md` — no new explicit decision or pattern in the diff.
- `docs/domain/areas/build.md` — B25/B31 already amended at PRD approval.
- `docs/KNOWLEDGE_BASE.md`, `CLAUDE.md` — no new docs file or user-facing command.
- `docs/design/component-map.md` — figma_track not in scope for this phase.

---
*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Status: APPROVED*

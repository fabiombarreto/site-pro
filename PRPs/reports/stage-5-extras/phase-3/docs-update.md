# Docs Update — stage-5-extras

**PR:** none (implement-time sync, Stage 5 Phase 3)
**Merged at:** 2026-11-27 (not merged yet; worktree diff)
**Source PRD:** PRPs/prds/stage-5-extras.prd.md
**Effective configuration:** diff_source=patch, non_interactive=true, docs_sync=true

## Files Edited

All paths are under the code_root `C:/repos/site-pro/.worktrees/stage-5-extras`.

### `docs/context/architecture.md`

**Change type:** additive
**Rationale:** Phase 3 adds `project-path.ts`, `card-transition.ts`, the `palette.ts` Open project change (`src/scripts/` row); `openCallDuration`, `openCallChars`, `isPlainPrimaryClick` and the `layer.ts` card-click handler with the `leaving` guard and `pageshow` restore (`src/runtime/` row); `CommandDock.snapshot()` (`src/components/build/` row); `page-transition.css` and the `--page-transition-ms` token (`src/styles/` row). Existing text is untouched; text was appended to four table rows.

### `docs/context/testing.md`

**Change type:** additive
**Rationale:** Appended the Stage 5 Phase 3 budget measurement (JS 17.6, runtime 13.7, critical 14.6, CSS 8.1 KB gzip) to the `check:budgets` line.

---

## Candidate Decisions (for operator review)

The PRD-level decisions (page transitions, N8/N9) were recorded at PRD approval; no new decision was written to `docs/decisions.md`. Observed candidates:

- The card click is intercepted only for plain primary clicks, with speed not `∞` and motion not reduced; otherwise the native link runs.
- Only the clicked card's cover and title get `view-transition-name`, set in `pageswap` and cleared afterwards, so no two elements share a name.
- The typed `open("<slug>");` runs at the build-window command pace and cap, then `location.assign`.

## Deferred Questions

- Should `docs/domain/areas/navigation.md` or `build.md` mention the `leaving` guard and the bfcache restore? Not checked or edited here; PRD amendments covered N8/N9. Suggested default: leave as is.

## Files Scanned — No Edit Required

- `docs/context/methodology.md` — `figma_track` not read as relevant; no Figma-sourced plan in this phase, so Step 3.5 was skipped.
- `docs/decisions.md`, `docs/anti-patterns.md` — PRESERVE; nothing stated explicitly beyond PRD-approved content.
- `docs/KNOWLEDGE_BASE.md` — no new docs file added.
- `CLAUDE.md` — no user-facing command or key-pattern change.
- `docs/04`, `docs/06`, `docs/domain/areas/navigation.md` — amended at PRD approval; not edited.

---
*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Status: APPROVED*

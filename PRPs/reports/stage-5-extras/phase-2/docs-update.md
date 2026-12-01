# Docs Update — stage-5-extras (Phase 2: Scroll-spy)

**PR:** n/a (implement-time sync, diff_source=patch)
**Merged at:** 2026-11-27 (not yet merged)
**Source PRD:** PRPs/prds/stage-5-extras.prd.md
**Effective configuration:** diff_source=patch, non_interactive=true, docs_sync=true

## Files Edited

### `docs/context/architecture.md`

**Change type:** additive
**Rationale:** The diff adds `src/scripts/scroll-spy.ts` (imported from `src/pages/index.astro`) and reworks the `NavBar.css` underline. Appended a Phase 2 sentence to the `src/scripts/` row describing the observer, the rootMargin, the toggled `is-active` and `aria-current`, and the always-present `::after` underline.

---

### `docs/context/testing.md`

**Change type:** additive
**Rationale:** Appended the Phase 2 measured budgets to the `check:budgets` line, with the values supplied by the dispatcher: JS 16.9, runtime 13.1, critical 13.9, CSS 8.0 KB gzip.

---

## Candidate Decisions (for operator review)

- None. The behavior was already recorded at PRD approval (navigation.md N2, the 06-architecture.md scripts list).

## Deferred Questions

- Should the AC-8 spec mapping be added to `docs/context/testing.md`? Suggested default: add it in a later sync, once the phase 2 tests exist.

## Files Scanned — No Edit Required

- `docs/domain/areas/navigation.md` — N2 already states the scroll-spy behavior.
- `docs/06-architecture.md`, `docs/02-experience.md` — already mention scroll-spy.
- `docs/decisions.md`, `docs/anti-patterns.md`, `docs/context/constraints.md` — nothing in the diff requires a change.
- `docs/KNOWLEDGE_BASE.md`, `CLAUDE.md` — no new docs file and no change to commands.
- `docs/design/component-map.md` — `figma_track` is false, so Step 3.5 was skipped.

---
*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Status: APPROVED*

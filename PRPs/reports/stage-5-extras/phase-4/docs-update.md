# Docs Update — stage-5-extras

**PR:** none (implement-time sync, Stage 5 Phase 4)
**Merged at:** 2026-11-27 (not merged yet; patch diff)
**Source PRD:** PRPs/prds/stage-5-extras.prd.md
**Effective configuration:** diff_source=patch, non_interactive=true, docs_sync=true

## Files Edited

All paths are under `C:/repos/site-pro/.worktrees/stage-5-extras/` (code_root).

### `docs/context/architecture.md`

**Change type:** additive
**Rationale:** The patch adds `ErrorWindow.tsx/.css` (row `src/components/page/`), `not-found.ts`, `not-found-suggest.ts` and `not-found-timing.ts` (row `src/scripts/`), the `head` named slot in `Base.astro` (row `src/layouts/`) and the reworked `404.astro` with its read-only head flag and watchdog (row `src/pages/`). Each row got one appended sentence; no existing text changed.

---

### `docs/context/testing.md`

**Change type:** additive
**Rationale:** Appended the Stage 5 Phase 4 measured budgets (JS total 18.9 KB, runtime 13.8 KB, critical 14.6 KB, CSS 8.1 KB gzip) to the `pnpm check:budgets` line. No test mapping was added (see Deferred Questions).

---

### `docs/domain/areas/navigation.md`

**Change type:** additive
**Rationale:** The Open Question on whether `location.pathname` keeps the requested path under Cloudflare's 404 handling stays open. Appended a note that the local wrangler check did not run (wrangler is not installed) and that the question stays with the owner's preview check. No answer is claimed.

---

## Candidate Decisions (for operator review)

- The 404 page does not load the build runtime. A small inline head script reads `sp-speed` without writing storage and mirrors `parseSpeed` (with a "keep in sync" comment). This duplicates the logic that the home head script already mirrors. Consider recording it as a project decision.
- Suggestion rule: under `/projects/`, a slug prefix match of 3+ characters, else an edit distance of 2 or less, else `/#projects`. The PRD already settled N15 as "closest known route"; the exact thresholds may belong in `docs/decisions.md` if stable.

## Deferred Questions

- Should `docs/context/testing.md` gain an AC-to-test mapping row for the 404 window (`tests/unit/not-found-suggest.test.ts`, `tests/e2e/not-found-window.spec.ts`, the updated `subpages-axe`, `runtime-timeline-contract` and not-found specs)? The mapping table has no confirmed AC id for this phase in what I read. — suggested default: the operator adds it with the right AC id from the PRD.

## Files Scanned — No Edit Required

- `docs/decisions.md` — no decision stated explicitly in the diff; candidates above.
- `docs/anti-patterns.md` — no new forbidden pattern stated.
- `docs/context/conventions.md`, `docs/context/constraints.md`, `docs/context/methodology.md` — unaffected.
- `docs/KNOWLEDGE_BASE.md` — no new `docs/` file.
- `CLAUDE.md` — no change to commands or key patterns.
- `docs/domain/areas/navigation.md` N12/N15 and docs/02–06 404 rows — already amended at PRD approval.
- `docs/design/component-map.md` — Step 3.5 skipped (not checked against the figma track; no Figma-sourced evidence in this patch).

---
*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Status: APPROVED*

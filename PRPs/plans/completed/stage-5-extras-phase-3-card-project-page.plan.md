# Feature: Card → project page (Phase 3 of stage-5-extras)

```
**Decision Gate**
- Active context: none
- Activated criteria: architectural decisions (native cross-document view transitions instead of Astro's ClientRouter; a delegated click handler inside the non-frozen build layer); cross-cutting patterns (two registers with one aria-hidden build layer, the dock's role="group" controls, tokens, budgets, the frozen-runtime check); change of shared UI (project cards, the project page header, the dock, the palette's `Open project`); business rules for navigation (N8, N9) and build (B12, B18)
- Decisions found:
  - D5 internal project pages opened with a card → header view transition; cards keep a direct `repo ↗` shortcut
  - Stage 5 PRD approved (2026-11-26): native cross-document view transitions (`@view-transition`, names set in `pageswap` on the clicked card only), about 300 ms, none under reduced motion, a plain navigation where unsupported; the dock types `open("slug");` at the window pace (≤ 350 ms) first, except at `∞`, under reduced motion, on modifier clicks and without JavaScript; Back restored from the back/forward cache with nothing rebuilt; `Open project` shares the card path
  - Stage 5 PRD: no frozen runtime file changes; new code in new scripts and in the non-frozen layer.ts, layer-timing.ts and build components; the palette only reads `getControls()`
  - D6 full build on every visit, a saved `∞` kept
  - Stage 4 Phase 5: `pnpm check:frozen` compares nine frozen files against `b4271cb`; a bug-fix exception needs its own docs/decisions.md entry
- Applicable anti-patterns:
  - Layout-shifting build animations (the typed dock line and the transition animate only transform, opacity, clip-path; the view transition names change no box)
  - Many timers instead of one loop (the typing uses the runtime clock's frame callback, no `setTimeout`/`setInterval`)
  - Raw values instead of tokens (the ~300 ms duration comes from a token)
  - Mixing the two registers (the typed `open("slug");` line is build layer only, in the aria-hidden dock text)
  - Scope creep into v1 (no ClientRouter, no reverse morph, no D7 prompt)
  - Weakening tests to get a green run (stale specs are routed to the test pair, never edited by the Implementer)
- Applicable architectural rules:
  - SSG with complete final HTML and progressive enhancement (the card link works with no JavaScript; the transition and the typed line are enhancements)
  - The build layer is one overlay, aria-hidden except the dock's role="group" controls, animating only transform, opacity and clip-path
  - The runtime stays home-only with the injectable clock (Playwright page.clock in E2E); frozen files scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api untouched
  - Budgets: critical JS ≤ 20 KB gzip, runtime + effects ≤ 18 KB, total JS ≤ 90 KB, CSS ≤ 25 KB, Lighthouse ≥ 95 with CLS ≤ 0.01
  - docs/ is the source of truth and was updated in the PRD session; relay artifacts live in PRPs/, nothing under .claude/
- Result: PROCEED
```

## Source PRD

- `PRPs/prds/stage-5-extras.prd.md` — Implementation Phases row 3: "Card → project page" — Goal: Opening a project feels like the site opening a file — Success signal: AC-9 and AC-10 pass; Lighthouse on `/projects/relay/` stays ≥ 0.95 with CLS ≤ 0.01.

## Summary

This phase makes a project card click feel like opening a file. On `/`, a delegated click handler in the non-frozen `src/runtime/layer.ts` intercepts a plain primary click on a card link at 1× or 2× with motion allowed, types `open("<slug>");` in the dock at the window pace (12 ms per character, at most 350 ms) on the runtime clock, then calls `location.assign`. A new stylesheet opts `/` and the project pages into native cross-document view transitions under `prefers-reduced-motion: no-preference`, with a duration token of about 300 ms and static `view-transition-name`s on the project header's cover and title. A `pageswap` script names only the clicked card's cover and title for the transition and removes the names afterwards. The palette's `Open project` on `/` clicks the card's own link so both entry points share one path, and the page stays eligible for the back/forward cache: the layer restores the dock and re-enables the handler on `pageshow` with `persisted`. No frozen runtime file changes.

## User Story

As a developer visiting the portfolio
I want a clicked project card to type its `open("slug");` command and grow into the project page header
So that opening a project feels like the site opening a file, and Back returns me to the grid where I left it.

## Problem Statement

A project card is a plain link with no `open("slug");` and no card → page transition, and the palette's `Open project` is a direct navigation until this phase (Stage 5 PRD, Problem Statement). The v1 launch needs the project page transitions from this stage (docs/07 Launch).

## Solution Statement

Add the Stage 5 card path as a progressive enhancement around the Stage 3 runtime: native `@view-transition` CSS plus a `pageswap` naming script (no JavaScript for the transition itself where supported), a delegated click handler in layer.ts that types the command and then navigates, a dock snapshot/restore so Back from the back/forward cache leaves nothing of the build layer behind, and the palette's `Open project` switched to click the card's own link. `∞`, reduced motion, modifier and middle clicks and no JavaScript keep the plain link; a browser without the API navigates normally.

## Metadata

| Field | Value |
|-------|-------|
| Type | Feature (enhancement of existing UI and build layer) |
| Complexity | Medium |
| Systems Affected | `src/runtime/layer.ts`, `src/runtime/layer-timing.ts`, `src/components/build/CommandDock.ts`, `src/scripts/palette.ts`, new `src/scripts/project-path.ts` and `src/scripts/card-transition.ts`, new `src/styles/page-transition.css`, `src/styles/tokens.css`, `src/strings.ts`, `src/pages/index.astro`, `src/pages/projects/[slug].astro` |
| Dependencies | Phase 1 (palette, `OPEN_PALETTE_EVENT`, dock `palette` action) complete; no new packages |
| Estimated Tasks | 7 |
| Source PRD line ref | `PRPs/prds/stage-5-extras.prd.md` Implementation Phases row 3; Phase Details "Phase 3"; Acceptance Criteria AC-9, AC-10, AC-16 |
| phase_type | feature |

## Mandatory Reading

| Priority | Path | Lines | Why |
|----------|------|-------|-----|
| P0 | `PRPs/prds/stage-5-extras.prd.md` | AC-9, AC-10, AC-16; Technical Approach "Card → page" | The contract for this phase |
| P0 | `.worktrees/stage-5-extras/src/runtime/layer.ts` | 79-127, 164-196, 281-308, 310-345, 419-464 | Where the dock is driven, where `armUi` lives, the ready-mode early return and `destroy` |
| P0 | `.worktrees/stage-5-extras/src/runtime/layer-timing.ts` | 6-7, 56-67 | `WINDOW_CHAR_MS`, `WINDOW_CHAR_CAP_MS`, `windowCommandChars`: the window pace to reuse |
| P0 | `.worktrees/stage-5-extras/src/components/build/CommandDock.ts` | 18-45, 143-164 | Dock state, `setCommand`, where `snapshot()` is added |
| P0 | `.worktrees/stage-5-extras/src/scripts/palette.ts` | 96-120 | `run()` where `project` currently calls `location.assign` |
| P1 | `.worktrees/stage-5-extras/src/components/page/ProjectCard.css` | 21-26, 58-74 | Card cover, title and the stretched link; this file must not be edited |
| P1 | `.worktrees/stage-5-extras/src/components/page/ProjectHeader.css` | 13-16, 44-50 | Header title and cover that get the matching static names; not edited |
| P1 | `.worktrees/stage-5-extras/src/pages/index.astro` | 13-15, 48-51 | Where the stylesheet and the new script are imported |
| P1 | `.worktrees/stage-5-extras/src/strings.ts` | 106-148 | `buildStrings`, where `openCall` is added |
| P1 | `.worktrees/stage-5-extras/tests/unit/page-styles.test.ts` | 16-80 | Contracts on ProjectCard.css and ProjectHeader.css (reduced-motion block last, 150 to 300 ms transitions): the reason new rules go in a new file |
| P1 | `.worktrees/stage-5-extras/tests/e2e/behavior-gaps.spec.ts` | 293-370 | The one existing spec this phase makes stale |
| P2 | `docs/04-animations.md` and `docs/06-architecture.md` ("Page transitions") in the worktree | section | The approved transition and dock pace wording |

## Patterns to Mirror

# SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:185-196
```ts
  function armUi(mode: Ui) {
    uiMode = mode;
    uiMs = 0;
    dock.setPulse(false);
    if (mode === 'none') {
      cancelUi?.();
      cancelUi = null;
    } else if (!cancelUi) {
      lastUiNow = options.clock.now();
      cancelUi = options.clock.onFrame(onUiFrame);
    }
  }
```
Copied by Task 5: the typing loop uses `options.clock.onFrame` the same way and cancels itself, and `armUi('none')` stops the dock UI timers when the page is leaving.

# SOURCE: .worktrees/stage-5-extras/src/runtime/layer-timing.ts:56-67
```ts
export function windowCommandChars(
  t: number,
  step: { call: string; start: number },
): number {
  const duration = Math.min(
    step.call.length * WINDOW_CHAR_MS,
    WINDOW_CHAR_CAP_MS,
  );
  return Math.floor(
    step.call.length * progressBetween(t, step.start, step.start + duration),
  );
}
```
Copied by Task 3: `openCallChars` and `openCallDuration` reuse the same 12 ms per character, 350 ms cap rule with pure, DOM-free math.

# SOURCE: .worktrees/stage-5-extras/src/scripts/palette.ts:96-120
```ts
function run(option: HTMLElement): void {
  const action = option.dataset.action;
  const value = option.dataset.value ?? '';
  const href = option.dataset.href;
  dialog?.close();
  if (action === 'goto') {
    ...
  } else if (action === 'project' || action === 'link') {
    if (href) location.assign(href);
  } else if (action === 'run-all') {
```
Copied by Task 6: the `project` branch is split from `link`; it clicks the card's own link when one exists and falls back to `location.assign(href)`.

# SOURCE: .worktrees/stage-5-extras/src/components/build/CommandDock.ts:143-164
```ts
  return {
    el,
    setState(next) {
      if (next === state) return;
      state = next;
      el.setAttribute('data-state', next);
      ...
      syncButtons(next);
    },
    setCommand(value, chars, cursor) {
      show('command', [prompt(), command.el]);
      command.set(value, chars, cursor);
    },
```
Copied by Task 4: `snapshot()` is a new method of the same factory object that captures `state`, `mode`, the status children, hint text, log and opacity, and returns a restore function.

# SOURCE: .worktrees/stage-5-extras/src/components/page/ProjectCard.css:58-74
```css
.sp-card-title {
  margin: 0;
  color: var(--fg);
}

.sp-card-link {
  color: inherit;
  text-decoration: none;
  border-radius: 2px;
}

.sp-card-link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}
```
Copied by Tasks 1 and 2: the card's title is the `h3.sp-card-title`, the cover is `.sp-card-cover`, and the stretched `a.sp-card-link` is the click target the handler and the palette use. The markup stays unchanged (names come from CSS and from `pageswap`).

# SOURCE: .worktrees/stage-5-extras/src/components/page/ProjectHeader.css:44-50
```css
.sp-project-cover {
  margin-top: var(--space-4);
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
```
Copied by Task 1: the header's `.sp-project-cover` and `.sp-project-title` get the matching static `view-transition-name`s, from the new stylesheet.

# SOURCE: .worktrees/stage-5-extras/src/pages/index.astro:48-51
```astro
  <script>
    import '../runtime/main';
    import '../scripts/scroll-spy';
  </script>
```
Copied by Task 2: the `pageswap` script is added as one more import in this block.

# SOURCE: .worktrees/stage-5-extras/src/strings.ts:131-139
```ts
  building: (name: string) => `Building ${name}…`,
  created: (label: string, seconds: string) =>
    `✔ ${label} Section created. (${seconds}s)`,
  idleCount: (done: number, total: number) => `✓ ${done}/${total} sections`,
  scrollHint: 'scroll ↓',
  ...
  prompt: '❯',
```
Copied by Task 3: `openCall` is one more function-valued entry in `buildStrings`.

## Files to Change

| File | Action | Justification |
|------|--------|---------------|
| `src/styles/tokens.css` | UPDATE | Add the `--page-transition-ms` duration token (~300 ms) in the `:root` size block |
| `src/styles/page-transition.css` | CREATE | `@view-transition { navigation: auto; }`, group duration from the token, static names on the project header, all under `prefers-reduced-motion: no-preference`; a new file because ProjectCard.css and ProjectHeader.css are pinned by page-styles.test.ts |
| `src/pages/index.astro` | UPDATE | Import `page-transition.css` and the `card-transition` script |
| `src/pages/projects/[slug].astro` | UPDATE | Import `page-transition.css` so the destination opts in too |
| `src/scripts/project-path.ts` | CREATE | Pure `projectSlugFromPath`, shared by layer.ts and the `pageswap` script |
| `src/scripts/card-transition.ts` | CREATE | The `pageswap` handler that names only the clicked card's cover and title, and clears the names |
| `src/strings.ts` | UPDATE | `buildStrings.openCall(slug)` |
| `src/runtime/layer-timing.ts` | UPDATE | Pure `openCallDuration`, `openCallChars`, `isPlainPrimaryClick` |
| `src/components/build/CommandDock.ts` | UPDATE | `snapshot()` so Back from the back/forward cache restores the dock |
| `src/runtime/layer.ts` | UPDATE | Delegated card-click handler, `leaving` guards, `pageshow` restore, listener cleanup |
| `src/scripts/palette.ts` | UPDATE | `Open project` clicks the card's own link on `/`, direct navigation elsewhere |

## NOT Building (Scope Limits)

- A reverse card morph on Back (a Could in the PRD); Back keeps the default cross-document transition.
- Astro's ClientRouter or any SPA navigation; no polyfill for browsers without cross-document view transitions.
- Any change to the frozen runtime files (scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api) or a new `BUG_FIX_EXCEPTIONS` entry.
- A change to ProjectCard.tsx, ProjectHeader.tsx, ProjectCard.css or ProjectHeader.css markup or rules.
- Editing, deleting or skipping any test; the stale spec listed in Notes belongs to the test pair.
- The 404 window and the typed 404 line (Phase 4); the Toast, the first-dot close and the Coffee line (Phase 5).
- Palette commands beyond N6, and any analytics event.

## Step-by-Step Tasks

### Task 1: UPDATE src/styles/tokens.css, CREATE src/styles/page-transition.css, UPDATE both page imports

- **ACTION**: Delivers AC-A3. In `src/styles/tokens.css`, add `--page-transition-ms: 300ms;` to the size block of `:root` (next to `--dock-height`). Create `src/styles/page-transition.css` containing, inside one `@media (prefers-reduced-motion: no-preference)` block: `@view-transition { navigation: auto; }`; `::view-transition-group(*) { animation-duration: var(--page-transition-ms); }`; and the static names `.sp-project-cover { view-transition-name: project-cover; }` and `.sp-project-title { view-transition-name: project-title; }`. Import `../styles/page-transition.css` in `src/pages/index.astro` (next to the other style imports) and `../../styles/page-transition.css` in `src/pages/projects/[slug].astro` (next to `subpages.css`). Do not import it from `Base.astro`, so the 404 does not opt in. Do not edit ProjectCard.css or ProjectHeader.css (page-styles.test.ts pins their reduced-motion block and transitions). No color or box-shadow literals.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/components/page/ProjectHeader.css:44-50` (the header cover) and `# SOURCE: .worktrees/stage-5-extras/src/components/page/ProjectCard.css:58-74` (the card title and cover the same names pair with).
- **VALIDATE**: `set -euo pipefail; pnpm check:tokens; pnpm build; grep -rlq "@view-transition" dist --include=*.css --include=*.html; grep -rlq "page-transition-ms" dist --include=*.css --include=*.html`

### Task 2: CREATE src/scripts/project-path.ts and src/scripts/card-transition.ts, UPDATE src/pages/index.astro

- **ACTION**: Delivers AC-A3. Create `src/scripts/project-path.ts` exporting `projectSlugFromPath(pathname: string): string | null` that returns the slug for `/projects/<slug>` with or without a trailing slash (slug `[a-z0-9-]+`) and `null` for every other path. Create `src/scripts/card-transition.ts`: a `pageswap` listener (typed locally, because the TS DOM lib may lack `PageSwapEvent`) that returns early when `event.viewTransition` is absent or `matchMedia('(prefers-reduced-motion: reduce)').matches`; reads the destination from `event.activation.entry.url`; resolves the slug with `projectSlugFromPath`; finds `a.sp-card-link[href="/projects/<slug>"]` and its `.sp-card`; sets `style.viewTransitionName` to `project-cover` on the card's `.sp-card-cover` and `project-title` on its `.sp-card-title` (the same literals as the CSS in Task 1) and nothing on any other card. A `clearNames()` helper removes both inline names from every card; call it from `event.viewTransition.finished` (`finally`) and from a `pageshow` listener, so the names are gone after the transition and after a back/forward cache restore. No `unload`, `beforeunload` or `pagehide` listener. Add `import '../scripts/card-transition';` to the `<script>` block of `src/pages/index.astro`.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/pages/index.astro:48-51` for the import, and `# SOURCE: .worktrees/stage-5-extras/src/components/page/ProjectCard.css:58-74` for the card selectors.
- **VALIDATE**: `set -euo pipefail; pnpm check; pnpm lint; pnpm build; grep -rlq "pageswap" dist --include=*.js --include=*.html`

### Task 3: UPDATE src/strings.ts and src/runtime/layer-timing.ts

- **ACTION**: Delivers AC-A1 and AC-A2. In `src/strings.ts` add `openCall: (slug: string) => \`open("${slug}");\`` to `buildStrings`. In `src/runtime/layer-timing.ts` add pure, DOM-free helpers: `openCallDuration(length: number): number` returning `Math.min(length * WINDOW_CHAR_MS, WINDOW_CHAR_CAP_MS)`; `openCallChars(elapsed: number, length: number): number` returning `Math.floor(length * progressBetween(elapsed, 0, openCallDuration(length)))`; and `isPlainPrimaryClick(event: { button: number; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean }): boolean` true only for `button === 0` with none of the four modifiers. Reuse the existing constants; add no new timing numbers.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/runtime/layer-timing.ts:56-67` and `# SOURCE: .worktrees/stage-5-extras/src/strings.ts:131-139`.
- **VALIDATE**: `set -euo pipefail; pnpm check; pnpm lint; pnpm test tests/unit/runtime-layer-timing.test.ts`

### Task 4: UPDATE src/components/build/CommandDock.ts

- **ACTION**: Delivers AC-A5. Add `snapshot(): () => void` to the `CommandDock` interface and factory object. It captures the current dock `state`, `mode`, the status element's child nodes, the hint text, the last log value and the last opacity, and returns a function that restores them (set `data-state`, replace the status children, restore the hint text, re-run `syncButtons`, restore the log and the opacity). It adds no new visible state and changes no existing method's behavior.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/components/build/CommandDock.ts:143-164`.
- **VALIDATE**: `set -euo pipefail; pnpm check; pnpm lint; pnpm test tests/unit/build-layer-components.test.ts`

### Task 5: UPDATE src/runtime/layer.ts

- **ACTION**: Delivers AC-A1, AC-A2 and AC-A5. In `createBuildLayer`, after the `options.ready` early return (so `∞` and reduced-motion loads, which create the layer in ready mode, never get the handler), add: a `currentSpeed` variable initialised from `options.speed` and updated in the returned `setSpeed`; a `leaving` flag; a delegated `document` click listener that returns unless the event is not `defaultPrevented`, `isPlainPrimaryClick(event)`, `currentSpeed !== 'inf'`, `matchMedia('(prefers-reduced-motion: reduce)').matches` is false, and the target's `closest('a.sp-card-link')` resolves to a link whose pathname gives a slug through `projectSlugFromPath`. On a match it calls `event.preventDefault()` and starts the leave: set `leaving`, take `dock.snapshot()` and remember `uiMode`, call `armUi('none')`, then `dock.setState('typing')`, `dock.setOpacity(1)`, `dock.setLog(null)`; record `options.clock.now()` and subscribe with `options.clock.onFrame`, each frame calling `dock.setCommand(text, openCallChars(now - start, text.length), true)` with `text = buildStrings.openCall(slug)`, and when `now - start >= openCallDuration(text.length)` cancel the subscription and call `location.assign(link.href)` (render the first frame at once at click time). While `leaving`, stop every other dock write: wrap the dock-driving block of `onTick`, the dock writes of `finishSlot` (return after the slot and nav bookkeeping, before `dock.setLog(null)`), the `command` and `closing` dock writes of `onState`, the dock writes of `setQueue`, and `onAllDone`, so the scheduler keeps running but never overwrites the typed line. Add a `pageshow` listener: when `event.persisted` and `leaving`, cancel any typing subscription, clear `leaving`, call the saved restore function and `armUi(savedMode)`. `destroy()` removes both listeners and cancels a pending typing subscription. Do not touch any frozen runtime file and add no `unload`, `beforeunload`, `pagehide` or `no-store`.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:185-196`.
- **VALIDATE**: `set -euo pipefail; pnpm check; pnpm lint; pnpm format:check; pnpm test; pnpm check:frozen; pnpm build; pnpm test:e2e tests/e2e/build-layer-show.spec.ts tests/e2e/controls-skip.spec.ts tests/e2e/controls-done-replay.spec.ts`

### Task 6: UPDATE src/scripts/palette.ts

- **ACTION**: Delivers AC-A4. Split the `project` branch of `run()` from `link`: for `project`, look up `a.sp-card-link[href="/projects/<value>"]` (the option's `data-value` is the slug) and call its `.click()` when it exists, so on `/` the same delegated handler runs (typed `open("<slug>");` and the view transition at 1× or 2×, a plain navigation at `∞` or under reduced motion); when no such link exists (project pages, the 404) fall back to `location.assign(href)`. The `link` branch (GitHub, LinkedIn) keeps `location.assign(href)`. Keep `PaletteCommand.href` and the command list untouched, because the unit specs assert them.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/scripts/palette.ts:96-120`.
- **VALIDATE**: `set -euo pipefail; pnpm check; pnpm lint; pnpm test tests/unit/palette-commands.test.ts; pnpm build; pnpm test:e2e tests/e2e/palette.spec.ts`

### Task 7: Verify back/forward cache eligibility, budgets and the frozen runtime (no file changes)

- **ACTION**: Infrastructure task that delivers no new file; it verifies AC-A5 and AC-A6 for the whole phase. Confirm no `unload`, `beforeunload` or `no-store` exists in `src/`, `astro.config.mjs` or `wrangler.jsonc`; run the production build and the budget, privacy and frozen checks; confirm the hidden-tab pause (B18) needs no change (the scheduler already bounds a frame's delta with `MAX_FRAME_MS`, so a `pageshow` after a restore resumes without a jump). If `pnpm check:budgets` fails, shrink the new code (not the budgets); never relax a threshold.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:185-196` (the single frame loop, no extra timers).
- **VALIDATE**: `set -euo pipefail; if grep -rInE "\bunload\b|beforeunload|no-store" src astro.config.mjs wrangler.jsonc; then echo "FAIL: back/forward cache blocker found"; exit 1; else echo "PASS: no bfcache blockers"; fi; pnpm build; pnpm check:budgets; pnpm check:privacy; pnpm check:frozen`

## Validation Commands

Each level block starts with `set -euo pipefail`, so any single failure fails the block. Run from the repository root (the worktree).

### Level 1: STATIC_ANALYSIS

```bash
set -euo pipefail
pnpm check
pnpm lint
pnpm format:check
pnpm check:tokens
```

### Level 2: UNIT_TESTS and CONTENT_INVARIANTS

```bash
set -euo pipefail
pnpm test
pnpm build
pnpm check:budgets
pnpm check:privacy
pnpm check:frozen
grep -rlq "@view-transition" dist --include=*.css --include=*.html
grep -rlq "pageswap" dist --include=*.js --include=*.html
if grep -rInE "\bunload\b|beforeunload|no-store" src astro.config.mjs wrangler.jsonc; then
  echo "FAIL: back/forward cache blocker found"; exit 1
else
  echo "PASS: no bfcache blockers"
fi
```

`pnpm test` has no named exclusion: no Vitest assertion goes stale (see Notes).

### Level 3: INTEGRATION (end-to-end against the built site)

```bash
set -euo pipefail
pnpm build
pnpm test:e2e --grep-invert "AC-11: with the Projects window open and the relay card created"
```

The one named exclusion is `tests/e2e/behavior-gaps.spec.ts` "AC-11: with the Projects window open and the relay card created, a real click on the card title navigates to /projects/relay" (lines 293-370), which the test pair updates. Everything else must pass, including `tests/e2e/palette.spec.ts` "Open project: <name> opens that project page in the same tab".

## Acceptance Criteria

- **AC-A1 (PRD AC-9):** Given `/` at 1× or 2× with motion allowed and a built or building Projects section, when the visitor clicks a card's link without a modifier key, then the dock shows `open("<slug>");` typed at 12 ms per character (finishing within 350 ms of clock time, on the runtime clock), and then the browser navigates to `/projects/<slug>`.
- **AC-A2 (PRD AC-9):** Given a saved `∞`, reduced motion, a `Ctrl`, `⌘`, `Shift` or middle click, or JavaScript disabled, then no line is typed and the browser's default link behavior runs (a modifier click opens a new tab as usual).
- **AC-A3 (PRD AC-9):** Given Chromium, motion allowed and a card click, then a cross-document view transition runs of about 300 ms (from the `--page-transition-ms` token) in which the clicked card's cover and title carry the `view-transition-name` paired with the project header's cover and title (`project-cover`, `project-title`); no other card carries a name and the names are gone after the transition; given reduced motion no view transition runs; given a browser without cross-document view transitions the navigation completes normally.
- **AC-A4 (PRD AC-9):** Given the palette's `Open project: <name>` on `/`, then the same path as a card click runs (the card's own link is clicked); on a project page or the 404 it navigates directly.
- **AC-A5 (PRD AC-10):** Given the visitor opened a project from the grid on `/`, when they press Back, then `/` is restored from the back/forward cache (`pageshow` with `persisted: true` in Chromium) at the same scroll position, every section is still built, no section builds again, no build-layer piece reappears (the typed line is gone and the dock is back in its prior state, B12), and a card click works again.
- **AC-A6 (PRD AC-16):** Given a CI run, then the runtime and effects stay ≤ 18 KB gzip, critical JS ≤ 20 KB, total JS ≤ 90 KB and CSS ≤ 25 KB; Lighthouse on `/projects/relay/` keeps every category ≥ 0.95 with CLS ≤ 0.01; `pnpm check:frozen` passes with no new bug-fix exception.

Task coverage: Task 1 and Task 2 deliver AC-A3; Task 3 delivers AC-A1 and AC-A2; Task 4 delivers AC-A5; Task 5 delivers AC-A1, AC-A2 and AC-A5; Task 6 delivers AC-A4; Task 7 is a verification task that delivers no criterion of its own and checks AC-A5 and AC-A6.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Back does not use the back/forward cache (an unload handler, memory pressure, a browser policy), so `/` reloads and rebuilds in turbo | M | M | Level 2 greps for `unload` and `no-store`; AC-A5 asserts a persisted restore in Chromium; the fallback (scroll restored, full build per D6) is acceptable and recorded |
| Playwright's Chromium disables the back/forward cache by default, so AC-A5 cannot be asserted without a launch flag | M | M | The test pair enables the cache for that spec (browser launch arguments) and records it; not an Implementer concern |
| The dock stays frozen on the typed line after a restore, or the handler stays disabled | M | H | `dock.snapshot()` and the `pageshow` restore in Task 4 and Task 5; the E2E for AC-A5 checks both |
| A scheduler tick overwrites the typed line while leaving | M | M | Every dock write path is guarded by `leaving` (Task 5); the guard is the reviewed item |
| `@view-transition` is dropped or reordered by the CSS minifier | L | M | Level 2 greps the built output for it |
| The name on the card changes layout or the hover transform interacts with the snapshot | L | L | Names are set only in `pageswap`, after the user leaves; no box property changes |
| Firefox and older Safari lack cross-document view transitions | H | L | By design: the browser skips the transition and navigates normally; no polyfill |
| research-web was not dispatched (an internal-only phase with no web research value) | L | L | The PRD's Research Summary already records the MDN and Chrome documentation for `@view-transition`, `pageswap` and the cache |

## Notes

- **TDD routing (this plan, against the relay repo):** Current value of `tdd` in `docs/context/methodology.md`: **false**. Test-after ordering — when a test framework is declared, the test pair (test-writer/test-reviewer) authors and maintains the suite from the Acceptance Criteria above, after the Implementer + Code Review; with no framework declared, no tests are authored.
- **Test-file routing:** this phase's test-file creation and updates are routed through the `test-writer`/`test-reviewer` pair's lifecycle ledger (`/relay-write-test` → `/relay-test-write-review`), not authored by the Implementer — R-X is a blanket straight-fail on any test glob in the Implementer's diff. No task below and no `## Files to Change` row targets a test file; the `**VALIDATE**` commands run the existing suites without editing them.
- **Stale existing assertions (routed to the test pair, with the test-write ledger):**
  1. `tests/e2e/behavior-gaps.spec.ts:293-370`, "AC-11: with the Projects window open and the relay card created, a real click on the card title navigates to /projects/relay": it runs with the clock paused (`startPaused`) and does `Promise.all([page.waitForURL(/\/projects\/relay\/?$/), page.mouse.click(...)])`. After this phase the click types `open("relay");` on the runtime clock and navigates only when the clock reaches 168 ms, so the wait times out unless the test advances the clock (for example `page.clock.runFor(400)`). Its other assertions (title `relay`, href `/projects/relay`, link hit) stay valid. Named as the exclusion in the Level 3 command.
  2. Not stale but constrained: `tests/unit/page-content-components.test.ts:211` asserts the exact card HTML `<h3 class="sp-card-title text-xl"><a class="sp-card-link" href="/projects/relay">relay</a></h3>`; the plan keeps that markup unchanged (names come from CSS and `pageswap`). `tests/unit/page-styles.test.ts:16-80` pins ProjectCard.css and ProjectHeader.css (reduced-motion block last, 150 to 300 ms transitions), which is why the new rules go in `page-transition.css`. `tests/e2e/css-budget.spec.ts` (25 KB CSS gzip) has room (8.0 KB measured). `tests/unit/palette-commands.test.ts:35-96` asserts the command labels and hrefs (`Open project: relay` → `/projects/relay`), which stay unchanged.
  3. Not stale: `tests/e2e/palette.spec.ts:165-175` "Open project: <name> opens that project page in the same tab" runs with a saved `∞` (`useInstantBuild`), where the layer is in ready mode and the card link click is the plain default navigation; `effects-pointer.spec.ts`, `controls-focus-resize.spec.ts` and `home-content.spec.ts` only read `a.sp-card-link` attributes or hover, and `project-pages.spec.ts` and `subpages-navigation.spec.ts` contain no card click. No spec asserts `view-transition-name`, and none asserts the dock text after a card click.
  4. New coverage the test pair authors: AC-A1 to AC-A5 (typed line pace on `page.clock`, the modifier, `∞` and reduced-motion paths, the names set in `pageswap`, the palette path, the back/forward cache restore), plus Vitest for `projectSlugFromPath`, `openCallChars`, `openCallDuration` and `isPlainPrimaryClick`.
- Grounding note: the research subagent hit its scope cap; the anchors above were read directly in the feature worktree (`.worktrees/stage-5-extras`), where phases 1 and 2 are complete but uncommitted. Not opened: `docs/04-animations.md` and `docs/06-architecture.md` lines (cited by section).
- Lighthouse on `/projects/relay/` (AC-A6) runs in CI with `pnpm lighthouse`; the transition adds no layout shift because the names are paint-only.

*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Implemented: 2026-11-27*
*Status: IMPLEMENTED*

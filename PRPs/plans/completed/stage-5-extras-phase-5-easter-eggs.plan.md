# Feature: Easter eggs (Phase 5 of stage-5-extras)

```
**Decision Gate**
- Active context: none
- Activated criteria: creation or change of components (the Toast build component, the build window's first dot, the boot terminal's `{ text, level }` logs); cross-cutting patterns (the build layer stays one aria-hidden overlay animating only transform and opacity; tokens only; budgets; the frozen-runtime check); impact on shared UI (build windows, the boot terminal, the dock area); business rules for build (B25 close the window, the Coffee rule, B7/B8 boot timing) and content (build microcopy, tone, privacy)
- Decisions found:
  - Stage 5 PRD "B25": desktop only; the first dot is clickable but never focusable; one skip; a decorative `aria-hidden` Toast `warn  Window closed. Building anyway...` above the dock for about 2.5 s; a focusable control inside `aria-hidden` fails axe, keyboard users have `Esc`
  - Stage 5 PRD "Coffee": 1 in 20 page loads, shown with `Initializing application...` so no boot timing changes, never on Replay, Play build, reduced motion or `∞`; tested by stubbing `Math.random`, with no production test hook
  - Stage 5 PRD "Frozen runtime": no frozen file changes (scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api); new code only in layer.ts, layer-timing.ts and the build components
  - Stage 5 PRD "Launch scope": the easter eggs are the last phase and may move to v1.1 without touching the rest
  - D17 build windows with our own neutral chrome (the dots stay neutral, no OS branding)
  - D2 Astro + React + TypeScript strict; the runtime and build components are plain TypeScript outside React
  - Presentation-only scope and D1 English only
- Applicable anti-patterns:
  - Layout-shifting changes (the Toast is fixed-position and animates transform and opacity only; the third boot log must not change the boot box)
  - Generic fade-ups (the Toast is a log line with the `warn` style, not a generic notification)
  - Many timers instead of one loop (the Toast lifetime runs on the runtime clock's frame loop, no `setTimeout`)
  - Mixing the two registers (the Toast and the Coffee line are build layer only, `aria-hidden`)
  - Raw values instead of tokens (colors, shadows and spacing from tokens.css)
  - OS or app branding (the dots stay three neutral dots)
  - Publishing private data and banned copy patterns in new copy (no em dashes)
  - Weakening tests to get a green run (the implementer never edits tests; stale ones go to the test pair)
  - Writing pipeline artifacts under `.claude/`
- Applicable architectural rules:
  - The build layer is one overlay, aria-hidden except the dock's role="group" controls, animating only transform, opacity and clip-path
  - Frozen runtime files checked by `pnpm check:frozen`; the injectable clock (`page.clock` in E2E)
  - Budgets: critical JS <= 20 KB gzip, runtime + effects <= 18 KB, total JS <= 90 KB, CSS <= 25 KB; Lighthouse >= 95, LCP <= 2.5 s, CLS <= 0.01
  - SSG with complete final HTML; the build layer exists only while the runtime runs on `/`
  - docs/ is the source of truth; relay artifacts live in PRPs/
- Result: PROCEED
```

## Source PRD

- `PRPs/prds/stage-5-extras.prd.md` — Implementation Phases row 5: "Easter eggs" — Goal: Two small jokes for the people who look closely, with no cost to the rhythm. — Success signal: AC-13, AC-14 and AC-16 pass; all CI jobs are green; the owner approves the extras on the preview.

## Summary

Phase 5 adds the two easter eggs and closes the stage. B25: `BuildWindow.ts` accepts an optional close handler that is wired to the first window dot only (a plain span, no `tabindex`, `stopPropagation` so the bar's skip does not also run); `layer.ts` answers it with one `actions.skip()` and a new `Toast` build component (`src/components/build/Toast.ts`, the `LogLine` `warn` style, `aria-hidden`, fixed just above the dock, opacity and transform only, about 2.5 s on the runtime clock) reading `Window closed. Building anyway...`. Coffee: the boot terminal's logs become `{ text, level }` entries; `layer.ts` decides once per page load, with a pure selection function in `layer-timing.ts` (`Math.random() < 0.05`), whether to add a `warn` line `Coffee level low` that appears together with `Initializing application...` and before `Opening hero.tsx...`; `bootLogCount` gains an optional extra-lines parameter so no existing boot timing changes. The last task is the stage close-out verification: the full e2e, axe, budgets and Lighthouse runs and `pnpm check:frozen`. The Stage 5 AC to spec mapping for AC-8 to AC-16 in `docs/context/testing.md` is a docs-sync expectation, not an implementer task.

## User Story

As a developer who looks closely at the build / I want a click on the window's first dot and an occasional boot line to answer with a small joke / So that the site rewards curiosity without slowing the build or breaking the readable page.

## Problem Statement

After Phases 1 to 4 the site has the palette, scroll-spy, the card to page transition and the ENOENT 404, but the two planned easter eggs do not exist: the three window dots are inert spans, a click on them only reaches the bar's skip, and the boot always shows exactly two fixed `info` lines. The stage also still needs its closing quality gates (full e2e, axe, budgets, Lighthouse, frozen check) run against the finished whole.

## Solution Statement

Keep every change inside the allowed non-frozen files. The dot handler is optional in `createBuildWindow` so existing callers and tests are unaffected; the Toast reuses `createLogLine('warn', ...)` and a frame loop on the runtime clock, with its timing math as pure helpers in `layer-timing.ts`. The Coffee decision is a pure function of one `Math.random()` value taken once per page load at the first `createBuildLayer` call (a module-level flag makes Replay and Play build, which create later layers, never roll again), and the boot terminal keeps its fixed box while rendering three entries instead of two.

## Metadata

| Field | Value |
|-------|-------|
| Type | feature |
| phase_type | feature |
| Complexity | Medium |
| Systems Affected | `src/strings.ts`, `src/runtime/layer-timing.ts`, `src/runtime/layer.ts`, `src/components/build/` (BuildWindow, BootTerminal, new Toast), `src/styles/build-layer.css` |
| Dependencies | Phases 1 to 4 complete (uncommitted in the feature worktree); no new packages |
| Estimated Tasks | 7 |
| Source PRD line ref | `PRPs/prds/stage-5-extras.prd.md` row 5, AC-13, AC-14, AC-16 |

## Mandatory Reading

| Priority | Path | Lines | Why |
|----------|------|-------|-----|
| P0 | `PRPs/prds/stage-5-extras.prd.md` | 87-88, 90, 172, 221-224 | AC-13, AC-14, AC-16, the easter egg technical approach and the Phase 5 scope |
| P0 | `src/components/build/BuildWindow.ts` | 21-50 | The dots, the bar and command-line click wiring to extend with an optional close handler |
| P0 | `src/components/build/BootTerminal.ts` | 6-12, 33-43 | `setLogs(lines: string[])` to change to `{ text, level }` entries |
| P0 | `src/components/build/LogLine.ts` | 3-30 | `LogLevel`, the `warn` glyph and `createLogLine` the Toast and the Coffee line reuse |
| P0 | `src/runtime/layer.ts` | 83-104, 214-250, 293-312, 382-386, 417-426, 514-531 | Layer creation, the existing `clock.onFrame` loop pattern, `ensureWindow`, the boot creation, the boot logs write and `destroy` |
| P0 | `src/runtime/layer-timing.ts` | 1-16, 43-46 | Timing constants and `bootLogCount`, where the Coffee selection and Toast timing helpers go |
| P0 | `src/strings.ts` | 115-158 | `buildStrings`, where the two new strings go (no em dash) |
| P0 | `src/runtime/main.ts` | 110-145, 242-252 | READ ONLY (frozen): `beginShow` calls `createBuildLayer` again on Replay and Play build; the ready branch calls it with `ready` |
| P1 | `src/styles/build-layer.css` | 14-26, 135-151, 246-251, 495-540 | `.sp-dot`, the dock position and its log, reduced-motion and compact blocks |
| P1 | `src/components/build/CommandDock.ts` | 52-62 | The aria-hidden log wrapper pattern and how the dock log sits above the pill |
| P1 | `src/styles/tokens.css` | 29-32, 89-110 | `--log-warn`, spacing and `--dock-height` tokens; the only allowed literals live here |
| P1 | `tests/e2e/build-layer-show.spec.ts` | 93-250 | The layer invariants the Toast and dots must keep (no focusable control, nothing un-hidden except the dock) |
| P2 | `docs/context/testing.md` | 142-158 | The Stage 5 mapping table the docs-sync pair extends for AC-8 to AC-16 |

## Patterns to Mirror

**WINDOW_DOTS_AND_BAR_CLICK** — the markup and click wiring being extended:

```ts
// SOURCE: .worktrees/stage-5-extras/src/components/build/BuildWindow.ts:34-47
  const chrome = h('div', 'sp-window-chrome');
  const bar = h('div', 'sp-window-bar');
  const dots = h('div', 'sp-dots');
  for (let i = 0; i < 3; i++) dots.append(h('span', 'sp-dot'));
  const name = h('span', 'sp-window-file');
  name.textContent = file;
  bar.append(dots, name);
  const cmd = h('div', 'sp-window-cmd');
  const line = createCommandLine();
  cmd.append(line.el);
  if (onSkip) {
    bar.addEventListener('click', onSkip);
    cmd.addEventListener('click', onSkip);
  }
```

Copied by Task 4 (the first dot gets a listener that calls `event.stopPropagation()` then the close handler; the other two spans stay as they are).

**LOG_LINE_COMPONENT** — the `warn` level and glyph the Toast and Coffee line reuse:

```ts
// SOURCE: .worktrees/stage-5-extras/src/components/build/LogLine.ts:14-30
export function createLogLine(
  level: LogLevel,
  text: string,
  spinner = false,
): {
  el: HTMLDivElement;
  setText(text: string): void;
  setSpinnerFrame(frame: number): void;
} {
  const el = h('div', 'sp-log', { 'data-level': level });
  const glyph = h('span', spinner ? 'sp-log-glyph sp-spinner' : 'sp-log-glyph');
  glyph.textContent = spinner ? SPINNER_FRAMES[0] : GLYPHS[level];
  const label = h('span', 'sp-log-text');
  label.textContent = text;
  el.append(glyph, label);
```

Copied by Task 3 (Toast) and Task 6 (boot entries).

**BOOT_SET_LOGS** — the string-only log renderer to change:

```ts
// SOURCE: .worktrees/stage-5-extras/src/components/build/BootTerminal.ts:36-43
    setLogs(lines) {
      const key = lines.join('\n');
      if (key === logKey) return;
      logKey = key;
      logs.replaceChildren(
        ...lines.map((line) => createLogLine('info', line).el),
      );
    },
```

Copied by Task 6 (entries carry `level`; the cache key includes the level).

**BOOT_LOG_COUNT** — the pure helper that gates when each boot line appears:

```ts
// SOURCE: .worktrees/stage-5-extras/src/runtime/layer-timing.ts:43-46
export function bootLogCount(t: number, enterAt: number): number {
  if (t < enterAt) return 0;
  return Math.min(2, 1 + Math.floor((t - enterAt) / BOOT_LOG_GAP_MS));
}
```

Copied by Task 2 (an optional `extra` count keeps the default results identical) and mirrored for `coffeeSelected` and the Toast helpers.

**BOOT_LOGS_WRITE** — where layer.ts feeds the boot terminal:

```ts
// SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:419-426
        if (boot) {
          boot.setCommand(tl.command, typedChars(t, tl.command), true);
          boot.setLogs(
            [
              buildStrings.initializing,
              buildStrings.openingFile(tl.file),
            ].slice(0, bootLogCount(t, enterAt)),
          );
```

Copied by Task 6.

**CLOCK_FRAME_LOOP** — the one-loop pattern on the runtime clock with cancel handle:

```ts
// SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:237-248
    const start = options.clock.now();
    const render = (now: number) => {
      const elapsed = now - start;
      dock.setCommand(text, openCallChars(elapsed, text.length), true);
      if (elapsed >= openCallDuration(text.length)) {
        cancelLeave?.();
        cancelLeave = null;
        location.assign(link.href);
      }
    };
    render(start);
    cancelLeave = options.clock.onFrame(render);
```

Copied by Task 5 (the Toast's lifetime loop, with its own cancel handle cleared in `destroy`).

**ENSURE_WINDOW** — where the window is created with the skip action:

```ts
// SOURCE: .worktrees/stage-5-extras/src/runtime/layer.ts:293-301
  const ensureWindow = (slot: Slot): Win => {
    if (slot.win) return slot.win;
    const win = createBuildWindow(
      slot.timeline.file,
      slot.timeline.section,
      actions.skip,
    );
    slot.win = win;
    root.append(win.el);
```

Copied by Task 5 (adds the close handler as the fourth argument).

**DOCK_POSITION_AND_LOG** — fixed dock geometry and the aria-hidden log slot above it, tokens only:

```css
/* SOURCE: .worktrees/stage-5-extras/src/styles/build-layer.css:135-145 */
.sp-dock {
  position: fixed;
  bottom: max(var(--space-6), env(safe-area-inset-bottom));
  left: 0;
  right: 0;
  margin-inline: auto;
  height: var(--dock-height);
  width: min(var(--dock-width), calc(100vw - var(--space-8)));
  box-sizing: border-box;
  pointer-events: none;
}
```

Copied by Task 3 (`.sp-toast` uses the same `bottom` base plus the dock height and a gap, and the same width rule).

## Files to Change

| File | Action | Justification |
|------|--------|---------------|
| `src/strings.ts` | UPDATE | New `buildStrings.coffeeLow` and `buildStrings.windowClosed` copy |
| `src/runtime/layer-timing.ts` | UPDATE | Pure `coffeeSelected`, `COFFEE_ODDS`, the optional `extra` parameter of `bootLogCount`, the Toast timing constants and `toastOpacity` |
| `src/components/build/Toast.ts` | CREATE | The `Toast` build component in the `warn` log style, aria-hidden, opacity and transform only |
| `src/styles/build-layer.css` | UPDATE | `.sp-toast` position and `.sp-dot-close` cursor, tokens only |
| `src/components/build/BuildWindow.ts` | UPDATE | Optional close handler on the first dot only |
| `src/components/build/BootTerminal.ts` | UPDATE | `setLogs` takes `{ text, level }` entries |
| `src/runtime/layer.ts` | UPDATE | The B25 close path with the Toast, the once-per-load Coffee decision and the entry-based boot logs |

## NOT Building (Scope Limits)

- Any change to the frozen runtime files (`scheduler`, `clock`, `triggers`, `focus-rule`, `resize`, `keys`, `controls-timing`, `main`, `api`); `pnpm check:frozen` must pass with no new exception.
- A focusable or keyboard-operable dot, a dot with a role or label, or any behavior on the second and third dots (they stay inert; a click on them still reaches the bar's existing skip, as today).
- The Toast on mobile: the compact title bar has no dots, so nothing new there; a tap on it still skips.
- A Coffee test hook, query parameter, fixed date or any production switch (tests stub `Math.random` in an init script).
- A Coffee line or a Toast on Replay, Play build, reduced motion or a saved `∞`.
- The interactive dock (D7), agent cursors (D8), the Phosphor theme and the "unstyled to styled" effect (v1.1).
- Writing or editing tests, and any docs edit: the test pair owns every file under `tests/` (R-X) and the docs-sync pair owns `docs/`; see Notes.
- The owner's review on the Cloudflare preview: a human hand-off, not a pipeline step.

## Step-by-Step Tasks

### Task 1: UPDATE src/strings.ts

**ACTION**: Add two keys to `buildStrings` (do not touch `strings`, whose sub-objects are pinned by exact `toEqual` tests): `coffeeLow: 'Coffee level low'` and `windowClosed: 'Window closed. Building anyway...'`. The log level (`warn`) is not part of the text: it is the entry's `level`, which `LogLine` renders as the warn glyph and color, the same way `Initializing application...` carries no `info` prefix. No em dash and no color literal in either string. Delivers `AC-A1` and `AC-A3`.
**MIRROR**: `BOOT_LOGS_WRITE` (the existing boot strings live in `buildStrings`, `src/strings.ts:134-135`; the keys go next to them).
**VALIDATE**:

```
set -euo pipefail
grep -qF "coffeeLow: 'Coffee level low'" src/strings.ts
grep -qF "windowClosed: 'Window closed. Building anyway...'" src/strings.ts
pnpm check
```

### Task 2: UPDATE src/runtime/layer-timing.ts

**ACTION**: Add pure, dependency-free helpers (the file already imports only `type { Timeline }`, so Node can run it directly). Export `COFFEE_ODDS = 0.05` and `coffeeSelected(roll: number): boolean` returning `roll >= 0 && roll < COFFEE_ODDS` (so it selects the line for values in [0, 0.05) and never otherwise, NaN included). Change `bootLogCount(t, enterAt)` to `bootLogCount(t, enterAt, extra = 0)`: `0` before `enterAt`; otherwise `Math.min(2 + extra, 1 + extra + Math.floor((t - enterAt) / BOOT_LOG_GAP_MS))`. With `extra = 0` every result is identical to today (0, 1, 1, 2, capped at 2); with `extra = 1` the Initializing and Coffee lines appear together at `enterAt` (count 2) and `Opening` follows 100 ms later (count 3), so the boot clock is unchanged. Export `TOAST_MS = 2500`, `TOAST_IN_MS = 150`, `TOAST_OUT_MS = 250` and `toastOpacity(elapsed: number): number` (0 at 0, rising linearly to 1 over `TOAST_IN_MS`, holding at 1, falling linearly to 0 over the last `TOAST_OUT_MS` before `TOAST_MS`, 0 at and after `TOAST_MS`, built from the existing `progressBetween`). Delivers `AC-A3`, `AC-A4` and the Toast lifetime of `AC-A1`.
**MIRROR**: `BOOT_LOG_COUNT` (src/runtime/layer-timing.ts:43-46).
**VALIDATE**:

```
set -euo pipefail
node --experimental-strip-types --input-type=module - <<'EOF'
import assert from 'node:assert/strict';
const m = await import('./src/runtime/layer-timing.ts');
assert.equal(m.coffeeSelected(0), true);
assert.equal(m.coffeeSelected(0.0499), true);
assert.equal(m.coffeeSelected(0.05), false);
assert.equal(m.coffeeSelected(0.5), false);
assert.equal(m.coffeeSelected(0.9999), false);
assert.equal(m.coffeeSelected(-0.1), false);
assert.equal(m.coffeeSelected(Number.NaN), false);
assert.equal(m.bootLogCount(809, 810), 0);
assert.equal(m.bootLogCount(810, 810), 1);
assert.equal(m.bootLogCount(909, 810), 1);
assert.equal(m.bootLogCount(910, 810), 2);
assert.equal(m.bootLogCount(60000, 810), 2);
assert.equal(m.bootLogCount(809, 810, 1), 0);
assert.equal(m.bootLogCount(810, 810, 1), 2);
assert.equal(m.bootLogCount(909, 810, 1), 2);
assert.equal(m.bootLogCount(910, 810, 1), 3);
assert.equal(m.bootLogCount(60000, 810, 1), 3);
assert.equal(m.toastOpacity(0), 0);
assert.equal(m.toastOpacity(m.TOAST_IN_MS), 1);
assert.equal(m.toastOpacity(1200), 1);
assert.equal(m.toastOpacity(m.TOAST_MS), 0);
assert.equal(m.toastOpacity(m.TOAST_MS + 500), 0);
assert.ok(m.toastOpacity(m.TOAST_MS - m.TOAST_OUT_MS / 2) > 0);
assert.ok(m.toastOpacity(m.TOAST_MS - m.TOAST_OUT_MS / 2) < 1);
assert.equal(m.TOAST_MS, 2500);
console.log('PASS: Coffee selection, boot log count and Toast timing behave');
EOF
pnpm check
```

### Task 3: CREATE src/components/build/Toast.ts and UPDATE src/styles/build-layer.css

**ACTION**: Create `Toast.ts` exporting `createToast(level: LogLevel, text: string): { el: HTMLDivElement; setOpacity(value: number): void }`. The root is `h('div', 'sp-toast', { 'aria-hidden': 'true' })` holding `createLogLine(level, text).el`; it has no `tabindex`, no button, no link. `setOpacity` caches the last value and writes only the inline `opacity` and `transform: translateY(${(1 - value) * 8}px)` (transform and opacity only, never `display`, `visibility` or a layout property). In `build-layer.css` add, near the dock rules, `.sp-toast` with `position: fixed`, `bottom: calc(max(var(--space-6), env(safe-area-inset-bottom)) + var(--dock-height) + var(--space-2))`, `left: 0`, `right: 0`, `margin-inline: auto`, `width: min(var(--dock-width), calc(100vw - var(--space-8)))`, `box-sizing: border-box`, `padding: 0 var(--space-4)`, `pointer-events: none`, `opacity: 0` and no `transition` or `animation` (the frame loop drives it); and `.sp-dot-close { cursor: pointer; }`. Tokens only: no color, shadow or raw spacing literal, no `@keyframes`. Delivers `AC-A1`.
**MIRROR**: `LOG_LINE_COMPONENT` (src/components/build/LogLine.ts:14-30) and `DOCK_POSITION_AND_LOG` (src/styles/build-layer.css:135-145).
**VALIDATE**: `pnpm check && pnpm lint && pnpm check:tokens` (the Toast is wired and exercised end to end by Task 5's browser check; this task is checked at compile, lint and token level because nothing renders it until then).

### Task 4: UPDATE src/components/build/BuildWindow.ts

**ACTION**: Change the signature to `createBuildWindow(file, section, onSkip?, onClose?)`. When `onClose` is provided, give the first dot (index 0 only) the extra class `sp-dot-close` and add a click listener that calls `event.stopPropagation()` and then `onClose()`, so the bar's own `onSkip` listener does not run a second time. Keep the dots plain `<span>` elements: no `tabindex`, no `role`, no `aria-label`, no `button`. The second and third dots get no class and no listener (inert). Do not change the bar and command-line `onSkip` wiring. Delivers `AC-A1` and `AC-A2`.
**MIRROR**: `WINDOW_DOTS_AND_BAR_CLICK` (src/components/build/BuildWindow.ts:34-47).
**VALIDATE**:

```
set -euo pipefail
pnpm check
pnpm lint
BASE=210ecfef5d24eb1a152e0343ef418182d8ce243b
if git diff --unified=0 "$BASE" -- src/components/build/BuildWindow.ts | grep -E "^\+[^+]" | grep -iE "tabindex|role|aria-label"; then
  echo "FAIL: a dot must not be focusable or labelled"; exit 1
else
  echo "PASS: BuildWindow adds no focus or label attributes"
fi
```

(Callers pass no `onClose` yet, so this task changes no behavior until Task 5; the browser check there exercises the dot.)

### Task 5: UPDATE src/runtime/layer.ts (B25 close path with the Toast)

**ACTION**: In `createBuildLayer`, import `createToast`, `TOAST_MS` and `toastOpacity`. Add `let toast: ReturnType<typeof createToast> | null = null` and `let cancelToast: (() => void) | null = null`. Add `showToast()`: remove and cancel any toast already showing (so a second click restarts it), create `createToast('warn', buildStrings.windowClosed)`, append it to `root`, set `start = options.clock.now()`, and run ONE frame loop on `options.clock.onFrame` (the `CLOCK_FRAME_LOOP` shape) that calls `toast.setOpacity(toastOpacity(now - start))` and, when `now - start >= TOAST_MS`, removes the element and clears `toast` and `cancelToast`; call the render once at `start` so the first frame never shows an un-faded toast. Add `closeFromDot = () => { actions.skip(); showToast(); }` and pass it as the fourth argument of `createBuildWindow` in `ensureWindow` (the existing `actions.skip` third argument stays, for bar and command-line clicks). In `destroy()` cancel the toast loop and remove the element (the existing `root.remove()` already removes it from the page). Do not add a `setTimeout`. The `ready` early-return branch and the compact layout need no change: no windows exist there. Delivers `AC-A1` and `AC-A2`.
**MIRROR**: `CLOCK_FRAME_LOOP` (src/runtime/layer.ts:237-248) and `ENSURE_WINDOW` (src/runtime/layer.ts:293-301).
**VALIDATE**:

```
set -euo pipefail
pnpm build
pnpm exec astro preview --port 4399 >/dev/null 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true' EXIT
for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:4399/ && break; sleep 1; done
node --input-type=module - <<'EOF'
import { chromium } from '@playwright/test';
const fail = (m) => { console.error('FAIL: ' + m); process.exit(1); };
const b = await chromium.launch();
const open = async (view) => {
  const ctx = await b.newContext({ viewport: view });
  const p = await ctx.newPage();
  await p.clock.install();
  await p.goto('http://127.0.0.1:4399/');
  await p.clock.runFor(1800);
  return p;
};
const state = (p, id) => p.evaluate((s) => document.getElementById(s).getAttribute('data-build-state'), id);

const p = await open({ width: 1280, height: 800 });
if ((await p.locator('.sp-window[data-section="top"]').count()) !== 1) fail('the hero window should be open at 1.8 s');
const kinds = await p.locator('.sp-window[data-section="top"] .sp-dot').evaluateAll((els) =>
  els.map((el) => ({ tag: el.tagName, tabindex: el.getAttribute('tabindex'), close: el.classList.contains('sp-dot-close') })));
if (kinds.length !== 3) fail('expected three dots: ' + JSON.stringify(kinds));
if (kinds.some((k) => k.tag !== 'SPAN' || k.tabindex !== null)) fail('a dot is focusable: ' + JSON.stringify(kinds));
if (!kinds[0].close || kinds[1].close || kinds[2].close) fail('only the first dot is the close dot: ' + JSON.stringify(kinds));
await p.evaluate(() => document.querySelector('.sp-window[data-section="top"] .sp-dot').click());
await p.clock.runFor(34);
const after = await state(p, 'top');
if (after !== 'skipped' && after !== 'done') fail('the hero should be skipped within a frame or two, got ' + after);
if ((await state(p, 'about')) !== 'pending') fail('about must stay pending: one skip, not two');
const toast = p.locator('.sp-toast');
if ((await toast.count()) !== 1) fail('expected one toast');
if ((await toast.getAttribute('aria-hidden')) !== 'true') fail('the toast must be aria-hidden');
if ((await toast.locator('.sp-log').getAttribute('data-level')) !== 'warn') fail('the toast must use the warn level');
const text = (await toast.textContent()) || '';
if (!text.includes('Window closed. Building anyway...')) fail('toast text: ' + text);
await p.clock.runFor(300);
const tb = await toast.boundingBox();
const db = await p.locator('.sp-dock').boundingBox();
if (!tb || !db) fail('toast or dock has no box');
if (tb.y + tb.height > db.y + 0.5) fail('the toast must sit above the dock');
const inLayer = await toast.evaluate((el) => !!el.closest('[data-build-layer]'));
if (!inLayer) fail('the toast must be inside the build layer');
await p.clock.runFor(1500);
if ((await toast.count()) !== 1) fail('the toast should still show at about 2 s');
await p.clock.runFor(1000);
if ((await toast.count()) !== 0) fail('the toast should be gone after about 2.5 s');

const q = await open({ width: 1280, height: 800 });
await q.evaluate(() => document.querySelectorAll('.sp-window[data-section="top"] .sp-dot')[1].click());
await q.clock.runFor(34);
if ((await q.locator('.sp-toast').count()) !== 0) fail('the second dot must not show a toast');

const m = await open({ width: 375, height: 812 });
const barDisplay = await m.locator('.sp-window[data-section="top"] .sp-window-bar').evaluate((el) => getComputedStyle(el).display);
if (barDisplay !== 'none') fail('the compact title bar must have no dots (display none), got ' + barDisplay);
await b.close();
console.log('PASS: first dot closes once with a warn Toast; other dots inert; no dots on mobile');
EOF
```

### Task 6: UPDATE src/components/build/BootTerminal.ts and src/runtime/layer.ts (Coffee)

**ACTION**: In `BootTerminal.ts` export `interface BootLog { text: string; level: LogLevel }` (import `LogLevel` as a type from `./LogLine`) and change `setLogs(lines: BootLog[])`: the cache key is `lines.map((l) => `${l.level}:${l.text}`).join('\n')` and each entry renders as `createLogLine(entry.level, entry.text).el`. Do not touch `.sp-boot`'s size or its fold math. In `layer.ts` add a module-level `let firstLayer = true`. At the top of `createBuildLayer`, compute `const coffee = firstLayer && !options.ready && options.speed !== 'inf' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && coffeeSelected(Math.random());` and then set `firstLayer = false` (so the roll happens at most once per page load, at the first layer; Replay and Play build create later layers and never roll; when the first layer is a `ready` one, a later Replay cannot roll either). Replace the boot logs write with entries: `[{ text: buildStrings.initializing, level: 'info' }, ...(coffee ? [{ text: buildStrings.coffeeLow, level: 'warn' }] : []), { text: buildStrings.openingFile(tl.file), level: 'info' }].slice(0, bootLogCount(t, enterAt, coffee ? 1 : 0))`. This keeps `Initializing application...` and the Coffee line appearing together at `enterAt` and `Opening hero.tsx...` 100 ms later, so no boot timing moves (hero headline readable by 2.0 s, final by 3.2 s of clock time). Call `Math.random` nowhere else and read no global test hook. Delivers `AC-A3` and `AC-A4`.
**MIRROR**: `BOOT_SET_LOGS` (src/components/build/BootTerminal.ts:36-43) and `BOOT_LOGS_WRITE` (src/runtime/layer.ts:419-426).
**VALIDATE**:

```
set -euo pipefail
pnpm build
pnpm exec astro preview --port 4399 >/dev/null 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null || true' EXIT
for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:4399/ && break; sleep 1; done
node --input-type=module - <<'EOF'
import { chromium } from '@playwright/test';
const fail = (m) => { console.error('FAIL: ' + m); process.exit(1); };
const b = await chromium.launch();
const view = { width: 1280, height: 800 };
const boot = async (roll, opts = {}) => {
  const ctx = await b.newContext({ viewport: view, ...opts });
  await ctx.addInitScript((r) => { Math.random = () => r; }, roll);
  const p = await ctx.newPage();
  await p.clock.install();
  await p.goto('http://127.0.0.1:4399/');
  return p;
};
const logs = (p) => p.locator('.sp-boot .sp-log').evaluateAll((els) =>
  els.map((el) => ({ level: el.getAttribute('data-level'), text: el.textContent })));

const p = await boot(0.01);
await p.clock.runFor(850);
let l = await logs(p);
if (l.length !== 2 || !l[0].text.includes('Initializing application...') || l[1].level !== 'warn' || !l[1].text.includes('Coffee level low')) {
  fail('Coffee must appear together with Initializing: ' + JSON.stringify(l));
}
await p.clock.runFor(150);
l = await logs(p);
if (l.length !== 3 || !l[2].text.includes('Opening hero.tsx...')) fail('Opening must follow the Coffee line: ' + JSON.stringify(l));
const fit = await p.evaluate(() => {
  const box = document.querySelector('.sp-boot').getBoundingClientRect();
  const last = [...document.querySelectorAll('.sp-boot .sp-log')].pop().getBoundingClientRect();
  return { boxBottom: box.bottom, lastBottom: last.bottom, boxHeight: box.height };
});
if (fit.lastBottom > fit.boxBottom + 0.5) fail('the third boot line overflows the terminal box: ' + JSON.stringify(fit));
if (Math.abs(fit.boxHeight - 128) > 0.5) fail('the boot box height changed: ' + JSON.stringify(fit));

const n = await boot(0.05);
await n.clock.runFor(1000);
l = await logs(n);
if (l.length !== 2 || l.some((x) => x.text.includes('Coffee'))) fail('a roll of 0.05 must never show Coffee: ' + JSON.stringify(l));

const r = await boot(0.01);
await r.clock.runFor(300);
await r.keyboard.press('Shift+Escape');
let done = false;
for (let i = 0; i < 30 && !done; i++) {
  await r.clock.runFor(500);
  done = (await r.locator('.sp-dock').getAttribute('data-state')) === 'done';
}
if (!done) fail('the build never reached the done state');
await r.evaluate(() => document.querySelector('[data-dock-action="replay"]').click());
await r.clock.runFor(1000);
l = await logs(r);
if (l.length === 0 || l.some((x) => x.text.includes('Coffee'))) fail('Replay must never show Coffee: ' + JSON.stringify(l));

const rm = await boot(0.01, { reducedMotion: 'reduce' });
if (((await rm.locator('body').innerText()).includes('Coffee level low')) || (await rm.locator('.sp-boot').count()) !== 0) fail('no Coffee line under reduced motion');
const inf = await b.newContext({ viewport: view });
await inf.addInitScript(() => { Math.random = () => 0.01; localStorage.setItem('sp-speed', 'inf'); });
const ip = await inf.newPage();
await ip.goto('http://127.0.0.1:4399/');
if ((await ip.locator('body').innerText()).includes('Coffee level low')) fail('no Coffee line with a saved infinity');
await b.close();
console.log('PASS: Coffee appears with Initializing on a low roll and never on Replay, a high roll, reduced motion or infinity');
EOF
```

### Task 7: VERIFY the stage close-out gates (no file is changed)

**ACTION**: No file is changed. Run the stage's closing gates against the finished worktree: the full unit suite, the production build, the budget, privacy and frozen checks, the full Playwright suite (the existing hero timing specs, `tests/e2e/section-budgets.spec.ts` and `tests/e2e/behavior-gaps.spec.ts`, are the evidence that no boot timing moved), the axe matrices inside it, and Lighthouse CI on `/` and `/projects/relay/`. Record in the implementation report the measured budget numbers (critical JS, runtime, total JS, CSS) and the Lighthouse medians so the docs-sync pair can add them to `docs/context/testing.md`. If Chromium is not available for Lighthouse the command prints `SOFT-FAIL: <reason>` and exits 0 for that step only; every other step must pass. Delivers `AC-A5` and `AC-A6`.
**MIRROR**: `CLOCK_FRAME_LOOP` is not copied here; the page under test is the finished build. No code is copied.
**VALIDATE**:

```
set -euo pipefail
pnpm build
pnpm test
pnpm check:budgets
pnpm check:privacy
pnpm check:frozen
pnpm test:e2e
CHROME="$(node -p "require('@playwright/test').chromium.executablePath()")"
if [ -z "$CHROME" ] || [ ! -e "$CHROME" ]; then
  echo "SOFT-FAIL: no Chromium binary for Lighthouse; record it, CI runs the lighthouse job"
else
  CHROME_PATH="$CHROME" pnpm lighthouse
fi
```

## Validation Commands

### Level 1: STATIC_ANALYSIS

```
set -euo pipefail
pnpm check
pnpm lint
pnpm format:check
pnpm check:tokens
```

### Level 2: CONTENT_INVARIANTS and UNIT_TESTS

```
set -euo pipefail
pnpm test
pnpm build
pnpm check:budgets
pnpm check:privacy
pnpm check:frozen
BASE=210ecfef5d24eb1a152e0343ef418182d8ce243b
# Toast.ts is new in this phase: mark it intent-to-add so git diff shows it as added lines
git add -N -- src/components/build/Toast.ts
if git diff --unified=0 "$BASE" -- src/components/build/BuildWindow.ts src/components/build/Toast.ts | grep -E "^\+[^+]" | grep -iE "tabindex"; then
  echo "FAIL: dots and the Toast must never be focusable"; exit 1
else
  echo "PASS: no tabindex on the dots or the Toast"
fi
if git diff --unified=0 "$BASE" -- src/components/build/Toast.ts src/components/build/BootTerminal.ts src/components/build/BuildWindow.ts | grep -E "^\+[^+]" | grep -E "setTimeout|setInterval"; then
  echo "FAIL: the build components must not own timers"; exit 1
else
  echo "PASS: no timers in the build components"
fi
if git diff --unified=0 "$BASE" -- src/runtime/layer.ts | grep -E "^\+[^+]" | grep "Math.random" | grep -v "coffeeSelected(Math.random())"; then
  echo "FAIL: Math.random may only feed coffeeSelected in layer.ts"; exit 1
else
  echo "PASS: Math.random feeds only the Coffee selection in layer.ts"
fi
```

`pnpm test` is the Vitest suite. No existing unit test is made false by this phase: `tests/unit/runtime-layer-timing.test.ts` calls `bootLogCount(t, enterAt)` with two arguments, whose results are unchanged by the optional `extra` default; `tests/unit/build-layer-components.test.ts` asserts only the existing `buildStrings` values and imports neither `BuildWindow` nor `BootTerminal`.

### Level 3: INTEGRATION

```
set -euo pipefail
pnpm build
pnpm test:e2e
```

No test is excluded: the audit of `tests/` in the worktree found no assertion that this phase makes false (see Notes), so there is no `--grep-invert` pattern. The B25 and Coffee behaviors are exercised by Tasks 5 and 6's browser checks; Task 7 runs the whole suite and the other stage gates.

## Acceptance Criteria

- **AC-A1 (PRD AC-13):** Given 1280x800 and a section building, a click on the window's first dot closes the window, the section reaches its done state within one frame (one skip, not two: the next section stays pending), and a Toast `warn  Window closed. Building anyway...` in the `warn` log style appears just above the dock, inside the `aria-hidden` build layer, and disappears after about 2.5 s of clock time.
- **AC-A2 (PRD AC-13):** The first dot never takes keyboard focus (a plain span, no `tabindex`), the other two dots stay inert (no toast), and at 375x812 the compact title bar has no dots and a tap on it still skips.
- **AC-A3 (PRD AC-14):** Given `Math.random` stubbed before load to a value below 0.05, when the boot runs at 1x, the boot terminal shows `Coffee level low` in the `warn` style appearing together with `Initializing application...` and before `Opening hero.tsx...`, and the hero still has its headline readable by 2.0 s and reaches its final state by 3.2 s of clock time (no boot timing changes).
- **AC-A4 (PRD AC-14):** Given a value of 0.05 or more, or Replay or Play build, reduced motion or a saved `∞`, the Coffee line never appears; the pure selection function selects the line for values in [0, 0.05) and never otherwise.
- **AC-A5 (PRD AC-16):** `pnpm check:budgets` passes (critical JS <= 20 KB gzip, runtime + effects <= 18 KB, total JS <= 90 KB, CSS <= 25 KB), `pnpm check:frozen` passes with no new bug-fix exception, and every existing spec passes (no spec is stale for this phase).
- **AC-A6 (PRD AC-16):** The stage close-out gates pass: the full e2e suite including the axe matrices, and Lighthouse CI on `/` and `/projects/relay/` with every category >= 0.95, CLS <= 0.01 and LCP <= 2.5 s; the Stage 5 AC to spec mapping for AC-8 to AC-16 in `docs/context/testing.md` is delivered by the docs-sync and test pair (see Notes), not by the implementer.

R8b (PRD AC-N token check) is satisfied: every item above carries its `(PRD AC-N)` token.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| The third boot line does not fit the fixed 128 px terminal (about 102 px of content; four 13 px mono rows, three gaps and the dots come to about 103 px) | M | M | Task 6's check measures the last log against the box bottom and the box height; if it overflows, tighten spacing with existing tokens inside `.sp-boot-body` only, never change the terminal's height, which the fold math measures |
| The 1 in 20 Coffee roll makes unstubbed e2e boot specs nondeterministic (a layout, axe or CLS spec sampled after 810 ms would see a third line) | M | M | The test pair adds a deterministic `Math.random` init script (a roll of 0.5 or higher) to the shared e2e support and a dedicated stubbed Coffee spec (see Notes); existing boot assertions only use `toContain` |
| The Toast overlaps the dock's own log line (the `sp-dock-log` slot sits above the pill) | L | L | The dock log is empty while a section is building after the first Enter; the Toast sits one `--space-2` above the pill; the layout and CLS specs run unexcluded in Level 3 |
| The close click double-skips (dot, then bar) | L | H | `stopPropagation` in the dot handler; Task 5's check asserts About stays `pending` |
| The Toast or a dot trips `build-layer-show.spec.ts` invariants (a focusable control, an un-hidden layer element, an animated property outside transform and opacity) | L | H | The Toast root is `aria-hidden`, dots are plain spans, only inline `opacity` and `transform` are written, no CSS `transition` or `animation`; Level 3 runs that spec unexcluded |
| The first layer is created in the `ready` branch and a later Replay would roll | L | M | The `firstLayer` flag is set on every first call, before the `ready` early return, so only the initial page load ever rolls |
| New CSS or JS pushes a budget | L | L | The additions are a few hundred bytes against 6 KB of critical headroom, 4 KB of runtime headroom and 16 KB of CSS headroom; `pnpm check:budgets` in Levels 2 and Task 7 |

## Notes

- **TDD routing (this plan, against the relay repo):** Current value of `tdd` in `docs/context/methodology.md`: **false**. Test-after ordering — when a test framework is declared, the test pair (test-writer/test-reviewer) authors and maintains the suite from the Acceptance Criteria above, after the Implementer + Code Review; with no framework declared, no tests are authored.
- **Test-file routing:** this phase's test-file creation and updates are routed through the `test-writer`/`test-reviewer` pair's lifecycle ledger (`/relay-write-test` → `/relay-test-write-review`), not authored by the Implementer — R-X is a blanket straight-fail on any test glob in the Implementer's diff. No task below and no `## Files to Change` row targets a test file, so this plan's `**VALIDATE**` commands exercise the change directly rather than invoking the test framework.
- **Existing assertions searched (worktree `tests/`), routed to the test pair:**
  - NONE ARE STALE. There is no named exclusion in Level 2 or Level 3 and no `--grep-invert` pattern. Details of what was checked:
  - Dots: no test mentions `sp-dot` or `sp-dots`, and none pins the dots as three inert spans. The only dot-adjacent specs click the bar or command line, never a dot: `tests/e2e/controls-skip.spec.ts` ("a click on the window title bar skips, a click on the window body does not, and a click on the command bar skips") clicks the bar centre; `tests/e2e/mobile-build.spec.ts` taps `.sp-window-cmd`.
  - `tests/e2e/build-layer-show.spec.ts` ("keeps the layer in one decorative overlay outside main and only catches clicks on the bars") counts focusable controls (`[tabindex]`, `a`, `button:not(.sp-dock-btn)`) and un-hidden layer elements outside the dock; it stays green only if the dots and Toast respect the constraints in Tasks 3 to 5 (no `tabindex`, Toast `aria-hidden`, transform and opacity only).
  - Boot logs: no test calls `createBootTerminal`, `setLogs` or `createLogLine`, and none fixes the log count. `tests/e2e/build-layer-show.spec.ts` ("shows the boot, folds it into the dock, opens and closes the hero window, then builds About in the dock") and `tests/e2e/section-dock-logs.spec.ts` ("keeps the hero on its boot logs, with no per-section dock log") assert `toContain('Initializing application...')` and `toContain('Opening hero.tsx...')` on `.sp-boot` text, which an extra Coffee line does not break. `tests/unit/runtime-layer-timing.test.ts` ("boot logs": two-argument `bootLogCount` results 0, 1, 1, 2 and the cap of 2) is unchanged by the optional `extra` default; `tests/unit/build-layer-components.test.ts` asserts only the existing `buildStrings` values and an exact `toEqual` on `sectionLabels`, so new `buildStrings` keys are safe (do not add keys to `strings.notFound`, `strings.theme` or other pinned `strings` sub-objects).
  - Randomness: no test uses `Math.random` or stubs it in an init script, so none is `Math.random`-sensitive today; the Coffee roll is the first production use. The axe boot cell (`tests/e2e/axe-build-matrix.spec.ts`, the "boot" moment) samples at the hero `command` state, before the 810 ms enter, so no boot log, Coffee included, is on screen; mid-hero and mid-projects samples show windows with the new first-dot class, which axe sees inside the `aria-hidden` layer without a focusable element. Every axe check of the Toast must sample after its fade-in settles (at least `TOAST_IN_MS` = 150 ms after the click, opacity 1) because it animates opacity and transform.
  - Not touched: `tests/unit/design-tokens.test.ts` (new CSS uses tokens only), `tests/unit/image-resolve-contract.test.ts` (pins only the `.sp-ascii` and `.sp-blur-cover` rules), the layer-absent specs (no layer is created on the instant paths, so there is no Toast or boot there).
- **New coverage for the test pair (not authored by the implementer):**
  - Vitest: `coffeeSelected` for [0, 0.05) and never otherwise (0, 0.0499, 0.05, 0.5, 1, negative, NaN), `bootLogCount` with `extra` 0 and 1, `toastOpacity` and the Toast constants.
  - Playwright (with `page.clock` and element clicks inside `page.evaluate`): AC-13 (first dot closes once with the warn Toast above the dock, gone after about 2.5 s, other dots inert, no dots at 375x812) and AC-14 (Coffee with `Math.random` stubbed in an `addInitScript`, the 2.0 s and 3.2 s hero marks unchanged, never on Replay, reduced motion or a saved `∞`). Make the existing e2e boot specs deterministic with a stubbed roll of 0.05 or more in `tests/e2e/support/` so the 1 in 20 chance never flakes them.
- **Docs-sync expectation (docs/ is not an implementer task):** the docs-sync pair adds the Stage 5 AC to spec mapping for AC-8 to AC-16 to `docs/context/testing.md` (Phase 1 added AC-1 to AC-7; the later phases' syncs deferred theirs): AC-8 `tests/e2e/scroll-spy.spec.ts`, `tests/unit/scroll-spy-contract.test.ts`; AC-9 and AC-10 `tests/e2e/card-project-page.spec.ts`, `tests/e2e/card-project-page-bfcache.spec.ts`, `tests/unit/card-project-page.test.ts`; AC-11 and AC-12 `tests/e2e/not-found-window.spec.ts`, `tests/e2e/not-found.spec.ts`, `tests/unit/not-found-suggest.test.ts`; AC-13 and AC-14 the new Phase 5 specs above; AC-15 `tests/e2e/palette-axe.spec.ts`, `tests/e2e/subpages-axe.spec.ts` (the 404 cells), `tests/e2e/axe-build-matrix.spec.ts`; AC-16 `pnpm check:frozen`, `pnpm check:budgets`, the budget specs and the CI Lighthouse job. It also records the Stage 5 Phase 5 budget numbers measured by Task 7 and the specs updated in Stage 5 (the 404 specs, the collapsed-dock assertions, `tests/e2e/runtime-timeline-contract.spec.ts`).
- **Reading of `warn  <text>`:** the PRD's `warn  Coffee level low` and `warn  Window closed. Building anyway...` are written level-then-text, the notation docs/03 uses for log levels. The plan implements `level: 'warn'` with the text `Coffee level low` or `Window closed. Building anyway...` (the `LogLine` renders the warn glyph and `--log-warn` color, the same way `info` lines carry no `info` word). The test pair should assert `[data-level="warn"]` and the message text.
- **Clicks on the second and third dot:** they stay inert in the sense of "no close behavior and no toast". Because the dots sit inside the title bar, a click on them still bubbles to the bar's existing skip handler, exactly as today; the plan does not change that.
- **Real time:** the Toast's "about 2.5 s of real time" runs on the runtime clock's frame loop (the clock is not scaled by build speed; Playwright's `page.clock` controls it), so one loop and no timer are added, consistent with the frozen-clock tests.
- Grounding was read directly from the worktree `C:/repos/site-pro/.worktrees/stage-5-extras` (phases 1 to 4 present but uncommitted): `BuildWindow.ts`, `BootTerminal.ts`, `LogLine.ts`, `CommandDock.ts`, `layer.ts`, `layer-timing.ts`, `main.ts`, `build-layer.css`, `tokens.css`, `strings.ts`; no research subagents were dispatched except a read-only audit of `tests/` that produced the list above.

---

*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Implemented: 2026-11-28*
*Status: IMPLEMENTED*

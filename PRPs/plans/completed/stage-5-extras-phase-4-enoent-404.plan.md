# Feature: ENOENT 404 (Phase 4 of stage-5-extras)

```
**Decision Gate**
- Active context: none
- Activated criteria: creation or change of components (the ErrorWindow page component, the 404 typed dock line, a `head` slot in Base.astro); cross-cutting patterns (two registers: the 404 message is page content and the typed line is aria-hidden build layer; tokens only; budgets; the frozen-runtime check); impact on shared UI (the 404 page, Base.astro's head); business rules for navigation (N12 the 404 and its suggestion) and build (a light build layer with no runtime), content (404 copy, privacy of the path line)
- Decisions found:
  - Stage 5 PRD "404 window": an `error.log` window in the page register with the `<h1>` `Page not found.`, the ENOENT line, the suggestion and `Go home`, complete without JavaScript; the path filled as text; a typed `open("/path");` line in a light `aria-hidden` layer with its own loop and no runtime
  - Stage 5 PRD "404 suggestion": the closest `/projects/<slug>` (edit distance <= 2 or a prefix of at least 3 characters), otherwise `/#projects`; the text shows the real destination
  - Stage 5 PRD "Frozen runtime": no frozen file changes (scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api); the 404 must not import the runtime
  - D2 Astro + React + TypeScript strict: React rendered to static HTML, behavior in plain TypeScript outside React
  - D17 build windows with our own neutral chrome (three neutral dots, our type)
  - Presentation-only scope and D1 English only
- Applicable anti-patterns:
  - Layout-shifting changes (the path line and the window open must move no box; animate only transform and opacity)
  - Hiding pending content with `display` or `visibility` (the pre-typing hide uses opacity only)
  - Generic fade-up reveals (the window opens with the window animation, not a fade-up)
  - Many timers instead of one loop (one own requestAnimationFrame loop; the single watchdog timeout mirrors Base.astro)
  - Mixing the two registers (the ENOENT message is page copy; only the typed line is build layer)
  - Raw values instead of tokens (colors, shadows from tokens.css)
  - OS or app branding in the window chrome (three neutral dots)
  - Publishing private data (the path line shows only the visitor's own path)
  - Weakening tests to get a green run (the implementer never edits tests; stale ones go to the test pair)
  - Writing pipeline artifacts under `.claude/`
- Applicable architectural rules:
  - SSG with complete final HTML and progressive enhancement (the 404 message is in the HTML without JavaScript)
  - The build layer is aria-hidden and animates only transform, opacity and clip-path
  - The runtime stays home-only; the 404 reads `sp-speed` and writes no storage
  - Frozen runtime files checked by `pnpm check:frozen`
  - Budgets: critical JS <= 20 KB gzip, runtime + effects <= 18 KB, total JS <= 90 KB, CSS <= 25 KB
  - docs/ is the source of truth; relay artifacts live in PRPs/
- Result: PROCEED
```

## Source PRD

- `PRPs/prds/stage-5-extras.prd.md` — Implementation Phases row 4: "ENOENT 404" — Goal: A wrong path gets a friendly, on-brand answer that still reads well for people who don't code. — Success signal: AC-11 and AC-12 pass, with the 404 parts of AC-15; the subpage axe and navigation specs stay green.

## Summary

Phase 4 replaces the plain 404 with an `error.log` window rendered by a new `ErrorWindow` page component inside `<main>`: the `<h1>` `Page not found.`, the line `Error: ENOENT: no such file or directory` with a reserved one-line slot for the visitor's path, a `Did you mean <suggestion>?` link (default `/#projects`) and `Go home`. It is complete without JavaScript. A new module script fills the path from `location.pathname` (decoded safely, `textContent` only, cut with `…`) and the suggestion from a pure function over the project slugs inlined at build time. With motion allowed and no saved `∞`, an inline head flag (through a new `head` slot in Base.astro) hides the window with opacity until an `aria-hidden` dock-style line types `open("/path");` on the script's own requestAnimationFrame loop; the window then opens with the window animation (opacity and transform), with the home page's watchdog pattern so a script failure shows the window. The 404 imports no runtime file and writes no storage. A final verification step checks the Cloudflare `404-page` path behavior with `wrangler dev` and is allowed to soft-fail, recording the result.

## User Story

As a visitor who landed on a wrong path / I want a clear, friendly answer with a likely destination and a way home / So that I am not stuck, and a developer enjoys the `ENOENT` joke without it costing readability for everyone else.

## Problem Statement

The 404 is a bare `<h1>` and a `Go home` button. The documented `Did you mean /projects?` would itself lead to a 404 because no `/projects` index exists, and the typed `open("/path");` dock line and the `error.log` window do not exist. The page must still read for people who do not code (two registers), work without JavaScript, and keep the final layout from moving.

## Solution Statement

Render the window as static HTML (React with no client directive) so the no-JS page already holds the message, the default suggestion and `Go home`. Enhance it with one small module script (not the runtime): fill the path and the suggestion, and, only when the head flag says motion is allowed and the speed is not `∞`, type the line and open the window on a private requestAnimationFrame loop. Keep the suggestion logic and the timing math in dependency-free pure modules so Vitest can cover them (authored later by the test pair).

## Metadata

| Field | Value |
|-------|-------|
| Type | feature |
| phase_type | feature |
| Complexity | Medium |
| Systems Affected | `src/pages/404.astro`, `src/layouts/Base.astro` (a `head` slot), `src/components/page/` (ErrorWindow), `src/scripts/` (three new modules), `src/strings.ts` |
| Dependencies | Phase 1 (Command Palette on every page, the head script attributes); no new packages |
| Estimated Tasks | 7 |
| Source PRD line ref | `PRPs/prds/stage-5-extras.prd.md` row 4, AC-11, AC-12, AC-15 (404 parts), AC-16 |

## Mandatory Reading

| Priority | Path | Lines | Why |
|----------|------|-------|-----|
| P0 | `PRPs/prds/stage-5-extras.prd.md` | 85-86, 89-90, 171, 216-219 | AC-11, AC-12, AC-15, AC-16, the 404 technical approach and the Phase 4 scope |
| P0 | `src/pages/404.astro` | 1-35 | The page to change: the current `<main>` markup, imports and `Base` usage |
| P0 | `src/layouts/Base.astro` | 19-107 | The head scripts, the watchdog pattern to mirror, and where the `head` slot goes |
| P0 | `src/strings.ts` | 55-58, 106-149 | `strings.notFound` (do not add keys inside it) and `buildStrings.openCall` |
| P0 | `tests/e2e/not-found.spec.ts` | 41-69 | Markup constraints the new HTML must keep satisfying |
| P0 | `tests/e2e/runtime-timeline-contract.spec.ts` | 85-96 | The one assertion this phase makes stale (`sp-speed` in the 404 HTML) |
| P0 | `src/runtime/layer.ts` | 214-250 | The `open("slug");` typing loop pattern (copied in spirit, not imported) |
| P0 | `src/runtime/layer-timing.ts` | 3-8, 69-77 | The dock pace constants and `openCallDuration`/`openCallChars` to mirror without importing |
| P1 | `src/components/build/BuildWindow.ts` | 66-73 | The window animation (scale 0.96 to 1, opacity) the 404 window reuses |
| P1 | `src/styles/build-layer.css` | 151-168, 509-527 | The dock pill look and the reduced-transparency fallback to mirror with tokens |
| P1 | `src/styles/tokens.css` | 1-141 | The only tokens available; no raw values elsewhere |
| P1 | `src/scripts/project-path.ts` | 1-6 | The pure, dependency-free module shape |
| P1 | `src/scripts/build-mode.ts` | 1-22 | `SPEED_STORAGE_KEY`, `WATCHDOG_MS`, `parseSpeed` |
| P1 | `src/components/page/Button.tsx` | 26-71 | `Go home` keeps using the existing Button |
| P1 | `docs/05-content.md` | 108 | The 404 microcopy row |
| P1 | `docs/02-experience.md`, `docs/03-design-system.md`, `docs/04-animations.md` | 404 rows | Window chrome, the typed line pace and the window opening (worktree copies, post-approval amendments) |
| P2 | `tests/e2e/subpages-navigation.spec.ts` | 62-69 | A strict `main a[href="/"]` locator: only one such link inside `<main>` |

## Patterns to Mirror

**HEAD_FLAG_AND_WATCHDOG** — the inline head script that hides, then a watchdog that reveals if the module never starts:

```js
// SOURCE: src/layouts/Base.astro:59-75
        const reduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches;
        const mode = reduced || speed === 'inf' ? 'instant' : 'pending';
        root.setAttribute('data-build-speed', speed);
        root.setAttribute('data-build-mode', mode);
        if (mode === 'pending') {
          setTimeout(function () {
            if (
              !root.hasAttribute('data-build-started') &&
              root.getAttribute('data-build-mode') === 'pending'
            ) {
              root.removeAttribute('data-build-mode');
              root.setAttribute('data-build-status', 'failed');
            }
          }, watchdogMs);
        }
```

Copied by Task 4 (the 404 head flag, with `data-enoent-typing` and `data-enoent-started` instead of the `data-build-*` names, which the 404 must not contain).

**OPEN_CALL_TYPING_LOOP** — type `open(...)` on a frame loop, finish when the duration elapses:

```ts
// SOURCE: src/runtime/layer.ts:236-248
    const text = buildStrings.openCall(slug);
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

Copied by Task 6, with the script's own `requestAnimationFrame` instead of the runtime clock.

**DOCK_PACE_MATH** — the pace to reproduce (not import) in a pure module:

```ts
// SOURCE: src/runtime/layer-timing.ts:69-77
export function openCallDuration(length: number): number {
  return Math.min(length * WINDOW_CHAR_MS, WINDOW_CHAR_CAP_MS);
}

export function openCallChars(elapsed: number, length: number): number {
  return Math.floor(
    length * progressBetween(elapsed, 0, openCallDuration(length)),
  );
}
```

Copied by Task 6 (`not-found-timing.ts`, 12 ms per character, 350 ms cap, no import of `src/runtime/`).

**WINDOW_OPEN_ANIMATION** — scale 0.96 to 1 plus opacity, eased out:

```ts
// SOURCE: src/components/build/BuildWindow.ts:66-73
    setOpen(progress, origin) {
      if (progress === lastOpen) return;
      lastOpen = progress;
      const eased = easeOut(progress);
      frame.style.transformOrigin = `${origin.x}px ${origin.y}px`;
      frame.style.transform = `scale(${0.96 + 0.04 * eased})`;
      frame.style.opacity = String(eased);
    },
```

Copied by Task 6 (the window root gets the same transform and opacity values over 280 ms).

**DOCK_PILL_STYLE** — the pill look for the typed line, tokens only:

```css
/* SOURCE: src/styles/build-layer.css:151-168 */
.sp-dock-pill {
  box-sizing: border-box;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: 0 var(--space-4);
  background: var(--bg-overlay);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-dock);
}

.sp-dock:not([data-state='hidden']) .sp-dock-pill {
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
}
```

Copied by Task 3 for `.sp-enoent-cmd` under new class names (the 404 HTML must not carry `sp-dock` or `sp-window` class names).

**PURE_MODULE_SHAPE** — a dependency-free module with erasable TypeScript only:

```ts
// SOURCE: src/scripts/project-path.ts:1-6
const PROJECT_PATH = /^\/projects\/([a-z0-9-]+)\/?$/;

export function projectSlugFromPath(pathname: string): string | null {
  const match = PROJECT_PATH.exec(pathname);
  return match ? match[1] : null;
}
```

Copied by Tasks 2 and 6.

**NOT_FOUND_MAIN** — the markup being replaced:

```astro
<!-- SOURCE: src/pages/404.astro:26-31 -->
      <main id="main" tabindex="-1" class="sp-subpage sp-notfound">
        <h1 class="text-3xl sp-notfound-title">{strings.notFound.title}</h1>
        <Button variant="primary" href="/">
          {strings.notFound.homeLink}
        </Button>
      </main>
```

Copied by Task 4 (`<main>` keeps `id="main"` and `tabindex="-1"`).

**STRINGS_NOT_FOUND** — the block that stays untouched:

```ts
// SOURCE: src/strings.ts:55-58
  notFound: {
    title: 'Page not found.',
    homeLink: 'Go home',
  },
```

Mirrored by Task 1 (new copy goes in a sibling key, never inside this one).

## Files to Change

| File | Action | Justification |
|------|--------|---------------|
| `src/strings.ts` | UPDATE | New `strings.enoent` copy (window file name, ENOENT line, suggestion text) in its own key |
| `src/scripts/not-found-suggest.ts` | CREATE | Pure, dependency-free: `suggestFor`, `decodePath`, `cutPath` |
| `src/scripts/not-found-timing.ts` | CREATE | Pure: the dock pace, hold and window-open math for the 404's own loop |
| `src/scripts/not-found.ts` | CREATE | The module script: fills path and suggestion, types the line, opens the window |
| `src/components/page/ErrorWindow.tsx` | CREATE | The static window component in the page register |
| `src/components/page/ErrorWindow.css` | CREATE | Window chrome, the reserved lines, the head-flag hide and the typed-line pill, tokens only |
| `src/pages/404.astro` | UPDATE | Use `ErrorWindow`, pass the slugs, add the head flag script and import the module script |
| `src/layouts/Base.astro` | UPDATE | Add `<slot name="head" />` inside `<head>` (renders nothing on other pages) |

## NOT Building (Scope Limits)

- A `/projects` index page or server redirects: the 404 suggests routes that exist.
- Any build on the 404 beyond its typed line and window opening; the 404 imports no file from `src/runtime/` and loads no build runtime.
- Any change to the frozen runtime files (`scheduler`, `clock`, `triggers`, `focus-rule`, `resize`, `keys`, `controls-timing`, `main`, `api`).
- Any storage write on the 404; it only reads `sp-speed`.
- The preview-side Cloudflare check (it stays with the owner); only the local `wrangler dev` step is planned, and it may soft-fail.
- Writing or editing tests: the test pair owns every file under `tests/` (R-X); see Notes.
- Astro's ClientRouter, view transitions on the 404, and any palette or easter egg change (Phase 5).
- Docs amendments (already made in the PRD session); the Cloudflare result goes into the implementation report for the docs updater.

## Step-by-Step Tasks

### Task 1: UPDATE src/strings.ts

**ACTION**: Add a new top-level `enoent` key to `strings` (a sibling of `notFound`, NOT inside it, because a test pins `strings.notFound` with an exact `toEqual`). Keys: `windowFile: 'error.log'`, `errorLine: 'Error: ENOENT: no such file or directory'`, `openSuffix: (path: string) => \`, open '${path}'\``, `didYouMeanPrefix: 'Did you mean '`, `didYouMeanSuffix: '?'`, `defaultSuggestion: '/#projects'`, `windowLabel: 'Error log'` (the window's accessible label if one is needed). No em dashes, no `mailto:` or `tel:` text, no color literals. Reuse `buildStrings.openCall(path)` for the typed line; do not add a second `open(` template. Delivers `AC-A1`.
**MIRROR**: `STRINGS_NOT_FOUND` (src/strings.ts:55-58).
**VALIDATE**: `pnpm check`

### Task 2: CREATE src/scripts/not-found-suggest.ts

**ACTION**: Create a pure module with no imports and only erasable TypeScript (no enums, no parameter properties) so Node can run it directly. Export `PROJECTS_FALLBACK = '/#projects'`; `decodePath(raw: string): string` (returns `decodeURIComponent(raw)` and, on a malformed escape, returns `raw` unchanged without throwing); `cutPath(path: string, max: number): string` (counts code points with `Array.from`; when longer than `max`, returns the first `max - 1` code points plus `…`, else the path); and `suggestFor(pathname: string, slugs: readonly string[]): string`. `suggestFor` lowercases the path, strips one trailing slash, requires the `/projects/` prefix, takes the rest as `typed`, and returns `/projects/<slug>` for the best real slug where either `typed.length >= 3` and the slug starts with `typed` (rank 0), or the Levenshtein distance between `typed` and the slug is <= 2 (rank = the distance); the best rank wins, ties go to the earlier slug in `slugs`; every other case returns `'/#projects'`. Expected: `/projects/rely` gives `/projects/relay`, `/projects/site` gives `/projects/site-pro`, `/nope`, `/projects/zzzzzz` and `/about` give `/#projects`, `/Projects/Rely/` gives `/projects/relay`. Delivers `AC-A5` and the cut and decode parts of `AC-A2`.
**MIRROR**: `PURE_MODULE_SHAPE` (src/scripts/project-path.ts:1-6).
**VALIDATE**:

```
set -euo pipefail
node --experimental-strip-types --input-type=module - <<'EOF'
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
const slugs = readdirSync('src/content/projects')
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.slice(0, -3));
const m = await import('./src/scripts/not-found-suggest.ts');
assert.equal(m.suggestFor('/projects/rely', slugs), '/projects/relay');
assert.equal(m.suggestFor('/projects/site', slugs), '/projects/site-pro');
assert.equal(m.suggestFor('/Projects/Rely/', slugs), '/projects/relay');
assert.equal(m.suggestFor('/nope', slugs), '/#projects');
assert.equal(m.suggestFor('/projects/zzzzzz', slugs), '/#projects');
assert.equal(m.suggestFor('/about', slugs), '/#projects');
assert.equal(m.decodePath('/%3Cb%3E'), '/<b>');
assert.equal(m.decodePath('/%E0%A4%A'), '/%E0%A4%A');
const cut = m.cutPath('/' + 'a'.repeat(120), 80);
assert.equal(Array.from(cut).length, 80);
assert.ok(cut.endsWith('…'));
assert.equal(m.cutPath('/nope', 80), '/nope');
console.log('PASS: suggestion, decode and cut behave');
EOF
```

### Task 3: CREATE src/components/page/ErrorWindow.tsx and ErrorWindow.css

**ACTION**: Create `ErrorWindow` (React, no client directive, rendered to static HTML) taking `slugs: readonly string[]`, `homeHref: string`. Markup, all in the page register with new class names that never contain `sp-window`, `sp-dock`, `sp-boot`, `sp-select`, `sp-skel`, `sp-caret`, `sp-scramble`, `sp-ascii`, `sp-blur-cover` or `sp-build-fx`: a root `<section className="sp-enoent-window" data-enoent-slugs={slugs.join(' ')} aria-labelledby="enoent-title">`; a decorative bar (`aria-hidden="true"`) with three neutral `.sp-enoent-dot` spans and the file name `error.log` from `strings.enoent.windowFile`; the one and only `<h1 id="enoent-title" className="text-3xl sp-notfound-title">` with `strings.notFound.title`; `<p className="sp-enoent-line">` holding `strings.enoent.errorLine` followed by an empty `<span className="sp-enoent-path"></span>` (the no-JS text is exactly `Error: ENOENT: no such file or directory`); `<p className="sp-enoent-suggest-row">` with `Did you mean ` + `<a className="sp-enoent-suggest" href="/#projects">/#projects</a>` + `?`; and `Go home` through the existing `Button variant="primary" href={homeHref}`. Exactly one link to `/` inside the window and no `href="#..."` link, no `<form`. `ErrorWindow.css` styles it with tokens only: fixed box (`width: min(100%, var(--dock-width))`, `box-sizing: border-box`, `background: var(--bg-raised)`, `border: 1px solid var(--border)`, `border-radius: var(--radius-lg)`, `box-shadow: var(--shadow-window)`), a bar of height `var(--window-bar)`, `.sp-enoent-line` and `.sp-enoent-suggest-row` each one line (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, a fixed `min-height`/`height` so the path and suggestion change no box), text in `var(--fg)` on `var(--bg-raised)` for contrast in both themes, the rule `html[data-enoent-typing] .sp-enoent-window { opacity: 0; }` (opacity only, never display or visibility), the typed-line pill `.sp-enoent-cmd` (fixed, bottom center, tokens only, the dock pill look) with a `prefers-reduced-transparency` and `@supports not (backdrop-filter)` fallback to `var(--bg-raised)`, and a trailing `prefers-reduced-motion: reduce` block. Delivers `AC-A1`, and the tokens and layout parts of `AC-A6`.
**MIRROR**: `DOCK_PILL_STYLE` (src/styles/build-layer.css:151-168) and `NOT_FOUND_MAIN` (src/pages/404.astro:26-31).
**VALIDATE**: `pnpm check && pnpm check:tokens`

### Task 4: UPDATE src/layouts/Base.astro and src/pages/404.astro

**ACTION**: In `Base.astro` add `<slot name="head" />` inside `<head>` right after the `{build && ...}` script block (an empty slot renders nothing on every other page). In `404.astro`: `await getCollection('projects')` and pass `slugs` (sorted by `data.order`, mapped to `id`) to `<ErrorWindow>`; replace the `<h1>` and the `Button` inside `<main id="main" tabindex="-1" class="sp-subpage sp-notfound">` with `<ErrorWindow slugs={slugs} homeHref="/" />`; add a head flag `<script slot="head" is:inline define:vars={{ speedKey: SPEED_STORAGE_KEY, watchdogMs: WATCHDOG_MS }}>` (imports from `../scripts/build-mode`) that reads `localStorage` for `speedKey` in a try/catch (read only), checks `prefers-reduced-motion: reduce`, and when motion is allowed and the speed is not `inf` sets `data-enoent-typing` on `<html>` and starts one `setTimeout(..., watchdogMs)` that removes `data-enoent-typing` unless `<html>` has `data-enoent-started`; finally add `<script>import '../scripts/not-found';</script>` before the closing `Base` tag. The inline script text and the HTML must never contain the substring `data-build`, the strings `mailto:` or `tel:`, or `<form`. Delivers `AC-A1`, `AC-A3` (the head flag and watchdog) and `AC-A6`.
**MIRROR**: `HEAD_FLAG_AND_WATCHDOG` (src/layouts/Base.astro:59-75) and `NOT_FOUND_MAIN` (src/pages/404.astro:26-31).
**VALIDATE**:

```
set -euo pipefail
pnpm build
node --input-type=commonjs - <<'EOF'
const fs = require('node:fs');
const h = fs.readFileSync('dist/404.html', 'utf8');
const fail = (m) => { console.error('FAIL: ' + m); process.exit(1); };
if ((h.match(/<h1\b/g) || []).length !== 1) fail('expected exactly one h1');
for (const s of ['error.log', 'Error: ENOENT: no such file or directory', 'Did you mean', 'Go home', 'data-enoent-slugs=', 'data-enoent-typing', 'Page not found.']) {
  if (!h.includes(s)) fail('missing ' + s);
}
const slugs = fs.readdirSync('src/content/projects').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
const attr = (h.match(/data-enoent-slugs="([^"]*)"/) || [])[1] || '';
for (const slug of slugs) if (!attr.split(' ').includes(slug)) fail('slug missing from the attribute: ' + slug);
if (/\bsp-(boot|dock|dock-fab|window|select|skel)\b/.test(h)) fail('a banned build-layer class name is in the 404 HTML');
if (h.includes('data-build')) fail('data-build appears in the 404 HTML');
if (/<form\b|mailto:|tel:/i.test(h)) fail('form, mailto or tel in the 404 HTML');
const hashes = [...h.matchAll(/href="(#[^"]*)"/g)].map((m) => m[1]);
if (hashes.length !== 1 || hashes[0] !== '#main') fail('only the skip link may be a hash link: ' + hashes);
console.log('PASS: the 404 window is in the static HTML');
EOF
```

### Task 5: CREATE src/scripts/not-found.ts (path and suggestion)

**ACTION**: Create the module script. It imports only `./not-found-suggest`, `./not-found-timing` (Task 6) and `../strings`; it imports nothing from `src/runtime/` and the words `runtime/` appear nowhere in the file. On load: set `data-enoent-started` on `<html>`; find `.sp-enoent-window`; read its slugs from `data-enoent-slugs` (split on spaces); compute `const path = decodePath(location.pathname)`; set `.sp-enoent-path` `textContent` to `strings.enoent.openSuffix(cutPath(path, 80))` (so the full line reads `Error: ENOENT: no such file or directory, open '/nope'`; `textContent` only, never `innerHTML`); compute `suggestFor(path, slugs)` and set the `.sp-enoent-suggest` element's `href` and `textContent` to it; if there is no window, return. No `setItem`, `removeItem` or `sessionStorage` anywhere in the file. Delivers `AC-A2` and `AC-A5`.
**MIRROR**: `PURE_MODULE_SHAPE` (src/scripts/project-path.ts:1-6) for the helper imports, and the guard shape of `src/scripts/nav.ts:1-9` (do nothing when the element is absent).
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
const ctx = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:4399/%3Cb%3Ex%3C%2Fb%3E');
const line = await p.locator('.sp-enoent-line').innerText();
if (!line.includes("open '/<b>x</b>'")) fail('path not shown as text: ' + line);
if ((await p.locator('main b').count()) !== 0) fail('path was parsed as HTML');
await p.goto('http://127.0.0.1:4399/projects/rely');
const a = p.locator('.sp-enoent-suggest');
if ((await a.textContent()) !== '/projects/relay') fail('suggestion text');
if ((await a.getAttribute('href')) !== '/projects/relay') fail('suggestion href');
await p.goto('http://127.0.0.1:4399/nope');
if ((await p.locator('.sp-enoent-suggest').getAttribute('href')) !== '/#projects') fail('default suggestion');
if ((await p.evaluate(() => localStorage.length)) !== 0) fail('the 404 wrote storage');
await b.close();
console.log('PASS: path as text, suggestion and no storage writes');
EOF
```

### Task 6: CREATE src/scripts/not-found-timing.ts and extend src/scripts/not-found.ts (typed line, window opening)

**ACTION**: Create `not-found-timing.ts`, a pure module with no imports and no mention of `runtime/`: `CHAR_MS = 12`, `CHAR_CAP_MS = 350`, `HOLD_MS = 100`, `OPEN_MS = 280`, `TYPED_PATH_MAX = 32`, `typeDuration(length)`, `typedChars(elapsed, length)` (the same math as the dock's open call), `openProgress(elapsed, length)` (0 until typing plus hold ends, then 0 to 1 over `OPEN_MS`), `easeOut(p)` (`1 - (1 - p) ** 3`) and `totalDuration(length)`. In `not-found.ts`, after Task 5's work: when `<html>` has `data-enoent-typing`, create an `aria-hidden="true"` element with class `sp-enoent-cmd` appended to `<body>`, build the text with `buildStrings.openCall(cutPath(path, TYPED_PATH_MAX))` (for `/nope` this is `open("/nope");`; a longer path is cut with `…` in the typed line only), and run ONE `requestAnimationFrame` loop of its own (not the runtime clock): start from the first frame's timestamp, write the typed characters (as `textContent`) each frame, then after the hold apply to `.sp-enoent-window` the inline `opacity` and `transform: scale(0.96 + 0.04 * eased)` with `eased = easeOut(progress)`; at the first open frame remove `data-enoent-typing` from `<html>` (the inline style now holds the window at its starting opacity, so there is no flash); when progress reaches 1 remove the `sp-enoent-cmd` element and clear the inline `opacity` and `transform`, ending the loop. Only `transform` and `opacity` are animated; no layout property, no `display` or `visibility`. When `data-enoent-typing` is absent (reduced motion, saved `∞`, no head flag) nothing more happens and the window is already visible. Total typed-plus-open time stays under 1.2 s. Delivers `AC-A3`, `AC-A4` and `AC-A7` (no runtime import, no storage write, budgets).
**MIRROR**: `OPEN_CALL_TYPING_LOOP` (src/runtime/layer.ts:236-248), `DOCK_PACE_MATH` (src/runtime/layer-timing.ts:69-77) and `WINDOW_OPEN_ANIMATION` (src/components/build/BuildWindow.ts:66-73).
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
const ctx = await b.newContext({ viewport: view });
const p = await ctx.newPage();
await p.clock.install();
await p.goto('http://127.0.0.1:4399/nope');
const opacity = () => p.locator('.sp-enoent-window').evaluate((el) => getComputedStyle(el).opacity);
if ((await opacity()) !== '0') fail('the window should be hidden before the line is typed');
await p.clock.runFor(250);
const typed = await p.locator('.sp-enoent-cmd').textContent();
if (!typed || !typed.includes('open("/nope");')) fail('typed line: ' + typed);
if ((await p.locator('.sp-enoent-cmd').getAttribute('aria-hidden')) !== 'true') fail('typed line must be aria-hidden');
await p.clock.runFor(1000);
if ((await opacity()) !== '1') fail('the window should be open after 1.2 s');
if ((await p.locator('.sp-enoent-cmd').count()) !== 0) fail('the typed line should be gone');
const typedBox = await p.locator('.sp-enoent-window').boundingBox();
const bare = await b.newContext({ viewport: view, javaScriptEnabled: false });
const q = await bare.newPage();
await q.goto('http://127.0.0.1:4399/nope');
const bareBox = await q.locator('.sp-enoent-window').boundingBox();
for (const k of ['x', 'y', 'width', 'height']) {
  if (Math.abs(typedBox[k] - bareBox[k]) > 0.5) fail('box differs from the no-JS box on ' + k);
}
const reduced = await b.newContext({ viewport: view, reducedMotion: 'reduce' });
const r = await reduced.newPage();
await r.goto('http://127.0.0.1:4399/nope');
if ((await r.locator('.sp-enoent-cmd').count()) !== 0) fail('no typed line under reduced motion');
if ((await r.locator('.sp-enoent-window').evaluate((el) => getComputedStyle(el).opacity)) !== '1') fail('window shown at once under reduced motion');
const saved = await b.newContext({ viewport: view });
await saved.addInitScript(() => localStorage.setItem('sp-speed', 'inf'));
const s = await saved.newPage();
await s.goto('http://127.0.0.1:4399/nope');
if ((await s.locator('.sp-enoent-cmd').count()) !== 0) fail('no typed line with a saved infinity');
await b.close();
console.log('PASS: typed line, window opening, no-JS box and the instant paths');
EOF
```

### Task 7: VERIFY the Cloudflare 404-page path with wrangler dev (soft-fail allowed)

**ACTION**: No file is changed. Run `wrangler dev` against the built `dist/` (wrangler.jsonc serves the 404 with `not_found_handling: "404-page"`) on port 8799 and check that an unknown path answers status 404 and that `location.pathname` keeps the requested path, so the window shows `open '/nope'`. If `wrangler` is not available locally or does not start, do NOT fail: print a `SOFT-FAIL` line and report the reason. In both cases the implementation report records the result in one line (`PASS`, or `SOFT-FAIL: <reason>`); the preview check stays with the owner. Delivers `AC-A8` and answers the PRD's Open Question on `location.pathname` under Cloudflare's handling.
**MIRROR**: `NOT_FOUND_MAIN` (src/pages/404.astro:26-31) is the page under test; no code is copied.
**VALIDATE**:

```
set -uo pipefail
LOG="${TMPDIR:-/tmp}/wrangler-404.log"
if ! pnpm exec wrangler --version >/dev/null 2>&1; then
  echo "SOFT-FAIL: wrangler is not available locally; record it, the owner checks the preview"; exit 0
fi
pnpm exec wrangler dev --port 8799 >"$LOG" 2>&1 &
WPID=$!
trap 'kill $WPID 2>/dev/null || true' EXIT
UP=0
for i in $(seq 1 40); do
  if curl -s -o /dev/null http://127.0.0.1:8799/; then UP=1; break; fi
  sleep 1
done
if [ "$UP" -eq 0 ]; then echo "SOFT-FAIL: wrangler dev did not start (see $LOG); record it"; exit 0; fi
STATUS=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8799/nope)
if [ "$STATUS" != "404" ]; then echo "FAIL: /nope answered $STATUS under the 404-page handling"; exit 1; fi
node --input-type=module - <<'EOF'
import { chromium } from '@playwright/test';
const b = await chromium.launch();
const ctx = await b.newContext({ reducedMotion: 'reduce' });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8799/nope');
const line = await p.locator('.sp-enoent-line').innerText();
await b.close();
if (!line.includes("open '/nope'")) { console.error('FAIL: the path was not kept under wrangler dev: ' + line); process.exit(1); }
console.log('PASS: wrangler dev keeps the requested path');
EOF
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
if grep -nE "runtime/" src/scripts/not-found.ts src/scripts/not-found-suggest.ts src/scripts/not-found-timing.ts src/components/page/ErrorWindow.tsx; then
  echo "FAIL: the 404 files must not reference src/runtime"; exit 1
else
  echo "PASS: the 404 imports no runtime file"
fi
if grep -nE "setItem|removeItem|sessionStorage|localStorage\.clear" src/scripts/not-found.ts src/scripts/not-found-suggest.ts src/scripts/not-found-timing.ts src/components/page/ErrorWindow.tsx src/pages/404.astro; then
  echo "FAIL: the 404 must write no storage"; exit 1
else
  echo "PASS: the 404 writes no storage"
fi
```

`pnpm test` is the Vitest suite. No existing unit test is made false by this phase (`tests/unit/content-copy.test.ts` pins `strings.notFound` exactly, which Task 1 leaves untouched by using the `strings.enoent` key).

### Level 3: INTEGRATION

```
set -euo pipefail
pnpm build
pnpm test:e2e --grep-invert "/no-such-page carries no build script and no runtime hook"
```

The only named exclusion is the stale assertion in `tests/e2e/runtime-timeline-contract.spec.ts:85-96` for `/no-such-page`: it asserts the 404 HTML does not contain `sp-speed`, but the new head flag must read `sp-speed` (PRD: the 404 "reads `sp-speed` only"). The `/projects/relay/` case of the same describe block still runs. The test pair updates it (see Notes). Task 7's `wrangler dev` block is the soft-fail verification; it is not part of the pass/fail gate above.

## Acceptance Criteria

- **AC-A1 (PRD AC-11):** Given an unknown path such as `/nope`, the response is 404 and `<main>` holds a page-register window titled `error.log` with the single `<h1>` `Page not found.`, the line `Error: ENOENT: no such file or directory, open '/nope'`, a `Did you mean <suggestion>?` link and the `Go home` link to `/`; with JavaScript disabled the same window shows `Error: ENOENT: no such file or directory` without the path, the default suggestion `/#projects` and `Go home`.
- **AC-A2 (PRD AC-11):** A path with markup (`/<b>x</b>`) or longer than the line (120 characters) is shown as text, never parsed as HTML, cut with `…` on one line whose height is reserved.
- **AC-A3 (PRD AC-11):** With motion allowed and no saved `∞`, an `aria-hidden` line types `open("/nope");` at the dock pace (12 ms per character) finishing within 1.2 s of clock time (a longer path is cut with `…` in the typed line only), and the window then opens with the window animation (opacity and transform only); a script failure shows the window through the watchdog; with reduced motion or a saved `∞` the window is shown at once with no typed line.
- **AC-A4 (PRD AC-11):** The window's box equals its no-JavaScript box (+/-0.5 px), the summed layout-shift entries are <= 0.01, the 404 loads no build runtime and stores nothing (it reads `sp-speed` only).
- **AC-A5 (PRD AC-12):** For `/projects/` paths whose slug is within an edit distance of 2 of a real slug, or is a prefix of a real slug (at least 3 characters), the suggestion is that `/projects/<slug>` (`/projects/rely` gives `/projects/relay`, `/projects/site` gives `/projects/site-pro`); `/nope`, `/projects/zzzzzz` and `/about` give `/#projects`; matching ignores case and a trailing slash and the link text is the destination itself.
- **AC-A6 (PRD AC-15, 404 part):** The 404 reports 0 axe violations (WCAG 2.0, 2.1 and 2.2 A/AA) in Midnight and Daylight at 1280x800 and 375x812, uses only documented tokens (`--bg-raised`, `--bg-overlay`, `--radius-lg`, `--shadow-window`, no raw values) and `document.documentElement.scrollWidth` equals `clientWidth`.
- **AC-A7 (PRD AC-16):** `pnpm check:budgets` passes (critical JS <= 20 KB gzip, runtime + effects <= 18 KB, total JS <= 90 KB, CSS <= 25 KB), `pnpm check:frozen` passes with no new exception, and every existing spec passes except the one stale assertion named in Notes, which the test pair updates.
- **AC-A8 (PRD AC-11):** The unknown path answers status 404 and keeps the requested path in `location.pathname` under Cloudflare's `404-page` handling (the PRD Open Question, Phase 4 scope): the check runs with `wrangler dev` and its result (`PASS` or `SOFT-FAIL: <reason>`) is recorded; a soft-fail is allowed.

R8b (PRD AC-N token check) is satisfied: every item above carries its `(PRD AC-N)` token.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| `location.pathname` is not the requested path under Cloudflare's `404-page` handling | L | M | Task 7 checks it with `wrangler dev`; the no-JS text (without the path) is the fallback and is already complete |
| `wrangler` cannot run locally | M | L | Task 7 is allowed to soft-fail and records the reason; the owner checks the preview |
| A class or attribute name trips an existing assertion (`sp-window`, `sp-dock`, `data-build`, `mailto:`, `tel:`, a second `a[href="/"]` in `<main>`) | M | M | New names use `sp-enoent-*` and `data-enoent-*`; Task 4's VALIDATE greps the built HTML for each banned pattern |
| The head flag hides the window and the module never runs (blocked script, thrown error) | L | H | The watchdog `setTimeout` mirrors Base.astro and removes `data-enoent-typing` after `WATCHDOG_MS` unless `data-enoent-started` is set |
| The window or the path line shifts layout | L | H | Fixed width, one-line slots with reserved height, opacity and transform only; Task 6 compares the window box to the no-JS box |
| The new inline head script grows the critical JavaScript | L | L | A few hundred bytes against the 20 KB budget; `pnpm check:budgets` in Level 2 |
| `not-found-suggest.ts` fails under Node's type stripping (non-erasable syntax) | L | L | The module is specified as erasable TypeScript with no imports; Task 2's VALIDATE runs it directly |

## Notes

- **TDD routing (this plan, against the relay repo):** Current value of `tdd` in `docs/context/methodology.md`: **false**. Test-after ordering — when a test framework is declared, the test pair (test-writer/test-reviewer) authors and maintains the suite from the Acceptance Criteria above, after the Implementer + Code Review; with no framework declared, no tests are authored.
- **Test-file routing:** this phase's test-file creation and updates are routed through the `test-writer`/`test-reviewer` pair's lifecycle ledger (`/relay-write-test` → `/relay-test-write-review`), not authored by the Implementer — R-X is a blanket straight-fail on any test glob in the Implementer's diff. No task below and no `## Files to Change` row targets a test file, so this plan's `**VALIDATE**` commands exercise the change directly rather than invoking the test framework.
- **Existing assertions searched (worktree `tests/`), routed to the test pair:**
  - STALE, excluded by name in Level 3: `tests/e2e/runtime-timeline-contract.spec.ts:85-96`, the `/no-such-page` case ("carries no build script and no runtime hook") asserts `not.toContain('sp-speed')`; the 404 now reads `sp-speed` in its head flag. The test pair should keep the `data-build=` assertion and the no-runtime intent, and drop or replace the `sp-speed` assertion for the 404 only.
  - NOT stale if the constraints in this plan are respected (they run unexcluded, in Level 3 and Level 2): `tests/e2e/not-found.spec.ts` (the plain-404 spec: one `<h1>`, `Go home` in `<main>`, the title and description, no `sp-(boot|dock|dock-fab|window|select|skel)`, no `data-build`, no form/mailto/tel, hash links equal to `['#main']`; its descriptions say "plain page" and the test pair should update the wording and add the AC-11 and AC-12 scenarios); `tests/e2e/effects-absent.spec.ts:84-89` and `:198-212` (no effect artifact or effect class on the 404); `tests/e2e/subpages-axe.spec.ts` and `tests/e2e/subpages-navigation.spec.ts:62-69` (axe on `/nope`; the strict `main a[href="/"]` locator); `tests/e2e/palette.spec.ts` and `tests/e2e/shortcuts-nav-button.spec.ts` (the palette opens on `/nope` with no layout shift); `tests/unit/content-copy.test.ts:268-274` (exact `strings.notFound`, the reason new copy lives in `strings.enoent`); `tests/unit/design-tokens.test.ts` and `pnpm check:tokens` (no raw color or shadow values in `src/`); `tests/e2e/quality-gates.spec.ts` (the real budget, privacy and token scripts on `dist/`).
  - New coverage for the test pair: Vitest for `suggestFor`, `decodePath`, `cutPath` and the timing helpers with the real slugs (AC-A5); Playwright for AC-11 (markup, no-JS, path as text, typed line with `page.clock`, reduced motion, saved `∞`, window box and CLS) and the 404 axe matrix; the AC to spec mapping row for the 404 in `docs/context/testing.md` (the Stage 5 table, which says the 404 part of AC-15 belongs to Phase 4).
- The head flag reads `sp-speed` through `define:vars` constants imported from `src/scripts/build-mode.ts`; the module script does not re-read storage, it trusts the `data-enoent-typing` attribute as the single source of the mode.
- The Cloudflare check result from Task 7 goes into the implementation report so the docs updater can answer the PRD's Open Question and `docs/domain/areas/navigation.md`.
- No `Grep`-style research subagents were dispatched: grounding was read directly from the worktree `.worktrees/stage-5-extras` (phases 1 to 3 present but uncommitted), and a read-only audit of `tests/` for 404 assertions produced the list above.

---

*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Implemented: 2026-11-28*
*Status: IMPLEMENTED*

# Feature: Scroll-spy (Phase 2 of stage-5-extras)

```
**Decision Gate**
- Active context: none
- Activated criteria: cross-cutting patterns (the page register only, no build-layer piece; progressive enhancement; the frozen-runtime check); creation or change of components (a new home-only nav script, the nav link active style); impact on shared UI (the nav on `/`, desktop links and the mobile menu links); business rules for navigation (N2)
- Decisions found:
  - Stage 5 PRD approved (2026-11-26): scroll-spy is an IntersectionObserver with a middle-line root margin that marks the visible section's nav link with `aria-current="true"`, on `/` only; only color and a transformed underline change
  - D2: Astro SSG + React rendered to static HTML, small plain TypeScript scripts for enhancements, no React hydration; the runtime stays outside React
  - Stage 5 PRD: no frozen runtime file changes; new code goes in new scripts under `src/scripts/`; the scroll-spy is independent of the runtime and runs in every build mode (`∞` and reduced motion included)
  - Stage 4 Phase 5: `pnpm check:frozen` compares scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main and api against `b4271cb`; a change needs a recorded bug fix
  - Stage 2 PRD: every page works without JavaScript; the nav is a working static nav
- Applicable anti-patterns:
  - Layout-shifting changes: the active highlight must not change any box or the document height (only color and a transformed underline)
  - Scroll hijacking: the spy only reads; it never scrolls, focuses or rewrites the hash
  - Many timers instead of one loop: an IntersectionObserver, no scroll listener, no timer
  - Raw values instead of tokens: only existing tokens and the literals the file already uses
  - Weakening tests to get a green run: no test is edited by the Implementer (R-X); the test pair owns the suite
  - Scope creep into v1: no new nav items, no palette change, no hash sync
- Applicable architectural rules:
  - SSG with complete final HTML and progressive enhancement: without JavaScript no link is active on `/`
  - The runtime stays home-only and frozen; scroll-spy lives in `src/scripts/` and does not import the runtime
  - Two registers never mix: the nav is page register; nothing is added to the build layer
  - Budgets: critical JS ≤ 20 KB gzip, runtime + effects ≤ 18 KB, total JS ≤ 90 KB, CSS ≤ 25 KB; WCAG 2.2 AA in both themes
  - relay artifacts live in `PRPs/`, never under `.claude/`
- Result: PROCEED
```

## Source

- `PRPs/prds/stage-5-extras.prd.md` — Implementation Phases row 2: "Scroll-spy" — Goal: The nav shows where the visitor is. — Success signal: AC-8 passes; the layout-invariance and axe specs stay green.

## Summary

Adds the nav scroll-spy on `/`. A new module script, `src/scripts/scroll-spy.ts`, loaded only by `src/pages/index.astro`, observes the hero and the four nav sections with one IntersectionObserver whose root margin leaves a zero-height line at the middle of the viewport. The section crossing that line gets `is-active` and `aria-current="true"` on its desktop link and its mobile menu link; with the hero (or nothing) at the line, no link is active. The active style stays within color and a transformed underline: `NavBar.css` is reworked so the underline `::after` always exists at `transform: scaleX(0)` and the active state only sets `scaleX(1)`, so no box, font weight or font size ever changes. The script is independent of the runtime, runs in every build mode, never scrolls, focuses or touches the hash, and is absent from project pages and the 404. No frozen runtime file, markup or test is changed.

## User Story

As a visitor reading the home page
I want the nav to show which section I am in
So that I always know where I am without anything on the page moving

## Problem Statement

The nav never shows where the visitor is on `/`: its `active` prop sets `is-active` and `aria-current="true"` only statically, from the page, and `src/scripts/nav.ts` only toggles `.is-scrolled` and closes the mobile menu, so no scroll-spy exists (Stage 5 PRD, Evidence).

## Solution Statement

A small IntersectionObserver script on `/` toggles `is-active` and `aria-current="true"` on the desktop and `☰` menu links of the section at the middle line of the viewport. The active style changes only color and a transformed underline, never font weight, size, padding or any box. It does not depend on the runtime, so it works at `∞`, under reduced motion and during every build state; without JavaScript no link is active. Project pages are untouched.

## Metadata

| Key | Value |
|-----|-------|
| Type | Enhancement (progressive-enhancement script + nav style) |
| Complexity | Low |
| Systems Affected | `src/scripts/` (new module), `src/pages/index.astro` (script import), `src/components/page/NavBar.css` (active underline) |
| Dependencies | Phase 1 is complete (the nav now carries the `.sp-cmdk` button; nothing here depends on it). No new package |
| Estimated Tasks | 3 |
| Source PRD line ref | `PRPs/prds/stage-5-extras.prd.md` AC-8 (line 82), Technical Approach "Scroll-spy" (line 169), Phase 2 details (lines 206-209) |
| phase_type | feature |

## Mandatory Reading

| Priority | Path | Lines | Why |
|----------|------|-------|-----|
| P0 | `PRPs/prds/stage-5-extras.prd.md` | 82, 169, 206-209 | AC-8 and the scroll-spy approach: middle-line root margin, `aria-current="true"`, color and transformed underline only, `/` only |
| P0 | `.worktrees/stage-5-extras/src/scripts/nav.ts` | 1-19 | The sibling nav script (query, guard, listeners); the new script must not collide with it and follows its style |
| P0 | `.worktrees/stage-5-extras/src/components/page/NavBar.css` | 42-65, 110-112, 124-141 | The link and active styles to rework; the media blocks that existing unit tests regex-match and that must stay byte-identical |
| P0 | `.worktrees/stage-5-extras/src/components/page/NavBar.tsx` | 33-47 | Desktop link markup and selectors (`.sp-nav-links a`, `href="#<id>"` on `/`) |
| P0 | `.worktrees/stage-5-extras/src/components/page/MobileMenu.tsx` | 29-47 | Menu link markup and selectors (`#mobile-menu a.sp-menu-link`); both link sets must be kept in sync |
| P0 | `.worktrees/stage-5-extras/src/pages/index.astro` | 48-50 | The existing `/`-only module script block where the new import goes |
| P1 | `.worktrees/stage-5-extras/src/layouts/Base.astro` | 101-106 | The site-wide script block: shows what is already loaded on every page (and so what must not be duplicated there) |
| P1 | `.worktrees/stage-5-extras/src/styles/base.css` | 187-194 | The reduced-motion rule that already disables transitions, so the underline transition needs no extra media query |
| P1 | `.worktrees/stage-5-extras/tests/unit/page-navigation.test.ts` | 37-40, 60-67, 89-100 | Exact-string markup assertions on the nav and menu links; markup must not gain attributes or classes |
| P1 | `.worktrees/stage-5-extras/tests/unit/page-styles.test.ts` | 136-162 | Regexes over NavBar.css media blocks and the reduced-motion rule; new rules go outside those blocks |
| P1 | `docs/domain/areas/navigation.md` | N2 | The business rule: the nav shows the current section |

## Patterns to Mirror

```
# SOURCE: .worktrees/stage-5-extras/src/scripts/nav.ts:1-19
const nav = document.querySelector<HTMLElement>('.sp-nav');

if (nav) {
  const sync = (): void => {
    nav.classList.toggle('is-scrolled', window.scrollY > 0);
  };
  sync();
  window.addEventListener('scroll', sync, { passive: true });
}

const menu = document.getElementById('mobile-menu');

if (menu) {
  menu.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (link && menu.contains(link)) menu.hidePopover();
  });
}
```
Task 1 copies this shape: a plain module script that queries the DOM, guards on what it needs and exits quietly, with no exports and no framework.

```
# SOURCE: .worktrees/stage-5-extras/src/components/page/NavBar.tsx:33-47
        <nav
          className="sp-nav-links text-sm"
          aria-label={strings.nav.ariaLabel}
        >
          {strings.nav.links.map((link) => (
            <a
              key={link.id}
              className={cx('sp-nav-link', active === link.id && 'is-active')}
              href={`${homeHref}#${link.id}`}
              aria-current={active === link.id ? 'true' : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
```
Task 1 copies the `is-active` plus `aria-current="true"` pair (the same two signals the static `active` prop writes) and reads the section ids from these `href="#<id>"` links.

```
# SOURCE: .worktrees/stage-5-extras/src/components/page/MobileMenu.tsx:29-47
      <nav aria-label={strings.nav.menuAriaLabel}>
        <ul>
          {strings.nav.links.map((link) => (
            <li key={link.id}>
              <a
                className={cx(
                  'sp-menu-link',
                  active === link.id && 'is-active',
                )}
                href={`${homeHref}#${link.id}`}
                aria-current={active === link.id ? 'true' : undefined}
              >
                <span className="sp-menu-num mono-xs">{link.index}</span>
                <span className="text-xl">{link.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
```
Task 1 copies this: the menu links carry the same two signals and the same `href="#<id>"`, so both link sets are toggled together.
```
# SOURCE: .worktrees/stage-5-extras/src/components/page/NavBar.css:42-65
.sp-nav-link {
  position: relative;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--fg-muted);
  text-decoration: none;
  transition: color 150ms;
}

.sp-nav-link:hover,
.sp-nav-link.is-active {
  color: var(--fg);
}

.sp-nav-link.is-active::after {
  content: '';
  position: absolute;
  left: var(--space-3);
  right: var(--space-3);
  bottom: 2px;
  height: 2px;
  border-radius: 2px;
  background: var(--accent);
}
```
Task 3 copies this: the same underline geometry moves to an always-present `::after` at `transform: scaleX(0)` and the `is-active` rule keeps only `transform: scaleX(1)`; the color rule and the `150ms` literal already used here are kept (no new raw value).

```
# SOURCE: .worktrees/stage-5-extras/src/pages/index.astro:48-50
  <script>
    import '../runtime/main';
  </script>
```
Task 2 copies this: the `/`-only bundled module script block; the new import goes inside it, next to the runtime import.

## Files to Change

| File | Action | Justification |
|------|--------|---------------|
| `src/scripts/scroll-spy.ts` | CREATE | The IntersectionObserver that toggles `is-active` and `aria-current="true"` on the desktop and menu links |
| `src/pages/index.astro` | UPDATE | Loads the new script on `/` only (inside the existing script block) |
| `src/components/page/NavBar.css` | UPDATE | The active underline becomes a transformed `::after` (always present at `scaleX(0)`), so only color and transform change |

All paths are relative to the feature worktree root (`.worktrees/stage-5-extras`, branch `feature/stage-5-extras`).

## NOT Building (Scope Limits)

- Scroll-spy on project pages or the 404: the script is imported by `index.astro` only; project pages keep whatever static `active` state they have (none is passed today, see Notes).
- Any change to the runtime (`src/runtime/*`), the frozen files, `layer.ts` or the build layer; the spy never reads the runtime's state or stores.
- Any change to the nav or menu markup, link text, classes, order or ids, to `NavBar.tsx`/`MobileMenu.tsx`, or to `src/scripts/nav.ts`.
- Hash syncing (`history.replaceState`, `location.hash`), scrolling, focusing or announcing anything from the spy.
- A bold or resized active link, a new nav item, or a change to the palette's `Go to` commands.
- Test files (the Implementer never edits tests; the test pair authors the AC-8 specs after code review) and docs (the PRD session already amended them; the AC-to-spec mapping is the test pair's).
- Card → page transition, the 404 window and the easter eggs (Phases 3-5).

## Step-by-Step Tasks

### Task 1: CREATE src/scripts/scroll-spy.ts

- **ACTION**: Delivers AC-A1 and AC-A3. Create a plain module script with no exports and no import of the runtime or the stores. It selects the nav's section links with `.sp-nav-links a[href^="#"]` and the menu's with `#mobile-menu a[href^="#"]`, derives each section id from the link's `href` (the text after `#`), and exits quietly if there are no links or no matching section element. It builds one `IntersectionObserver` with `rootMargin: '-50% 0px -50% 0px'` and `threshold: 0`, so the root is a zero-height line at the middle of the viewport, and observes the hero (`#top`) plus every linked section element. It keeps a `Set` of the ids currently crossing the line; on every callback it updates the set from `isIntersecting` and computes the active id as the last crossing id in nav order that is a linked section (the hero, or nothing crossing, yields no active id). It then applies the result to both link sets together: for each link, `classList.toggle('is-active', isActive)` and `setAttribute('aria-current', 'true')` when active or `removeAttribute('aria-current')` otherwise, writing only when the state differs from the current one so an unchanged state causes no DOM write. It never calls `scrollTo`, `scrollIntoView`, `focus`, `history.replaceState` or touches `location.hash`, adds no scroll listener and no timer, and reads no `data-build-*` attribute, so it behaves the same at `∞`, under reduced motion and in every build state. Add no new copy.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/scripts/nav.ts:1-19` (module shape and guard style) and the NavBar.tsx / MobileMenu.tsx link snippets (selectors and the `is-active` + `aria-current="true"` pair).
- **VALIDATE**: `set -euo pipefail; pnpm exec eslint src/scripts/scroll-spy.ts; pnpm exec prettier --check src/scripts/scroll-spy.ts; pnpm check; if grep -nE "scrollTo|scrollIntoView|\.focus\(|replaceState|location\.hash|addEventListener\('scroll'|setTimeout|setInterval|runtime/|getControls" src/scripts/scroll-spy.ts; then echo "FAIL: the spy must only observe and toggle link state"; exit 1; else echo "PASS: observe-only script"; fi` (run from the feature worktree root; `pnpm check` is `astro check`, the type-check of the new module).

### Task 2: UPDATE src/pages/index.astro

- **ACTION**: Delivers AC-A3 and AC-A4. Inside the existing `<script>` block at the bottom of the page (the one that imports `../runtime/main`), add `import '../scripts/scroll-spy';` on its own line after the runtime import. Do not add the import to `src/layouts/Base.astro`, `src/scripts/nav.ts` or any other page, so the spy ships only on `/` and project pages and the 404 never load it. Change nothing else in the file.
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/pages/index.astro:48-50`.
- **VALIDATE**: `set -euo pipefail; pnpm build; node -e "const fs=require('fs'),path=require('path');const dir='dist/_astro';const js=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(dir,f),'utf8')):[];const home=fs.readFileSync('dist/index.html','utf8');if(![home,...js].some(s=>s.includes('-50% 0px -50% 0px'))){console.error('FAIL: no bundled script carries the scroll-spy root margin');process.exit(1)}const sub=fs.readFileSync('dist/projects/relay/index.html','utf8');if(sub.includes('-50% 0px -50% 0px')){console.error('FAIL: a project page carries the scroll-spy');process.exit(1)}console.log('PASS: scroll-spy bundled, not inlined on project pages')"` (run from the feature worktree root; the literal `-50% 0px -50% 0px` is copied from Task 1's ACTION).

### Task 3: UPDATE src/components/page/NavBar.css

- **ACTION**: Delivers AC-A2. Move the underline geometry from `.sp-nav-link.is-active::after` to a base `.sp-nav-link::after` rule that is always present: `content: ''`, `position: absolute`, `left: var(--space-3)`, `right: var(--space-3)`, `bottom: 2px`, `height: 2px`, `border-radius: 2px`, `background: var(--accent)`, `transform: scaleX(0)`, `transform-origin: left`, `transition: transform 150ms`. Reduce `.sp-nav-link.is-active::after` to the single declaration `transform: scaleX(1)`. Keep `.sp-nav-link:hover, .sp-nav-link.is-active { color: var(--fg) }`, the `.sp-menu-link.is-active .sp-menu-num { color: var(--accent-fg) }` rule, `.sp-nav-link`'s padding, border, `position: relative` and `transition: color 150ms` unchanged, so the only things an active link changes are color and a transform (no font weight, size, padding, border or box). The `::after` is absolutely positioned and is not in flow, so no box moves. Do not add rules inside or reorder the declarations of the `@media (max-width: 767px)` and `@media (min-width: 768px)` blocks, `.sp-menu`, or the reduced-motion rule in `base.css` (existing unit tests regex-match them); `base.css`'s reduced-motion rule already sets `transition: none !important`, so the underline appears without animation there. Use only existing tokens and the literals this file already uses (no new raw color, spacing or radius).
- **MIRROR**: `# SOURCE: .worktrees/stage-5-extras/src/components/page/NavBar.css:42-65`.
- **VALIDATE**: `set -euo pipefail; pnpm exec prettier --check src/components/page/NavBar.css; pnpm check:tokens; node -e "const css=require('fs').readFileSync('src/components/page/NavBar.css','utf8').replace(/\/\*[\s\S]*?\*\//g,'');let bad=0;for(const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)){const sel=m[1].trim();if(!/is-active/.test(sel))continue;const allowed=sel.includes('::after')?['transform']:['color'];const props=m[2].split(';').map(s=>s.split(':')[0].trim()).filter(Boolean);for(const p of props)if(!allowed.includes(p)){console.error('FAIL: '+sel+' sets '+p);bad=1}}if(bad)process.exit(1);console.log('PASS: every is-active rule changes only color or transform')"` (run from the feature worktree root).

## Validation Commands

Run from the feature worktree root (`.worktrees/stage-5-extras`). Each block starts with `set -euo pipefail`, so any single failing command fails the block.

### Level 1 STATIC_ANALYSIS

```
set -euo pipefail
pnpm check
pnpm lint
pnpm format:check
pnpm check:tokens
```

### Level 2 CONTENT_INVARIANTS / UNIT_TESTS

```
set -euo pipefail
pnpm test
pnpm build
pnpm check:privacy
pnpm check:budgets
pnpm check:frozen
if git diff --name-only | grep -E "^src/runtime/(scheduler|clock|triggers|focus-rule|resize|keys|controls-timing|main|api)\.ts$"; then
  echo "FAIL: a frozen runtime file changed"; exit 1
else
  echo "PASS: no frozen runtime file changed"
fi
```

No named exclusion is needed: a search of `tests/` in the worktree found no existing assertion that a correct scroll-spy makes stale (see Notes), so `pnpm test` runs the whole Vitest suite unchanged. `pnpm check:budgets` must report JS ≤ 90 KB, runtime + effects ≤ 18 KB, critical ≤ 20 KB and CSS ≤ 25 KB gzip (Phase 1 measured JS 16.6, runtime 12.8, critical 13.6, CSS 8.0 KB).

### Level 3 INTEGRATION

```
set -euo pipefail
pnpm build
pnpm test:e2e
```

No spec is excluded: every existing Playwright spec stays valid against a correct implementation (see Notes). The test pair adds the AC-8 specs after code review; they are not part of this plan's Implementer run.

## Acceptance Criteria

- **AC-A1 (PRD AC-8):** Given `/` with JavaScript, when the visitor scrolls so that the About, Projects, Stack or Contact section crosses the middle line of the viewport, then that section's nav link, and only that one, has `aria-current="true"` and `is-active`, in the desktop links and in the `☰` menu; with the hero at that line, no link is active.
- **AC-A2 (PRD AC-8):** Given the active link changes, then every nav box and the document height stay equal: the active style changes only color and a transform (no font weight, size, padding, border or box change), and the underline is a transformed pseudo-element.
- **AC-A3 (PRD AC-8):** Given any build state (`∞` and reduced motion included), then scroll-spy runs independently of the runtime; given JavaScript disabled, no link is marked active on `/`; given a project page, the script is not loaded and the page keeps its markup unchanged.
- **AC-A4 (PRD AC-16):** Given the change, then `pnpm check:frozen` passes with no frozen file changed and no new bug-fix exception, the budgets stay within their limits, and every existing Stage 2-5 spec passes unchanged.

R8b (PRD AC-N token check) is satisfied in PRD mode: every item above names its PRD AC.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| A zero-height middle line leaves a gap with no active link if sections do not touch, or flickers at a boundary between two sections | M | L | The active id is computed from a set of crossing ids on every callback (last in nav order wins), so a boundary resolves to one link; the hero and gaps resolve to none, which AC-8 allows; Task 1 states this rule explicitly |
| The active style shifts a box and breaks the nav/page box invariance (`palette-axe.spec.ts:113-135` measures `.sp-nav` boxes) | L | H | Only `color` and a `transform` on an absolutely positioned `::after` change; the Task 3 VALIDATE fails if any `is-active` rule sets another property |
| Axe samples a link mid-transition after a scroll (`effects-axe.spec.ts`, `axe-build-matrix.spec.ts` scroll to Projects before scanning) | L | L | Both endpoint colors pass contrast (`--fg` over `--fg-muted`), the underline has no text, and reduced motion disables the transition |
| The spy steals focus or rewrites the hash and breaks existing keyboard or turbo-navigation specs | L | M | Task 1 forbids `focus`, `scrollTo`, `scrollIntoView`, `replaceState` and `location.hash`, enforced by its VALIDATE grep |
| Adding markup attributes or reordering CSS declarations breaks exact-string and regex unit tests | L | M | No markup change; new CSS goes outside the regex-matched media blocks; Level 2 `pnpm test` guards it |
| Budget growth | L | L | The script is a few hundred bytes gzip against about 70 KB of headroom; `pnpm check:budgets` in Level 2 |

## Notes

- **TDD routing (this plan, against the relay repo):** Current value of `tdd` in `docs/context/methodology.md`: **false**. Test-after ordering — when a test framework is declared, the test pair (test-writer/test-reviewer) authors and maintains the suite from the Acceptance Criteria above, after the Implementer + Code Review; with no framework declared, no tests are authored.
- **Test-file routing:** this phase's test-file creation and updates are routed through the `test-writer`/`test-reviewer` pair's lifecycle ledger (`/relay-write-test` → `/relay-test-write-review`), not authored by the Implementer — R-X is a blanket straight-fail on any test glob in the Implementer's diff. No task below and no `## Files to Change` row targets a test file, so this plan's `**VALIDATE**` commands exercise the change directly rather than invoking the test framework.
- **Stale-test search (done before writing the Level commands, against `.worktrees/stage-5-extras/tests/`).** No existing assertion becomes stale: nothing in `tests/e2e/**` or `tests/e2e/support/**` asserts `aria-current` or `is-active` on a live DOM, no spec compares a nav link's class or computed style across scroll or navigation, and none asserts that no link is active on `/`. The only `aria-current`/`is-active` assertions are static-render Vitest checks (`tests/unit/page-navigation.test.ts:60-67, 96-100`) that stay valid because SSR markup is unchanged. Hence no named exclusion appears in the Level 2/3 commands. Near-misses the Implementer must not trip, all routed to the test pair if they ever need an update:
  - `tests/unit/page-navigation.test.ts:37-40, 89-92` match exact link markup strings; adding any attribute or class to the links would make them stale (this plan adds none).
  - `tests/unit/page-styles.test.ts:141-148` regex-match the two NavBar.css media blocks and `.sp-menu`; reordering their declarations would make them stale (this plan does not touch them).
  - `tests/e2e/palette-axe.spec.ts:113-135` compares `.sp-nav`, section and footer boxes and `scrollHeight` around opening the dialogs; it stays valid because no box changes.
  - `tests/e2e/effects-axe.spec.ts:46` and `tests/e2e/axe-build-matrix.spec.ts:57` scan after scrolling to Projects, so a link may be active during the scan; contrast still passes.
  - `tests/e2e/controls-focus-resize.spec.ts:79-98`, `controls-turbo-navigation.spec.ts:168` and `home-content.spec.ts:135-153` click or focus nav links and assert focus, scroll targets and `location.hash`; the spy must not interfere (it only reads).
- **Test pair scope for AC-8 (new specs, after code review):** the scroll-spy active link on desktop and menu links for each section and the hero; `∞` and reduced motion; JavaScript disabled; nav box and document height equality while the active link changes; the unit-testable pieces (if any) of the script. The AC-to-spec mapping for Phase 2 goes into `docs/context/testing.md`.
- **Discrepancy to surface, not fix here.** AC-8 says "project pages keep their static `Projects` state", but no page passes `active` to `NavBar` today (`src/pages/projects/[slug].astro` and `src/pages/404.astro` pass only the GitHub, LinkedIn and `homeHref` props), so project pages currently show no active link and no test checks one. This plan keeps project pages unchanged (the `active` prop and its unit tests still work); adding a static `active="projects"` to project pages would be a new markup change outside Phase 2's scope. The test pair should assert only what exists today (the script is absent and no link changes state) and the owner can decide whether to add the static state.
- **Grounding.** Patterns were read directly from the worktree files (`nav.ts`, `NavBar.tsx`, `NavBar.css`, `MobileMenu.tsx`, `index.astro`, `Base.astro`, `base.css`); the stale-test search was run by a read-only research subagent over `tests/` in the worktree. Phase 1 is complete but uncommitted there, so every anchor is in the worktree, not in `src/` at the repository root.
- Existing quirk, out of scope: `NavBar.css:144` keys the transparent-at-top rule on `:root[data-js]` while the head script sets `data-has-js`. Left as is; this plan does not touch it.

*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Implemented: 2026-11-27*
*Status: IMPLEMENTED*

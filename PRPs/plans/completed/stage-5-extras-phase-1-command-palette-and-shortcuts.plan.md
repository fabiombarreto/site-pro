# Feature: Command Palette and shortcuts (Phase 1 of stage-5-extras)

```
**Decision Gate**
- Active context: none
- Activated criteria: architectural decisions (the Command Palette as statically rendered markup plus a progressive-enhancement script instead of a hydrated React island; keyboard handlers outside the frozen src/runtime/keys.ts); cross-cutting patterns (two registers with one aria-hidden build layer, the dock's role="group" controls, tokens, budgets, the frozen-runtime check); creation or change of components (CommandPalette, ShortcutsDialog, the nav ⌘K button, the dock's collapsed button); impact on shared UI (the nav and the two dialogs on every page, the dock); business rules for navigation (N1, N3, N4, N6, N7, N14, N16), build (B24) and visual-design (glass, tokens, contrast)
- Decisions found:
  - Stage 5 PRD approved (2026-11-26): the palette is a native modal `<dialog>` rendered as static HTML by a React component with no client directive and driven by a bundled TypeScript module, not a hydrated island (about 55 to 60 KB gzip saved); an accessible combobox with `aria-activedescendant`, wrapping arrows, Enter to run, a `No commands match "..."` state and a polite result count; a built-in fuzzy matcher, no dependency
  - Exactly the N6 commands; `Run all`, `Replay the build` and `Speed` only on `/`; `Go to <section>` does what the nav link does and leaves the next `Tab` in the section; links open in the same tab; `Open project` is a plain navigation until Phase 3 switches it to the card path
  - The nav button reads `⌘K` on Apple platforms and `Ctrl K` elsewhere, chosen by the inline head script before first paint, hidden without JavaScript; `?` has its own shortcuts dialog
  - The collapsed `❯_` opens the palette and is named `Open command palette`; no frozen runtime file changes (the palette only reads `getControls()`)
  - Stage 3 Phase 4: `Esc` yields to an open popover or dialog (src/runtime/keys.ts), `Shift + Esc` runs all; Stage 2: the theme toggle shipped as a progressive-enhancement script, not an island
  - D7 interactive dock is v1.1 (until then the collapsed dock opens the palette); D8 agent cursors v1.1; D3 themes from the nav and the palette
- Applicable anti-patterns:
  - Layout-shifting changes (the nav button label, opening or closing a dialog)
  - Re-rendering React per typed character (no React in the browser for the palette)
  - Raw values instead of tokens (the dialogs use --bg-overlay, --radius-lg, --shadow-window)
  - Mixing the two registers (the palette and shortcuts dialogs are page register; the dock stays build layer)
  - Scope creep into v1 (no commands beyond N6, no D7 prompt, no Ctrl + 1..5, no command history)
  - Weakening tests to get green (the Implementer never edits tests; the test pair updates the specs that pinned the old collapsed dock and the nav without a palette button, and records them in the lifecycle ledger)
  - Publishing private data; invented numbers and banned copy patterns in new copy (no em dashes)
  - Writing pipeline artifacts under the editor-config folder
- Applicable architectural rules:
  - SSG with complete final HTML and progressive enhancement: every page works without JavaScript; the palette and shortcuts are enhancements
  - Frozen runtime files (scheduler.ts, clock.ts, triggers.ts, focus-rule.ts, resize.ts, keys.ts, controls-timing.ts, main.ts, api.ts) stay byte-identical to b4271cb (pnpm check:frozen); allowed: layer.ts, layer-timing.ts, src/components/build/*, src/scripts/*, src/components/page/*, src/stores/*, src/strings.ts, styles
  - The build layer is one overlay, aria-hidden except the dock's role="group" controls
  - Budgets: runtime + effects <= 18 KB gzip, critical JS <= 20 KB, total JS <= 90 KB, CSS <= 25 KB; WCAG 2.2 AA in both themes; tokens only
  - Docs are the source of truth and are already amended (commit eaee374); relay artifacts live in PRPs/
- Result: PROCEED
```

## Source

- `PRPs/prds/stage-5-extras.prd.md` — Implementation Phases row 1: "Command Palette and shortcuts" — Goal: Every command and shortcut is reachable from the keyboard on every page. — Success signal: AC-1 to AC-7 pass, with the palette parts of AC-15 and AC-16; `pnpm check:frozen` and every existing spec stay green.

## Summary

This phase adds the Command Palette and the shortcuts as progressive enhancements around the untouched Stage 3 runtime. A `CommandPalette` React component and a `ShortcutsDialog` React component render two native `<dialog>` elements as static HTML on every page (through a new `Dialogs.astro` included by `Base.astro`), with the command list built at build time from the nav sections, the projects collection and the profile links, and the build commands rendered only on `/`. Two small bundled modules drive them: `palette.ts` (open and close, the accessible combobox, filtering, running a command) and `shortcuts.ts` (`Ctrl/⌘ + K`, `?`, `Shift + Esc` closing a dialog). A dependency-free fuzzy matcher, the platform label rule and the shortcut predicates are pure modules. The nav gains a `⌘K` / `Ctrl K` button whose label is chosen by the inline head script before first paint and which is hidden without JavaScript. The dock's collapsed `❯_` is renamed `Open command palette` and dispatches a DOM event the palette listens to. The frozen runtime files are not touched; `Theme` reuses the nav toggle's logic and the build commands call `getControls()`.

## User Story

As a developer visiting the portfolio
I want to press `Ctrl K` (or `⌘ K`), type a few letters and jump to a section, a project or a command
So that I can judge the work quickly with the keyboard, the way I work in my editor.

## Problem Statement

After Stage 4 the page builds itself, but a visitor expecting the tools of an editor has no `⌘K`, no Command Palette and no `?` list. The collapsed `❯_` only reopens the build's done state, and until a palette exists `Run all` has no guaranteed keyboard path on Chrome for Windows, which may swallow `Shift + Esc`. The v1 launch needs the palette (docs/07 Launch).

## Solution Statement

Render the palette and the shortcuts list as static `<dialog>` markup (a modal native dialog gives focus containment, inertness and `Esc` for free, and `src/runtime/keys.ts` already yields a plain `Esc` to `dialog[open]`), and drive them from small deferred module scripts instead of hydrating React. Keep every rule in pure, DOM-free modules where possible (matcher, command list, platform and shortcut predicates) so the test pair can cover them with Vitest. Route the collapsed dock to the palette through a DOM event so no frozen file and no new store is needed.

## Metadata

| Key | Value |
|-----|-------|
| Type | Feature (progressive-enhancement UI) |
| Complexity | High |
| Systems Affected | `src/layouts/Base.astro` (head script, dialogs, scripts), `src/components/page/` (NavBar, CommandPalette, ShortcutsDialog, CSS), `src/sections/palette-commands.ts`, `src/scripts/` (palette, shortcuts, matcher, platform, shortcut keys, events, theme toggle), `src/components/build/CommandDock.ts`, `src/runtime/layer.ts` (non-frozen), `src/strings.ts` |
| Dependencies | None new (no package added); Stage 4 merged; `getControls()` from `src/runtime/api.ts` |
| Estimated Tasks | 5 |
| Source PRD line ref | `PRPs/prds/stage-5-extras.prd.md` lines 193 and 201-204 (row 1, Phase 1 details); AC-1 to AC-7, AC-15, AC-16 at lines 75-90 |
| phase_type | feature |

## Mandatory Reading

| Priority | Path | Lines | Why |
|----------|------|-------|-----|
| P0 | `PRPs/prds/stage-5-extras.prd.md` | 75-90, 162-173, 201-204 | AC-1 to AC-7, the palette parts of AC-15 and AC-16, the architecture notes and the Phase 1 scope |
| P0 | `docs/domain/areas/navigation.md` | 9-24 | N1, N3, N4, N6, N7, N14, N16: the rules the palette and shortcuts implement |
| P0 | `docs/decisions.md` | 288-316 | The approved Stage 5 decision entry (the palette as static markup plus a script, the collapsed `❯_`, no frozen change) |
| P0 | `src/runtime/keys.ts` | 3-25 | `isPopoverOpen` yields a plain `Esc` to `dialog[open]` in the capture phase; the capture-phase binding shape the shortcuts script mirrors |
| P0 | `src/runtime/controls-timing.ts` | 39-57 | `keyAction`: `Shift + Esc` always runs all, a plain `Esc` returns null with a dialog open |
| P0 | `src/runtime/api.ts` | 3-20 | `getControls()` and the `Controls` shape the build commands call (read only; frozen) |
| P0 | `src/runtime/main.ts` | 91-108, 228 | `controls.setSpeed` stores `sp-speed` and updates the dock; `setControls` is called before the instant branch |
| P0 | `src/runtime/layer.ts` | 90-99, 164-168, 425-435 | The dock `onAction` routing to `reopen()` that becomes the palette event; `lastDoneText` use |
| P0 | `src/components/build/CommandDock.ts` | 18, 36-45, 88-93 | `DockAction` union, the per-state visible actions and the `expand` button |
| P0 | `src/components/page/NavBar.tsx` | 9-10, 48-63 | The nav actions group where the `⌘K` button goes; the lowercase-attribute note |
| P0 | `src/layouts/Base.astro` | 22-35, 86-95 | The inline head theme script (where the platform and JS attributes go), `<slot />` and the bundled body script |
| P1 | `src/scripts/theme-toggle.ts` | 9-35 | The toggle logic `Theme: x` must reuse |
| P1 | `src/scripts/theme.ts` | 1-25 | Pure helper style (`parseTheme`, `colorSchemeFor`) |
| P1 | `src/components/page/NavBar.css` | 136-167 | Media query, reduced-transparency and `@supports` fallbacks the glass dialogs mirror |
| P1 | `src/components/page/ThemeToggle.css` | 23-30 | The JS-only control hidden until a root attribute is set |
| P1 | `src/components/page/MobileMenu.tsx` | 16-63 | A statically rendered popover component with props, the pattern for the dialogs |
| P1 | `src/sections/site-chrome.ts` and `src/sections/profile-links.ts` | 7-22 and 1-19 | Build-time loading of the profile links and projects |
| P1 | `src/pages/index.astro` | 22-27 | Projects sorted by `data.order` (the palette keeps grid order) |
| P1 | `src/strings.ts` | 9-25, 65-73 | Centralized copy; where the palette and shortcuts copy goes |
| P1 | `docs/03-design-system.md` | 152-166, 211-215, 361-373 | Tokens, glass rule, the palette, shortcuts and nav button components, the palette wireframe |
| P1 | `scripts/check-budgets.mjs` | 121-177 | How critical, runtime and total JS are measured (module scripts shared by every page count to the total only) |
| P2 | `tests/e2e/controls-done-replay.spec.ts` | 58-102 | The spec that pins the old collapsed `Show build status` behavior (stale after this phase; the test pair updates it) |
| P2 | `tests/unit/page-navigation.test.ts` | 122-128 | The unit assertion that the nav has no palette button (stale after this phase; the test pair updates it) |

## Patterns to Mirror

```ts
# SOURCE: src/scripts/theme.ts:3-25
export type Theme = 'midnight' | 'daylight';

export const THEME_STORAGE_KEY = 'sp-theme';

export function parseTheme(value: unknown): Theme {
  return value === 'daylight' ? 'daylight' : 'midnight';
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'midnight' ? 'daylight' : 'midnight';
}

export function colorSchemeFor(theme: Theme): 'dark' | 'light' {
  return theme === 'daylight' ? 'light' : 'dark';
}
```

Task 1 copies this: small, exported, DOM-free helpers with literal types.

```ts
# SOURCE: src/scripts/theme-toggle.ts:9-35
const root = document.documentElement;
const toggles = document.querySelectorAll<HTMLElement>('[data-theme-toggle]');

function syncLabels(): void {
  const label = themeToggleLabel(parseTheme(root.dataset.theme));
  toggles.forEach((toggle) => {
    toggle.setAttribute('aria-label', label);
    toggle.setAttribute('title', label);
  });
}

toggles.forEach((toggle) => {
  toggle.addEventListener('click', () => {
    const next = otherTheme(parseTheme(root.dataset.theme));
    root.dataset.theme = next;
    root.style.colorScheme = colorSchemeFor(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage may be blocked; the in-page theme still changes.
    }
    syncLabels();
  });
});

syncLabels();
root.setAttribute('data-js', '');
```

Task 4 copies this: a side-effect module script with a blocked-storage swallow, and extracts the click body into an exported `setTheme(next)` that the palette's `Theme: x` also calls.

```ts
# SOURCE: src/runtime/keys.ts:3-25
function isPopoverOpen(): boolean {
  try {
    return document.querySelector(':popover-open, dialog[open]') !== null;
  } catch {
    // A browser without :popover-open throws a SyntaxError for the selector.
    return document.querySelector('dialog[open]') !== null;
  }
}

export function bindKeys(actions: {
  skip(): void;
  runAll(): void;
}): () => void {
  // Capture phase: an open popover is still open when this runs, before the
  // browser processes its close request. Never prevents the native Esc.
  const onKeyDown = (event: KeyboardEvent) => {
    const action = keyAction(event, isPopoverOpen());
    if (action === 'skip') actions.skip();
    else if (action === 'runAll') actions.runAll();
  };
  document.addEventListener('keydown', onKeyDown, true);
  return () => document.removeEventListener('keydown', onKeyDown, true);
}
```

Task 4 mirrors this key-binding shape in `shortcuts.ts` (document-level keydown, never preventing the native `Esc`). This file itself is frozen and is not edited.

```tsx
# SOURCE: src/components/page/NavBar.tsx:48-63
        <div className="sp-nav-actions">
          <ThemeToggle />
          <IconLink
            href={githubHref}
            icon="github"
            label={strings.buttons.github}
          />
          <button
            type="button"
            {...POPOVER_TARGET}
            className="sp-icon-btn sp-menu-toggle"
            aria-label={strings.nav.openMenu}
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
```

Task 2 copies this: the nav button sits at the start of the `sp-nav-actions` group as a real `<button type="button">` with a name from `src/strings.ts`.

```css
# SOURCE: src/components/page/ThemeToggle.css:23-30
/* A JS-only control: hidden (and out of the accessibility tree) until the deferred script sets data-js. */
.sp-theme-toggle {
  visibility: hidden;
}

html[data-js] .sp-theme-toggle {
  visibility: visible;
}
```

Task 2 copies this pattern for the nav button, with a root attribute set by the inline head script (before first paint) instead of the deferred script, and `display: none` so the no-JavaScript nav lays out without the button.

```astro
# SOURCE: src/layouts/Base.astro:22-35
    <script is:inline define:vars={{ storageKey: THEME_STORAGE_KEY }}>
      (function () {
        let theme = 'midnight';
        try {
          if (localStorage.getItem(storageKey) === 'daylight')
            theme = 'daylight';
        } catch {
          // Storage may be blocked; keep the default theme.
        }
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme =
          theme === 'daylight' ? 'light' : 'dark';
      })();
    </script>
```

Task 2 extends this inline head script (a few hundred bytes of critical JavaScript) with the platform and JavaScript-present attributes, keeping a "Keep in sync with" comment for the mirrored helper as `build-mode.ts` does.

```tsx
# SOURCE: src/components/page/MobileMenu.tsx:16-63
export function MobileMenu({
  githubHref,
  linkedinHref,
  active,
  homeHref = '',
  className,
}: MobileMenuProps): React.JSX.Element {
  return (
    <div
      id={MOBILE_MENU_ID}
      popover="auto"
      className={cx('sp-menu', className)}
    >
      <nav aria-label={strings.nav.menuAriaLabel}>
        <ul>
          {strings.nav.links.map((link) => (
```

Task 3 copies this: a page component that renders an interactive native element as static HTML (no client directive), takes plain props and builds its list from `strings` and content.

```css
# SOURCE: src/components/page/NavBar.css:151-167
@media (prefers-reduced-transparency: reduce) {
  .sp-nav,
  :root[data-js] .sp-nav:not(.is-scrolled) {
    background: var(--bg-raised);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

@supports not (
  (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))
) {
  .sp-nav,
  :root[data-js] .sp-nav:not(.is-scrolled) {
    background: var(--bg-raised);
  }
}
```

Task 3 copies this: the dialogs' glass surface falls back to `--bg-raised` under `prefers-reduced-transparency` and where blur is unsupported.

```ts
# SOURCE: src/components/build/CommandDock.ts:36-45
const VISIBLE: Record<DockState, DockAction[]> = {
  hidden: [],
  typing: ['skip', 'speed'],
  building: ['skip', 'speed'],
  created: ['speed'],
  idle: ['speed'],
  done: ['replay'],
  reduced: ['play'],
  collapsed: ['expand'],
};
```

Task 5 copies this: the collapsed state keeps exactly one visible action, renamed `palette`.

```ts
# SOURCE: src/runtime/layer.ts:90-99
  const dock = createCommandDock({
    speed: options.speed,
    onAction(action: DockAction) {
      if (action === 'skip') actions.skip();
      else if (action === 'speed') actions.cycleSpeed();
      else if (action === 'replay') actions.replay();
      else if (action === 'play') actions.play();
      else reopen();
    },
  });
```

Task 5 copies this: the dock's `onAction` dispatch; the final `else` branch dispatches the palette event instead of calling `reopen()`.

```ts
# SOURCE: src/sections/site-chrome.ts:7-22
export async function loadSiteChrome(): Promise<{
  profile: ProfileData;
  links: { github: string; linkedin: string };
  sourceHref: string;
}> {
  const profileEntry = await getEntry('profile', 'profile');
  if (!profileEntry) throw new Error('The profile entry is missing');
  const projects = await getCollection('projects');
  ...
  return {
    profile: profileEntry.data,
    links: profileLinks(profileEntry.data),
    sourceHref,
  };
}
```

Task 3 copies this: `Dialogs.astro` loads the profile links through `loadSiteChrome()` and the projects through `getCollection('projects')` sorted by `data.order` (as `src/pages/index.astro:22-24` does).

```ts
# SOURCE: src/strings.ts:9-25
  nav: {
    ariaLabel: 'Main',
    brand: 'fabiombarreto',
    links: [
      { id: 'about', index: '01', label: 'About' },
      { id: 'projects', index: '02', label: 'Projects' },
      { id: 'stack', index: '03', label: 'Stack' },
      { id: 'contact', index: '04', label: 'Contact' },
    ],
    openMenu: 'Open the menu',
    closeMenu: 'Close the menu',
    menuAriaLabel: 'Sections',
  },
```

Tasks 1, 2 and 5 copy this: every new piece of interface copy is a typed constant in `src/strings.ts`, and the `Go to` commands reuse `strings.nav.links` labels.

## Files to Change

| File | Action | Justification |
|------|--------|---------------|
| `src/strings.ts` | UPDATE | New `strings.palette` and `strings.shortcuts` copy; `buildStrings.expandLabel` becomes `paletteLabel` (`Open command palette`) |
| `src/scripts/platform.ts` | CREATE | Pure `isApplePlatform` rule behind the `⌘K` / `Ctrl K` label (Vitest target) |
| `src/scripts/palette-match.ts` | CREATE | Pure, dependency-free fuzzy matcher `rankCommands` (AC-4, Vitest target) |
| `src/scripts/shortcut-keys.ts` | CREATE | Pure key predicates `isPaletteShortcut` and `isShortcutsKey` (AC-1, AC-6, Vitest target) |
| `src/scripts/palette-events.ts` | CREATE | The shared `OPEN_PALETTE_EVENT` name used by the dock and the palette |
| `src/sections/palette-commands.ts` | CREATE | Pure build-time command list builder (AC-2 order, build commands only on `/`) |
| `src/components/page/CommandPalette.tsx` | CREATE | Static `<dialog>` with the combobox, listbox, empty message and live region |
| `src/components/page/ShortcutsDialog.tsx` | CREATE | Static `<dialog>` listing the four shortcuts with a `Close` button |
| `src/components/page/CommandPalette.css` | CREATE | Token-only styles and glass for both dialogs, with the reduced-transparency and no-blur fallbacks |
| `src/layouts/Dialogs.astro` | CREATE | Loads the content and renders both dialogs; `home` flag keeps the build commands to `/` |
| `src/layouts/Base.astro` | UPDATE | Head attributes (platform, JavaScript present), render `Dialogs`, import the two new scripts |
| `src/components/page/NavBar.tsx` | UPDATE | The `⌘K` / `Ctrl K` button at the start of the actions group |
| `src/components/page/NavBar.css` | UPDATE | The button's styles, shown only when the head script marked JavaScript, platform-matched label |
| `src/scripts/theme-toggle.ts` | UPDATE | Extract and export `setTheme(next)` so the palette reuses the toggle's exact logic |
| `src/scripts/palette.ts` | CREATE | Opening and closing, the combobox, filtering, running every command |
| `src/scripts/shortcuts.ts` | CREATE | `Ctrl/⌘ + K` toggle, `?` dialog, `Shift + Esc` closing an open dialog |
| `src/components/build/CommandDock.ts` | UPDATE | The collapsed action `expand` becomes `palette`, named `Open command palette` |
| `src/runtime/layer.ts` | UPDATE | Route the collapsed action to the palette event; remove `reopen()` (non-frozen file) |

No test file is created or edited: the test pair authors the Vitest and Playwright suites and updates the stale specs after code review. No frozen runtime file (`scheduler.ts`, `clock.ts`, `triggers.ts`, `focus-rule.ts`, `resize.ts`, `keys.ts`, `controls-timing.ts`, `main.ts`, `api.ts`) is touched.

## NOT Building (Scope Limits)

- The interactive dock prompt (D7), agent cursors (D8), the Phosphor theme and the "unstyled to styled" effect: v1.1.
- Palette commands beyond N6: no command history, no "show shortcuts" command, no tag search.
- `Ctrl + 1..5` section shortcuts: browsers use them to switch tabs.
- Analytics events for palette usage: Stage 6 (D10).
- Scroll-spy (Phase 2), the card to project page transition and the `open("slug");` dock line (Phase 3: until then `Open project` is a plain navigation), the 404 window (Phase 4), the easter eggs (Phase 5).
- Astro's ClientRouter or any SPA navigation; a hydrated React island for the palette.
- Any change to a frozen runtime file, the Stage 2-4 layout, section ids, approved copy, budgets or build rhythm.
- Authoring or editing any test file (Vitest or Playwright): the test pair owns them. The docs/context/testing.md AC mapping and any further docs are also left to the test pair and the docs updater, since the Stage 5 docs amendments are already committed (eaee374).

## Step-by-Step Tasks

### Task 1: CREATE the pure modules and the copy (`src/scripts/platform.ts`, `src/scripts/palette-match.ts`, `src/scripts/shortcut-keys.ts`, `src/scripts/palette-events.ts`, `src/sections/palette-commands.ts`, UPDATE `src/strings.ts`)

- **ACTION**: Delivers AC-A4 (the matcher) and the command list of AC-A2. All files are DOM-free and erasable-syntax TypeScript (no enums, no parameter properties), so Node can import the import-free ones directly.
  - `src/strings.ts`: add `strings.palette = { title: 'Command palette', inputLabel: 'Search commands', placeholder: 'Type a command or a name', listLabel: 'Commands', noResults: (query: string) => \`No commands match "${query}"\`, count: (n: number) => (n === 1 ? '1 command' : \`${n} commands\`), navButtonLabel: (key: string) => \`Command palette (${key})\`, ctrlKeyLabel: 'Ctrl K', appleKeyLabel: '⌘K', commands: { goTo: (label: string) => \`Go to ${label}\`, openProject: (name: string) => \`Open project: ${name}\`, runAll: 'Run all', replay: 'Replay the build', speed1: 'Speed: 1×', speed2: 'Speed: 2×', speedInf: 'Speed: instant', themeMidnight: 'Theme: Midnight', themeDaylight: 'Theme: Daylight', openGitHub: 'Open GitHub', openLinkedIn: 'Open LinkedIn' } }` and `strings.shortcuts = { title: 'Keyboard shortcuts', close: 'Close', items: [{ id: 'skip', label: 'Skip the current section build' }, { id: 'runAll', label: 'Build every remaining section' }, { id: 'palette', label: 'Open the Command Palette' }, { id: 'help', label: 'Show this list' }] }`. Rename `buildStrings.expandLabel: 'Show build status'` to `buildStrings.paletteLabel: 'Open command palette'`. No em dash anywhere.
  - `src/scripts/platform.ts`: `export function isApplePlatform(platform: string | null | undefined): boolean` returning true when the string matches `/mac|iphone|ipad|ipod/i`.
  - `src/scripts/palette-match.ts`: `export function rankCommands(query: string, labels: readonly string[]): number[]` returns the indices of matching labels in rank order. Trim and lowercase the query; an empty query returns every index in the original order. Three tiers, best first: (1) the query is a prefix of some word of the label (words split on spaces, `:` and `-`), (2) the query is a substring of the label, (3) the query's characters appear in the label as a subsequence. Non-matching labels are dropped; ties keep the original order (a stable sort).
  - `src/scripts/shortcut-keys.ts`: `export interface KeyLike { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean; isComposing: boolean }`, `export function isPaletteShortcut(event: KeyLike): boolean` (true for `k` or `K` with Ctrl or Meta, no Alt, no Shift, not composing) and `export function isShortcutsKey(event: KeyLike, inTextField: boolean): boolean` (true for `?` with no Ctrl, Meta or Alt, not composing, not in a text field; Shift is ignored because `?` needs it).
  - `src/scripts/palette-events.ts`: `export const OPEN_PALETTE_EVENT = 'sp:open-palette';`.
  - `src/sections/palette-commands.ts`: build-time and pure. Export `type PaletteAction = 'goto' | 'project' | 'run-all' | 'replay' | 'speed' | 'theme' | 'link'`, `interface PaletteCommand { id: string; label: string; action: PaletteAction; value: string; href?: string }` and `buildCommands(input: { home: boolean; projects: readonly { slug: string; title: string }[]; links: { github: string; linkedin: string } }): PaletteCommand[]` returning, in this exact order: `Go to About`, `Go to Projects`, `Go to Stack`, `Go to Contact` (labels from `strings.nav.links`, `value` the section id), one `Open project: <title>` per given project in the given order (`href` `/projects/<slug>`), then only when `input.home` is true `Run all`, `Replay the build`, `Speed: 1×`, `Speed: 2×`, `Speed: instant` (`value` `1`, `2`, `inf` for the speed commands), then `Theme: Midnight`, `Theme: Daylight` (`value` `midnight`, `daylight`), `Open GitHub`, `Open LinkedIn` (`href` the profile links).
- **MIRROR**: `src/scripts/theme.ts:3-25` (small exported pure helpers) and `src/strings.ts:9-25` (centralized typed copy).
- **VALIDATE**:
  ```bash
  node --experimental-strip-types --input-type=module -e "
  import assert from 'node:assert/strict';
  import { rankCommands } from './src/scripts/palette-match.ts';
  import { isApplePlatform } from './src/scripts/platform.ts';
  import { isPaletteShortcut, isShortcutsKey } from './src/scripts/shortcut-keys.ts';
  const labels = ['Go to About', 'Go to Projects', 'Open project: relay', 'Replay the build', 'Theme: Daylight'];
  assert.equal(rankCommands('rel', labels)[0], 2);
  assert.equal(rankCommands('proj', labels)[0], 1);
  assert.equal(rankCommands('dayl', labels)[0], 4);
  assert.deepEqual(rankCommands('xyz', labels), []);
  assert.deepEqual(rankCommands('', labels), [0, 1, 2, 3, 4]);
  assert.equal(isApplePlatform('MacIntel'), true);
  assert.equal(isApplePlatform('iPad'), true);
  assert.equal(isApplePlatform('Win32'), false);
  const k = { key: 'k', ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, isComposing: false };
  assert.equal(isPaletteShortcut(k), true);
  assert.equal(isPaletteShortcut({ ...k, altKey: true }), false);
  assert.equal(isPaletteShortcut({ ...k, ctrlKey: false }), false);
  const q = { key: '?', ctrlKey: false, metaKey: false, altKey: false, shiftKey: true, isComposing: false };
  assert.equal(isShortcutsKey(q, false), true);
  assert.equal(isShortcutsKey(q, true), false);
  console.log('PASS: pure modules');
  " && pnpm check
  ```
  The Node half imports the four import-free modules and fails (non-zero) on any wrong ranking or predicate; `pnpm check` (astro check) then type-checks `strings.ts` and `palette-commands.ts`, which the Node half cannot import.

### Task 2: UPDATE the head script, the nav button and its styles (`src/layouts/Base.astro`, `src/components/page/NavBar.tsx`, `src/components/page/NavBar.css`)

- **ACTION**: Delivers AC-A5.
  - `src/layouts/Base.astro`: extend the existing inline head theme script (the first `<script is:inline>`) so that, before first paint, it sets `data-has-js=""` on `<html>` and sets `data-platform="apple"` only when the platform is Apple: `const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';` tested with `/mac|iphone|ipad|ipod/i`. Add the comment `// Keep in sync with isApplePlatform in src/scripts/platform.ts.` Do not use a `<` character inside the script body. Do not touch the existing `data-js` attribute that `theme-toggle.ts` sets.
  - `src/components/page/NavBar.tsx`: as the first child of `<div className="sp-nav-actions">`, add `<button type="button" className="sp-cmdk" data-palette-open aria-label={strings.palette.navButtonLabel(strings.palette.ctrlKeyLabel)} aria-keyshortcuts="Control+K">` holding two spans with `aria-hidden="true"`: `<span className="sp-cmdk-key sp-cmdk-ctrl">{strings.palette.ctrlKeyLabel}</span>` and `<span className="sp-cmdk-key sp-cmdk-apple">{strings.palette.appleKeyLabel}</span>`. The accessible name `Command palette (Ctrl K)` contains the visible label (WCAG 2.5.3); the Apple name and `aria-keyshortcuts` are rewritten by `palette.ts` in Task 4.
  - `src/components/page/NavBar.css`: `.sp-cmdk` is `display: none` by default and `html[data-has-js] .sp-cmdk { display: inline-flex; }` (so it is absent from the no-JavaScript nav and present from first paint with JavaScript); height `36px`, `box-sizing: border-box`, `padding: 0 var(--space-3)`, `align-items: center`, `border: 1px solid var(--border)`, `border-radius: var(--radius-sm)`, `background: transparent`, `color: var(--fg-muted)`, `font-family: var(--font-mono)`, `font-size: var(--mono-xs)`, `cursor: pointer`, with `transition` limited to `background-color` and `color`; `:hover` uses `var(--bg-hover)` and `var(--fg)`. `.sp-cmdk-apple { display: none; }` and `html[data-platform='apple'] .sp-cmdk-ctrl { display: none; }` and `html[data-platform='apple'] .sp-cmdk-apple { display: inline; }`. It stays visible at every width, next to `☰` below 768 px. Tokens only, no raw colors. Only color changes on hover, so no layout shift.
- **MIRROR**: `src/layouts/Base.astro:22-35` (inline head script), `src/components/page/NavBar.tsx:48-63` (actions group), `src/components/page/ThemeToggle.css:23-30` (JS-only control).
- **VALIDATE**:
  ```bash
  pnpm build && node --input-type=module -e "
  import fs from 'node:fs';
  import assert from 'node:assert/strict';
  for (const file of ['dist/index.html', 'dist/projects/relay/index.html', 'dist/404.html']) {
    const html = fs.readFileSync(file, 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.match(head, /data-has-js/, file + ': the head script does not set data-has-js');
    assert.match(head, /data-platform/, file + ': the head script does not set data-platform');
    assert.match(html, /data-palette-open/, file + ': the nav button is missing');
    assert.match(html, /aria-label=.Command palette \(Ctrl K\)./, file + ': the nav button name is wrong');
  }
  console.log('PASS: nav button and head attributes on every page');
  "
  ```
  Builds the site and reads the real output of the home page, a project page and the 404 (all three render the nav): the inline head script carries both attributes and the button with its accessible name is present.

### Task 3: CREATE the dialog components, their styles and include them on every page (`src/components/page/CommandPalette.tsx`, `src/components/page/ShortcutsDialog.tsx`, `src/components/page/CommandPalette.css`, `src/layouts/Dialogs.astro`, UPDATE `src/layouts/Base.astro`)

- **ACTION**: Delivers the static list and the build-commands-only-on-`/` rule of AC-A2, and the token, glass and layout rules of AC-A8 (the dialog parts of PRD AC-15). No `client:` directive anywhere.
  - `CommandPalette.tsx`: `export function CommandPalette({ commands }: { commands: readonly PaletteCommand[] })` (type from `src/sections/palette-commands.ts`) imports `./CommandPalette.css` and renders, exactly: `<dialog id="command-palette" className="sp-palette" aria-label={strings.palette.title}>` containing an `<input id="palette-input" className="sp-palette-input text-md" type="text" role="combobox" aria-expanded="false" aria-controls="palette-listbox" aria-autocomplete="list" aria-label={strings.palette.inputLabel} placeholder={strings.palette.placeholder} autoComplete="off" spellCheck={false} />`; `<ul id="palette-listbox" className="sp-palette-list" role="listbox" aria-label={strings.palette.listLabel}>` with one `<li role="option" id="palette-option-<index>" aria-selected="false" className="sp-palette-option text-sm" data-action={action} data-value={value} data-href={href}>` per command, whose text is `<span className="sp-palette-label">{label}</span>`; `<p className="sp-palette-empty text-sm" hidden />` for the no-results message (filled by the script with `textContent`); and `<div className="sp-palette-status" role="status" aria-live="polite" />` (visually hidden with the standard clip pattern, not `display: none`).
  - `ShortcutsDialog.tsx`: renders `<dialog id="shortcuts-dialog" className="sp-palette sp-shortcuts" aria-labelledby="shortcuts-title">` with an `<h2 id="shortcuts-title" className="text-xl">` (`strings.shortcuts.title`), a `<dl>` of four rows (a `<kbd>` and a description each: `Esc`, `Shift + Esc`, the Ctrl key label and the Apple key label as two platform-switched spans `sp-kbd-ctrl` and `sp-kbd-apple` rendered `Ctrl + K` and `⌘ + K`, and `?`), and a `<button type="button" className="sp-palette-close sp-btn sp-btn-secondary text-sm" data-shortcuts-close>` labelled `strings.shortcuts.close`. Add `strings.shortcuts` keys for the kbd labels if needed.
  - `CommandPalette.css`: both dialogs use `background: var(--bg-overlay)`, `border: 1px solid var(--border)`, `border-radius: var(--radius-lg)`, `box-shadow: var(--shadow-window)`, `color: var(--fg)`, `backdrop-filter: blur(16px) saturate(140%)` (with the `-webkit-` twin), and the `prefers-reduced-transparency: reduce` and `@supports not (...)` fallbacks to `var(--bg-raised)` with no blur. `position: fixed`, `inset: 15vh auto auto 50%` with `transform: translateX(-50%)`, `margin: 0`, `width: min(560px, calc(100vw - var(--space-8)))`, `padding: 0` (the shortcuts dialog `padding: var(--space-6)`), `max-height: 70vh`. `.sp-palette[open]` is the only state that displays; `.sp-palette-option[hidden]`, `.sp-palette-empty[hidden]` and `.sp-palette-list[hidden]` stay `display: none`. The active option (`[aria-selected='true']`) uses `var(--bg-hover)` and `var(--fg)`; muted text uses `var(--fg-muted)`; the input has no border and a bottom border of `var(--border)`; focus uses the global accent ring. `::backdrop` uses `color-mix(in srgb, var(--bg) 55%, transparent)`. No raw color, shadow or pixel-spacing literal outside the documented tokens, no animation of layout properties, and opening or closing moves no page box (the dialog is in the top layer).
  - `Dialogs.astro`: frontmatter reads `Astro.props.home` (boolean), `loadSiteChrome()` for `links`, `getCollection('projects')` sorted by `data.order` (as `src/pages/index.astro:22-24`), calls `buildCommands({ home, projects: sorted.map((p) => ({ slug: p.id, title: p.data.title })), links })` and renders `<CommandPalette commands={commands} />` and `<ShortcutsDialog />`.
  - `Base.astro`: import `Dialogs` and render `<Dialogs home={build} />` after `<slot />` (the `build` prop is true only on `/`).
- **MIRROR**: `src/components/page/MobileMenu.tsx:16-63` (static, directive-free interactive element), `src/components/page/NavBar.css:151-167` (glass fallbacks), `src/sections/site-chrome.ts:7-22` (build-time content loading).
- **VALIDATE**:
  ```bash
  pnpm build && pnpm check:tokens && node --input-type=module -e "
  import fs from 'node:fs';
  import assert from 'node:assert/strict';
  const labelsOf = (html) => [...html.matchAll(/sp-palette-label[^>]*>([^<]*)</g)].map((m) => m[1]);
  const home = fs.readFileSync('dist/index.html', 'utf8');
  const labels = labelsOf(home);
  const projectCount = fs.readdirSync('src/content/projects').length;
  assert.deepEqual(labels.slice(0, 4), ['Go to About', 'Go to Projects', 'Go to Stack', 'Go to Contact']);
  const projects = labels.slice(4, labels.length - 9);
  assert.equal(projects.length, projectCount);
  assert.ok(projects.every((l) => l.startsWith('Open project: ')));
  assert.deepEqual(labels.slice(labels.length - 9), ['Run all', 'Replay the build', 'Speed: 1×', 'Speed: 2×', 'Speed: instant', 'Theme: Midnight', 'Theme: Daylight', 'Open GitHub', 'Open LinkedIn']);
  assert.equal((home.match(/<dialog/g) || []).length, 2);
  assert.match(home, /role=.combobox./);
  assert.match(home, /aria-controls=.palette-listbox./);
  assert.match(home, /id=.palette-listbox./);
  assert.match(home, /id=.shortcuts-dialog./);
  for (const file of ['dist/projects/relay/index.html', 'dist/404.html']) {
    const other = labelsOf(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(other.filter((l) => /^(Run all|Replay the build|Speed:)/.test(l)), [], file + ': build commands must exist only on /');
    assert.ok(other.includes('Go to About'), file + ': Go to commands missing');
  }
  console.log('PASS: static palette markup, AC-2 order, build commands only on /');
  "
  ```
  Builds, runs the token gate, then reads the real HTML: the home page lists the AC-2 commands in order (the project count is read from `src/content/projects`), carries the two dialogs and the combobox wiring, and the project page and the 404 carry no build commands.

### Task 4: CREATE the palette and shortcuts scripts and extract `setTheme` (`src/scripts/palette.ts`, `src/scripts/shortcuts.ts`, UPDATE `src/scripts/theme-toggle.ts`, UPDATE `src/layouts/Base.astro`)

- **ACTION**: Delivers AC-A1, the running of every command in AC-A2, AC-A3 and AC-A6. The scripts add no timer except one debounce (about 400 ms) for the result-count announcement; they never touch a frozen file and read build controls only through `getControls()` from `src/runtime/api.ts`.
  - `theme-toggle.ts`: extract the click body into `export function setTheme(next: Theme): void` (sets `root.dataset.theme`, `root.style.colorScheme = colorSchemeFor(next)`, saves `sp-theme` with the blocked-storage swallow, calls `syncLabels()`); the toggle's click handler calls `setTheme(otherTheme(parseTheme(root.dataset.theme)))`. Behavior of the toggle is unchanged.
  - `palette.ts` (side-effect module that also exports `openPalette`, `togglePalette`, `isPaletteOpen`): look up `#command-palette`, `#palette-input`, `#palette-listbox`, `.sp-palette-empty`, `.sp-palette-status`; return quietly when absent. Read the labels from the options' `.sp-palette-label` text once. On load, when `document.documentElement.dataset.platform === 'apple'`, set every `[data-palette-open]` button's `aria-label` to `strings.palette.navButtonLabel(strings.palette.appleKeyLabel)` and `aria-keyshortcuts` to `Meta+K`.
    - `openPalette()`: do nothing when already open; clear the input; render the empty query (every option visible, original order, first active); `dialog.showModal()`; set the input's `aria-expanded` to `true`; focus the input.
    - Rendering a query: `rankCommands(query, labels)` decides which options stay (others get `hidden`) and their order (re-append the matching options in rank order; the empty query restores the original order); the first is active. Active option: `aria-selected="true"` on it only, the input's `aria-activedescendant` names its id, `scrollIntoView({ block: 'nearest' })`; DOM focus stays in the input. With no match: hide the listbox, set the empty message with `textContent = strings.palette.noResults(query)` and show it, and set `aria-expanded` to `false` and remove `aria-activedescendant`. After typing pauses (debounce), set the status region to `strings.palette.count(n)`.
    - Keys on the input: `ArrowDown` and `ArrowUp` move the active option one step and wrap (with `preventDefault`); `Enter` runs the active option. A click on an option (delegated on the listbox) runs it. A click on the dialog's own backdrop (target is the dialog) closes it. A `close` event on the dialog resets `aria-expanded` to `false`, removes `aria-activedescendant` and cancels the debounce.
    - Running an option: close the dialog first, then by `data-action`: `goto` blurs the focused element and clicks the nav link `document.querySelector('.sp-nav-links a[href$="#' + value + '"]')` (so N3 and B6 run unchanged on `/`, and off `/` the link's own `/#<id>` href navigates), falling back to `location.assign('/#' + value)`; `project` and `link` do `location.assign(data-href)` (same tab); `run-all` calls `getControls()?.runAll()`; `replay` calls `getControls()?.replay()`; `speed` calls `getControls()?.setSpeed(parseSpeed(value))` (from `src/scripts/build-mode.ts`); `theme` calls `setTheme(parseTheme(value))`.
    - Listen for `OPEN_PALETTE_EVENT` on `document` and for clicks on `[data-palette-open]` (delegated) to call `openPalette()`.
  - `shortcuts.ts`: one `document` `keydown` listener, bubble phase, never preventing the native `Esc`. Ignore events with `isComposing`. When `isPaletteShortcut(event)` holds: `preventDefault()`, then ignore it if the shortcuts dialog is open, else `togglePalette()`. When `isShortcutsKey(event, inTextField)` holds (`inTextField` true for an `input`, `textarea`, `select` or `contenteditable` target) and no dialog is open: `preventDefault()` and `showModal()` on `#shortcuts-dialog`. When the key is `Escape` with `shiftKey` and a dialog is open: close both dialogs (the runtime's own capture listener runs all). The shortcuts dialog's `[data-shortcuts-close]` button and a backdrop click close it.
  - `Base.astro`: add `import '../scripts/palette';` and `import '../scripts/shortcuts';` to the existing bundled body `<script>`.
- **MIRROR**: `src/scripts/theme-toggle.ts:9-35` (module script, blocked-storage swallow, extracted logic), `src/runtime/keys.ts:3-25` (document key binding that never prevents native `Esc`), `src/runtime/api.ts:3-20` (`getControls()`).
- **VALIDATE**:
  ```bash
  pnpm build && node --input-type=module -e "
  import http from 'node:http';
  import fs from 'node:fs';
  import path from 'node:path';
  import assert from 'node:assert/strict';
  import { chromium } from '@playwright/test';
  const root = path.resolve('dist');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(4399, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  let failure = null;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => { try { localStorage.setItem('sp-speed', 'inf'); } catch (e) {} });
    const page = await ctx.newPage();
    const base = 'http://127.0.0.1:4399';
    const isOpen = (id) => page.evaluate((i) => document.getElementById(i).open, id);
    await page.goto(base + '/');
    await page.keyboard.press('ControlOrMeta+K');
    await page.waitForFunction(() => document.getElementById('command-palette').open);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'palette-input');
    assert.equal(await page.getAttribute('#palette-input', 'aria-expanded'), 'true');
    await page.keyboard.type('rel');
    const active = await page.evaluate(() => document.getElementById(document.getElementById('palette-input').getAttribute('aria-activedescendant')).textContent);
    assert.match(active, /Open project: relay/);
    await page.keyboard.press('Escape');
    assert.equal(await isOpen('command-palette'), false);
    await page.keyboard.press('?');
    await page.waitForFunction(() => document.getElementById('shortcuts-dialog').open);
    await page.keyboard.press('Escape');
    assert.equal(await isOpen('shortcuts-dialog'), false);
    await page.keyboard.press('ControlOrMeta+K');
    await page.keyboard.type('speed');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.equal(await isOpen('command-palette'), false);
    assert.equal(await page.evaluate(() => localStorage.getItem('sp-speed')), '2');
    await page.keyboard.press('ControlOrMeta+K');
    await page.keyboard.type('dayl');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'daylight');
    assert.equal(await page.evaluate(() => localStorage.getItem('sp-theme')), 'daylight');
    await page.keyboard.press('ControlOrMeta+K');
    await page.keyboard.type('contact');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => location.hash === '#contact');
    await page.goto(base + '/projects/relay/');
    await page.keyboard.press('ControlOrMeta+K');
    await page.waitForFunction(() => document.getElementById('command-palette').open);
    await page.keyboard.press('ControlOrMeta+K');
    assert.equal(await isOpen('command-palette'), false);
  } catch (error) { failure = error; } finally { await browser.close(); }
  if (failure) console.error(failure); else console.log('PASS: palette and shortcuts smoke');
  process.exit(failure ? 1 : 0);
  "
  ```
  Serves the built `dist/` and drives real Chromium: `Ctrl/⌘ + K` opens the modal dialog with the input focused and `aria-expanded="true"`; typing `rel` activates `Open project: relay` through `aria-activedescendant`; `Esc` closes; `?` opens and `Esc` closes the shortcuts dialog; `Speed: 2×` reaches `getControls()` and stores `sp-speed` `2` (proving the shared controls module is the same instance the runtime registered); `Theme: Daylight` sets `data-theme` and `sp-theme`; `Go to Contact` moves the hash; and on a project page `Ctrl/⌘ + K` opens and a second press closes. Needs Chromium installed (`pnpm exec playwright install chromium`).

### Task 5: UPDATE the collapsed dock action and route it to the palette (`src/components/build/CommandDock.ts`, `src/runtime/layer.ts`)

- **ACTION**: Delivers AC-A7 and the frozen-runtime half of AC-A9.
  - `CommandDock.ts`: change `DockAction` from `'skip' | 'speed' | 'replay' | 'play' | 'expand'` to `'skip' | 'speed' | 'replay' | 'play' | 'palette'`; the collapsed state shows exactly `['palette']`; the fifth button uses `data-dock-action="palette"`, the glyph `buildStrings.collapsedGlyph` (`❯_`), the accessible name `buildStrings.paletteLabel` (`Open command palette`, from Task 1) and keeps the `sp-dock-fab` class. It stays inside the dock's `role="group"`.
  - `layer.ts` (a non-frozen file): import `OPEN_PALETTE_EVENT` from `../scripts/palette-events`; in the dock's `onAction`, replace the final `else reopen();` with `else document.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT));`; delete `reopen()` and the `lastDoneText` variable that only it needed (in `onAllDone` compute the done text as a local `const`, still passed to `dock.setDone`). The `done` to `collapsed` timing (`armUi('collapse')`) is unchanged. No control remains that only reopens the done state.
  - Do not edit `scheduler.ts`, `clock.ts`, `triggers.ts`, `focus-rule.ts`, `resize.ts`, `keys.ts`, `controls-timing.ts`, `main.ts` or `api.ts`.
- **MIRROR**: `src/components/build/CommandDock.ts:36-45` (per-state visible actions) and `src/runtime/layer.ts:90-99` (the dock `onAction` dispatch).
- **VALIDATE**:
  ```bash
  pnpm build && pnpm check:frozen && node --input-type=module -e "
  import http from 'node:http';
  import fs from 'node:fs';
  import path from 'node:path';
  import assert from 'node:assert/strict';
  import { chromium } from '@playwright/test';
  const root = path.resolve('dist');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(root, p);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end('not found'); return; }
    res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(4398, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  let failure = null;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto('http://127.0.0.1:4398/');
    await page.waitForFunction(() => document.getElementById('top').getAttribute('data-build-state') === 'building', null, { timeout: 20000 });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.keyboard.press('Shift+Escape');
    await page.waitForFunction(() => document.documentElement.getAttribute('data-build-status') === 'done', null, { timeout: 60000 });
    await page.waitForSelector('.sp-dock[data-state=\"collapsed\"]', { timeout: 20000 });
    assert.equal(await page.getAttribute('.sp-dock [data-dock-action=\"palette\"]', 'aria-label'), 'Open command palette');
    assert.equal(await page.locator('[data-dock-action=\"expand\"]').count(), 0);
    assert.equal(await page.evaluate(() => document.querySelector('.sp-dock-fab').closest('[role=\"group\"]') !== null), true);
    await page.click('.sp-dock [data-dock-action=\"palette\"]');
    await page.waitForFunction(() => document.getElementById('command-palette').open);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'palette-input');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.getElementById('command-palette').open), false);
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-dock-action')), 'palette');
    assert.ok(['done', 'skipped'].includes(await page.evaluate(() => document.getElementById('top').getAttribute('data-build-state'))));
  } catch (error) { failure = error; } finally { await browser.close(); }
  if (failure) console.error(failure); else console.log('PASS: the collapsed dock opens the palette');
  process.exit(failure ? 1 : 0);
  "
  ```
  Builds, confirms the nine frozen runtime files still match `b4271cb`, then runs the real build in Chromium (skip the hero, run all, wait for the dock to collapse): the collapsed button is named `Open command palette`, no `expand` action exists, it sits in the `role="group"`, clicking it opens the palette with the input focused, and `Esc` returns focus to that button without rebuilding anything. Needs Chromium installed.

## Validation Commands

Levels 1 to 3 as the project's real commands. Run `pnpm build` before Level 3. Honest expectations after this phase's intended change: the specs below pin the OLD behavior and are updated by the test pair through the lifecycle ledger (the Implementer never edits tests, R-X), so the commands exclude exactly those two stale assertions by name and nothing else; any other failure is a real defect to fix in production code.

- Stale and excluded: `tests/e2e/controls-done-replay.spec.ts` test "a finished 1x build shows the complete state with Replay, collapses after about 4 s, reopens from the expand button and fills the footer without moving anything" (it clicks `[data-dock-action="expand"]` and expects the name `Show build status`) and `tests/unit/page-navigation.test.ts` test "has no command palette button, handlers, replay or contact form" (it asserts the nav has no `⌘` and no `palette`).

### Level 1 STATIC_ANALYSIS

```bash
set -euo pipefail
pnpm check
pnpm lint
pnpm format:check
pnpm check:tokens
```

### Level 2 UNIT_TESTS

```bash
set -euo pipefail
pnpm test -t '^(?!.*has no command palette button)'
```

`pnpm test` runs Vitest; the negative-lookahead name pattern skips only the stale nav assertion listed above. Every other unit test must pass.

### Level 3 INTEGRATION

```bash
set -euo pipefail
pnpm build
pnpm check:privacy
pnpm check:budgets
pnpm check:frozen
pnpm test:e2e --grep-invert "reopens from the expand button"
```

`pnpm check:budgets` exits non-zero above critical JS 20 KB, runtime + effects 18 KB, total JS 90 KB or CSS 25 KB gzip (Stage 4 end: 13.5, 12.8, 14.7 and 7.5 KB); `pnpm check:frozen` exits non-zero on any change to the nine frozen runtime files; `pnpm test:e2e` runs every Playwright and axe spec against the preview (the stale collapsed-dock test excluded by its title). Lighthouse (`pnpm lighthouse`) is measured by the CI `lighthouse` job.

## Acceptance Criteria

- **AC-A1 (PRD AC-1):** On `/`, a project page and the 404, `Ctrl/⌘ + K` and the nav `⌘K` button (and, on `/`, the collapsed `❯_`) open a modal `<dialog>` whose search input is focused with `role="combobox"`, `aria-expanded="true"` and `aria-controls` naming the listbox; `Esc` or a second `Ctrl/⌘ + K` closes it and returns focus to the opener; a section building when `Esc` is pressed keeps building; the browser's own `Ctrl + K` action is prevented.
- **AC-A2 (PRD AC-2):** The empty palette lists, in order, `Go to About`, `Go to Projects`, `Go to Stack`, `Go to Contact`, one `Open project: <name>` per project in grid order, `Run all`, `Replay the build`, `Speed: 1×`, `Speed: 2×`, `Speed: instant`, `Theme: Midnight`, `Theme: Daylight`, `Open GitHub`, `Open LinkedIn`; each runs as specified (`Go to` like the nav link and leaves the next `Tab` in the section; `Open project` as a plain navigation until Phase 3; `Run all`, `Replay the build` and `Speed` through `getControls()`, with `Speed` storing `sp-speed`; `Theme` setting `data-theme`, `color-scheme` and `sp-theme` and the toggle's state; the two links in the same tab); on a project page or the 404 the build commands are absent and `Go to` navigates to `/#<section-id>`.
- **AC-A3 (PRD AC-3):** `↓` and `↑` move the active option one step and wrap, `aria-activedescendant` names it, it carries `aria-selected="true"` and is scrolled into view while DOM focus stays in the input; `Enter` or a click runs the active option and closes the dialog; every command can be found and run with the keyboard alone.
- **AC-A4 (PRD AC-4):** Typing keeps only matching commands, ranked deterministically (a word-start match before a scattered match, ties in the AC-A2 order) with the first active: `rel` gives `Open project: relay` first, `proj` gives `Go to Projects` first, `dayl` gives `Theme: Daylight` first, `xyz` gives no options and the text `No commands match "xyz"`; a polite live region announces the result count after typing pauses; with the real command list every section and project is the first result for a query of at most three letters.
- **AC-A5 (PRD AC-5):** With JavaScript, every page shows a nav button labelled `Ctrl K` (`⌘K` on Apple platforms), named so the name contains the label (`Command palette (Ctrl K)`), with `aria-keyshortcuts`, at 1280x800 and 375x812 next to `☰`; the label is chosen before first paint so no layout shift is recorded; without JavaScript the button is not shown and the nav lays out without it.
- **AC-A6 (PRD AC-6):** On any page with JavaScript, `?` with focus outside a text field opens a modal dialog listing `Esc` skip the current section build, `Shift + Esc` build every remaining section, `Ctrl + K` (or `⌘ + K`) open the Command Palette and `?` show this list; `Esc` or its `Close` button closes it and returns focus; typing `?` in the palette's input types the character and does not open the dialog; `Esc` closing it does not skip a building section.
- **AC-A7 (PRD AC-7):** On `/` after the build, the collapsed dock's `❯_` button is named `Open command palette`, stays inside the dock's `role="group"` and opens the palette; no control remains that only reopens the done state.
- **AC-A8 (PRD AC-15, palette and shortcuts parts):** Both dialogs use only the documented tokens (`--bg-overlay` with the glass blur and its `prefers-reduced-transparency` fallback, `--radius-lg`, `--shadow-window`), report 0 axe violations (WCAG 2.0, 2.1 and 2.2 A/AA) in Midnight and Daylight at 1280x800 and 375x812 (palette empty, filtering and no results, and the shortcuts dialog open), record no layout-shift entry when opened or closed, move no page box, and leave `scrollWidth` equal to `clientWidth`.
- **AC-A9 (PRD AC-16, palette parts):** `pnpm check:budgets` stays within runtime + effects <= 18 KB, critical JS <= 20 KB, total JS <= 90 KB and CSS <= 25 KB gzip with the palette and shortcuts scripts included, `pnpm check:frozen` passes with no new bug-fix exception, and every Stage 2, 3 and 4 spec passes except the two assertions that pinned the old collapsed dock and the nav without a palette button, which the test pair updates to the new intended behavior and records in the test lifecycle ledger.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Existing specs pin the old collapsed `Show build status` button and the nav without a palette button, so they fail after this phase's intended change | H | M | The Implementer never edits tests (R-X). The test pair updates the two named assertions (and any other that pins the old behavior, for example a nav layout or box-count comparison between the JS and no-JavaScript page now that the nav has a button) after code review and records them in the lifecycle ledger; Level 2 and Level 3 exclude only the two named tests |
| `Esc` order between the runtime's capture-phase listener and the dialog's own close | L | M | `keys.ts` checks `dialog[open]` in the capture phase before the dialog closes (a plain `Esc` returns null); `shortcuts.ts` never prevents the native `Esc`; Task 4's smoke asserts the dialogs close with `Esc`, the test pair asserts no section is skipped |
| The critical JavaScript grows with the head attributes | L | L | A few hundred bytes against 6.5 KB of headroom; Task 2 builds and Level 3 runs `pnpm check:budgets` |
| `palette.ts` imports `getControls()` from `src/runtime/api.ts`, which the runtime entry also imports; if the bundler duplicated the module the palette would read a null registry | M | H | Task 4's smoke runs `Speed: 2×` through the palette and asserts `sp-speed` becomes `2`, which only works if the registry is the same instance the runtime registered; if it fails, hand the controls over a DOM event instead of an import (still no frozen-file change) |
| Chrome on Windows may swallow `Shift + Esc` | M | L | The palette's `Run all` is the keyboard path either way; the owner's real-browser check stays open (PRD Open Questions) |
| The Apple accessible name and `aria-keyshortcuts` are set when `palette.ts` runs, after first paint, while the visible `⌘K` label is chosen before first paint | L | L | Only the accessible name briefly differs on Apple platforms before the deferred module runs; nothing is laid out differently, so no layout shift; the label rule is a pure function the test pair covers |
| `::backdrop` and glass styles trip `pnpm check:tokens` or contrast in Daylight | L | M | Only `color-mix` over tokens and the documented tokens are used; Level 1 runs `pnpm check:tokens`; the test pair's axe matrix covers both themes |
| research-web was not dispatched for this plan (the PRD's Research Summary already records the combobox, view-transition and Cloudflare sources and the gaps) | L | L | Grounding is by direct reads of the committed code at the cited `file:line` anchors and the approved PRD; no external fact is asserted beyond the PRD |

## Notes

- **TDD routing (this plan, against the relay repo):** Current value of `tdd` in `docs/context/methodology.md`: **false**. Test-after ordering — when a test framework is declared, the test pair (test-writer/test-reviewer) authors and maintains the suite from the Acceptance Criteria above, after the Implementer + Code Review; with no framework declared, no tests are authored.
- **Test-file routing:** this phase's test-file creation and updates are routed through the `test-writer`/`test-reviewer` pair's lifecycle ledger (`/relay-write-test` → `/relay-test-write-review`), not authored by the Implementer — R-X is a blanket straight-fail on any test glob in the Implementer's diff. No task below and no `## Files to Change` row targets a test file, so this plan's `**VALIDATE**` commands exercise the change directly rather than invoking the test framework.
- **What the test pair authors (from the PRD ACs, not the Implementer):** Vitest for `rankCommands` with the real command list (every section and project first for at most three letters), `buildCommands` (order, build commands only when `home`), `isApplePlatform`, `isPaletteShortcut` and `isShortcutsKey`; Playwright for AC-A1 to AC-A8 with `page.clock` installed before navigation, the axe matrix with the palette open (empty, filtering, no results) and the shortcuts dialog open in both themes at 1280x800 and 375x812, the no-layout-shift check for the nav button and the dialogs, and the `Shift + Esc` close; the AC to spec mapping goes into `docs/context/testing.md`.
- **Updated specs to record in the ledger:** the controls-done-replay collapsed-dock test (now: collapsed button `palette` named `Open command palette`, opens the palette) and the page-navigation unit assertion that the nav has no palette button. Any `data-dock-action="expand"` or `Show build status` reference elsewhere in `tests/` follows the same treatment.
- **Choices left to the Implementer inside the constraints:** the shared signal from the dock to the palette is the DOM event `sp:open-palette` (chosen over a nanostores atom: no new store, no import from the runtime into `src/stores/`); the JavaScript-present head attribute is `data-has-js` (a new attribute, so the existing `data-js` that `theme-toggle.ts` sets and the nav's scrolled-transparency rule keep their timing). Run `pnpm exec prettier --write` on the touched files before Level 1.
- **Chromium for the smoke commands:** Tasks 4 and 5 start a throwaway Node static server over `dist/` and drive Chromium through `@playwright/test`; if the browser is missing run `pnpm exec playwright install chromium`. They create no files.
- **Environment note:** the feature worktree `.worktrees/stage-5-extras/` is cut from local `main` (eaee374); the stale unregistered `.worktrees/stage-4-sections-effects/` and `.playwright-mcp/` were ignored and are not referenced.

*Generated: 2026-11-27*
*Approved: 2026-11-27*
*Implemented: 2026-11-27*
*Status: IMPLEMENTED*

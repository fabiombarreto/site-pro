# Area: Navigation and interactions

Nav bar, Command Palette, shortcuts, project pages and the 404. Sources: docs/02-experience.md (Nav bar, Interactions, Other pages), docs/03-design-system.md.

## Business rules

| # | Rule |
|---|---|
| N1 | Nav: `fabiombarreto` (top of page), About · Projects · Stack · Contact, `⌘K`, theme toggle `◐`, GitHub. Transparent at the top, translucent with blur after scrolling |
| N2 | Scroll-spy highlights the link of the visible section: on `/`, the section crossing the middle line of the viewport gets `aria-current="true"`, in the desktop and `☰` links; none at the hero; only color and a transformed underline change (Stage 5 PRD) |
| N3 | A nav link to an unbuilt section scrolls there at once; the sections before it build in turbo, in order, then the target builds |
| N4 | The nav button reads `⌘K` on Apple platforms and `Ctrl K` elsewhere, chosen by the inline head script before first paint; its accessible name contains the label (`Command palette (Ctrl K)`); it shows at every width and is hidden without JavaScript (Stage 5 PRD) |
| N5 | Below 768 px the links move into a `☰` menu |
| N6 | Command Palette (`Ctrl/⌘ + K`, the nav button or the collapsed dock): `Go to <section>`, `Open project: <name>`, `Run all`, `Replay the build`, `Speed: 1× / 2× / instant`, `Theme: Midnight / Daylight`, `Open GitHub / LinkedIn`; fuzzy search. A native modal `<dialog>` on every page, rendered statically and driven by a small script; an accessible combobox; `No commands match "…"` when nothing matches. `Run all`, `Replay the build` and `Speed` exist only on `/`; `Go to <section>` does what the nav link does (N3) and leaves the next `Tab` in the section, and off `/` navigates to `/#<section>`; `Open project` takes the card path (N8); links open in the same tab (Stage 5 PRD) |
| N7 | Shortcuts: `Esc` skip, `Shift + Esc` run all, `Ctrl/⌘ + K` palette, `?` shortcut list. No `Ctrl + 1…5` (browsers use them) |
| N8 | Project card click opens the internal page `/projects/<slug>` (D5): the dock types `open("slug");` at the window pace (≤ 350 ms), then a native cross-document view transition grows the clicked card's cover and title into the page header (about 300 ms). No typing at `∞`, under reduced motion, on modifier or middle clicks or without JavaScript; no transition under reduced motion; a plain navigation where the API is missing (Stage 5 PRD) |
| N9 | Back from a project page returns to the grid at the same position, restored from the back/forward cache with nothing rebuilt |
| N10 | Cards carry a direct `repo ↗` shortcut; external links always carry `↗` |
| N11 | Card hover and focus: slight lift, accent border, small cover zoom; keyboard focus adds the focus ring |
| N12 | 404: an `error.log` window in the page register shows the `<h1>` `Page not found.`, `Error: ENOENT: no such file or directory, open '/typed-path'`, `Did you mean <suggestion>?` and `Go home`, complete without JavaScript (the path is filled as text by a script); with motion allowed, an `aria-hidden` line first types `open("/typed-path");`; no runtime runs on the 404; the window is the final state (Stage 5 PRD) |
| N13 | The footer keeps the build summary with Replay, `Source ↗` to the repository and the copyright line |
| N14 | Everything in the palette and shortcuts is fully usable by keyboard (Stage 5 exit) |
| N15 | The 404 suggestion is the closest `/projects/<slug>` (edit distance ≤ 2, or a real slug starting with the typed one, at least 3 characters), otherwise `/#projects`; case and a trailing slash are ignored, and the link text is the destination (Stage 5 PRD) |
| N16 | `?` opens a shortcuts dialog listing `Esc`, `Shift + Esc`, `Ctrl/⌘ + K` and `?`; it is ignored inside text fields; `Esc` or `Close` closes it and returns focus (Stage 5 PRD) |

## Out of scope for v1

Interactive dock prompt (`help`, `ls`, `open`, `theme`, `replay`, `contact`, easter eggs), planned for v1.1 (D7).

## Open Questions

- ~~How the 404 suggestion is computed (always `/projects`, or the closest known path) [INFERRED - VALIDATE].~~ Answered by the Stage 5 PRD (2026-11-26): the closest known route (N15); there is no `/projects` page.
- ~~Whether the view transition falls back to a plain navigation where the View Transitions API is missing [INFERRED - VALIDATE].~~ Answered by the Stage 5 PRD (2026-11-26): yes, a plain navigation (N8).
- ~~What `?` shows exactly (a dialog or a palette view) [INFERRED - VALIDATE].~~ Answered by the Stage 5 PRD (2026-11-26): its own dialog (N16).
- Whether `location.pathname` keeps the requested path under Cloudflare's `404-page` handling; checked with `wrangler dev` and on the preview in Stage 5 Phase 4. Still open after Phase 4: the local `wrangler` check did not run (wrangler is not installed), so it stays with the owner's preview check. Moved to Stage 6 at the Stage 5 approval (2026-12-01), since no Workers Builds preview exists yet; checked once the repository is connected and the site deploys.

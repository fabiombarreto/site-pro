# Decisions

Stable project decisions that the AI must not re-evaluate.
Updated by the Docs Updater after each approved implementation.
The full decision table, with options and status, is docs/07-roadmap-and-decisions.md; the D-numbers below match it.

---

## [2026-11-02] Presentation-only scope

**Context:** The site promotes the owner's work to the developer community, not to clients (docs/01-concept.md).
**Decision:** A static, presentation-only site: no login, accounts, backend, API, CMS or forms that post anywhere. Content lives in the repository as Markdown/JSON.
**Reason:** It is the current goal and is not expected to change soon; it keeps the site fast, cheap to host and fully static.
**Areas affected:** content, navigation, build

---

## [2026-11-02] D1 · English only

**Context:** The audience is the international developer community.
**Decision:** English for the site and every project artifact (docs, code, comments, commits, pull requests). Interface copy is centralized so another language could be added later.
**Reason:** Chosen by the owner in Stage 0.
**Areas affected:** content, all

---

## [2026-11-02] D2 · Astro + React + TypeScript

**Context:** A static site with a heavy animation layer and a small interactive surface.
**Decision:** Astro (SSG) with React components rendered to static HTML, a few hydrated islands, TypeScript strict. The animation runtime is plain TypeScript outside React and manipulates the DOM directly; nanostores share its state with the islands.
**Reason:** Complete HTML for SEO and no-JS visitors, minimal JS on the critical path, and no React re-render per typed character (docs/06-architecture.md).
**Areas affected:** build, navigation, visual-design

---

## [2026-11-02] D9 · Cloudflare hosting (amended 2026-11-05)

**Context:** Static hosting with previews.
**Decision:** Cloudflare Workers Static Assets, deployed by Workers Builds (Git integration): a preview deployment per pull request and production from `main`. No Cloudflare secret is stored in GitHub; branch protection on `main` makes the CI checks gate merges. Amended on 2026-11-05; the Stage 0 choice was Cloudflare Pages.
**Reason:** Chosen by the owner in Stage 0. Amended by the owner in the Stage 2 PRD (PRPs/prds/stage-2-foundation.prd.md): Cloudflare recommends Workers for new projects and puts new investment there, while Pages only gets maintenance, and the owner already runs a project on Workers.
**Areas affected:** all

---

## [2026-11-02] D11 · Claude Design, Figma as fallback

**Context:** Stage 1 needed a design system, screens and an animated prototype.
**Decision:** Claude Design holds the Design System, screens and prototype; Figma (with its MCP) is the fallback. The decisions are mirrored in `docs/`.
**Reason:** Chosen by the owner; documenting everything in `docs/` mitigates the tool's research-preview status.
**Areas affected:** visual-design

---

## [2026-11-02] D13 · Public repository, D16 · MIT license

**Context:** The site is also a showcase of how it was built.
**Decision:** The repository is public. Code is MIT; personal content (text, photo, images) is all rights reserved.
**Reason:** The build commands on screen must match the real public source (technical authenticity); personal content stays protected.
**Areas affected:** content, build

---

## [2026-11-02] D17 · Build windows concept (v2)

**Context:** The v1 concept put the whole site inside an IDE with TUI sections.
**Decision:** A typed command opens a build window that creates the section live; the window then disappears and leaves a modern, readable page.
**Reason:** The owner found the IDE layout too niche and hard to read for people outside development.
**Areas affected:** build, visual-design

---

## [2026-11-02] D3 · Midnight + blue

**Context:** Default theme and accent.
**Decision:** Midnight (dark) by default with accent `#2563eb`; Daylight (light) available from the nav.
**Reason:** Chosen by the owner in Stage 1.
**Areas affected:** visual-design

---

## [2026-11-02] D5 · Internal project pages

**Context:** What a project card click does.
**Decision:** An internal page `/projects/<slug>` with a card → header view transition; cards keep a direct `repo ↗` shortcut.
**Reason:** Chosen by the owner in Stage 1.
**Areas affected:** navigation, content

---

## [2026-11-02] D6 · Full build on every visit

**Context:** How revisits behave.
**Decision:** Every visit, reloads included, plays the full build; a visitor's saved `∞` speed is the only exception.
**Reason:** Chosen by the owner in Stage 1; Skip, Run all and speed keep it from being a burden.
**Areas affected:** build

---

## [2026-11-02] D7 · Interactive dock in v1.1

**Context:** Whether visitors can type commands.
**Decision:** Not in v1. In v1.1 the collapsed dock opens a prompt for the site's own commands.
**Reason:** Keeps v1 scope closed.
**Areas affected:** build, navigation

---

## [2026-11-02] D12 · Hero photo: ASCII → real photo

**Context:** How the hero photo appears.
**Decision:** The photo's build effect starts from an ASCII version generated at build time from the photo itself and dissolves into the real photo.
**Reason:** Chosen by the owner in Stage 1.
**Areas affected:** build, visual-design

---

## [2026-11-03] D4 · Essential sections only

**Context:** Which sections v1 ships.
**Decision:** Hero, About, Projects, Stack, Contact, plus project pages and the 404. Experience and Articles and talks are post-v1. No separate "How this site was built" page: the site-pro project page tells that story.
**Reason:** Confirmed by the owner on 2026-11-03.
**Areas affected:** content, navigation

---

## [2026-11-03] D8 · Multi-cursor agents in v1.1

**Context:** A tribute to the reference reel's agent swarm.
**Decision:** v1 builds one element at a time per window; 2–4 labeled agent cursors come in v1.1, desktop only.
**Reason:** Tested in the prototype; one element at a time reads more clearly. Retried later with the real content.
**Areas affected:** build

---

## [2026-11-03] D18 · Geist for the page

**Context:** Sans-serif family for the page register.
**Decision:** Geist for the page, JetBrains Mono for the build layer, both self-hosted.
**Reason:** Very legible, technical without being a code font, open license (OFL) and variable.
**Areas affected:** visual-design

---

## [2026-11-03] D19 · The dock at the bottom center

**Context:** Where the terminal goes after the boot.
**Decision:** The boot terminal folds into a pill dock at the bottom center that stays as the build HUD and holds Skip, speed and Replay.
**Reason:** It echoes the reel's HUD, keeps controls in one predictable place and never covers the reading area.
**Areas affected:** build, visual-design

---

## [2026-11-03] Only personal projects; privacy list

**Context:** Content sourced from the owner's private career profile.
**Decision:** Only personal projects appear. Never publish phone, email, compensation targets, city, relocation/visa policy, application or interview data, recruiter notes, past employers or client projects. Location is `Brazil (UTC-3)`.
**Reason:** The site is a short invitation, not a résumé; that data stays private (docs/09-content-draft.md).
**Areas affected:** content

---

## [2026-11-04] D20 · One continuous page

**Context:** The first screens read as separate, boxed sections.
**Decision:** One backdrop (glows across section boundaries + grain) behind the whole page; the hero is a banner with the giant name and a full-body cut-out photo running into About; staggered project covers carry continuity; the giant type returns in Contact; the dot grid lives only inside build windows.
**Reason:** Asked for by the owner after reviewing the first screens.
**Areas affected:** visual-design, build

---

## [2026-11-04] Stage 1 approved: look and rhythm

**Context:** Stage 1 exit criteria (docs/07-roadmap-and-decisions.md).
**Decision:** The look (screens + D20) and the rhythm (prototype v2, docs/04-animations.md timings) are approved; they are the reference for Stages 2–4.
**Reason:** Approved by the owner on 2026-11-04.
**Areas affected:** build, visual-design

---

## [2026-11-05] Stage 2 PRD approved: scope boundaries and methodology

**Context:** Stage 2 · Foundation needed its boundaries with Stages 3–5 settled (PRPs/prds/stage-2-foundation.prd.md).
**Decision:** Stage 2 ships a working theme toggle (Midnight by default, saved in `localStorage`, applied by an inline head script before first paint), a static HTML `popover` mobile menu that works without JavaScript, header-only project pages at `/projects/<slug>` (with a body only where the entry has one, such as relay's fork note) and a plain page-register 404. The nav's `⌘K` button, the footer's build summary and Replay, the `ENOENT` 404 window and the palette's theme command wait for their stages. The photo placeholder is a neutral 900 × 1600 silhouette drawn for the repository. Methodology: test-after (`tdd: false`) with Vitest and Playwright declared in docs/context/methodology.md.
**Reason:** Approved by the owner on 2026-11-05: a navigable site has no broken links or dead controls, both themes must be testable, and the scaffold phase cannot be test-first.
**Areas affected:** navigation, visual-design, content, build

---

## [2026-11-06] Stage 2 approved: the static page is the base for Stage 3

**Context:** Stage 2 exit criteria (docs/07-roadmap-and-decisions.md); merged in PR #1.
**Decision:** The static page (tokens, themes, nav, the five sections, project pages, the 404) and its CI gates are approved. Stage 3 adds the runtime on top without changing layout, content or accessibility, and keeps the Stage 2 section markup contract.
**Reason:** Approved by the owner on 2026-11-06 after checking the site.
**Areas affected:** build, visual-design, navigation, content

---

## [2026-11-08] Stage 3 PRD approved: runtime boundaries and rules

**Context:** Stage 3 · Runtime needed its boundary with Stage 4 and the behavior details prototype v2 left open (PRPs/prds/stage-3-runtime.prd.md).
**Decision:** Stage 3 ships the runtime, the effects catalog except `image-resolve`, and base build scripts for the five sections with prototype v2's commands and timings on the current content; Stage 4 adds `image-resolve` (the ASCII photo, covers resolving from blur), the real assets and per-section tuning. Build scripts are written as step sequences and compiled at build time into absolute 1× timelines in the sections' `data-*`. Turbo is ×5. Nav clicks and deep links go to the target at once while earlier sections catch up in turbo. The focus rule finishes the focused section and every one before it. Only a viewport width change counts as a resize. `Esc` with the mobile menu open only closes the menu; `Shift + Esc` stays and is checked on Chrome for Windows. Until the Stage 5 palette, the collapsed `❯_` dock reopens its done state. The footer build summary and Replay arrive in Stage 3, in a slot reserved in the static footer. The runtime runs only on `/` and stores only `sp-speed`. A head-script watchdog reveals the page if the runtime never starts. Build-layer components are TypeScript DOM factories, effects are driven by the runtime's clock, and E2E tests use Playwright's `page.clock`. Methodology stays test-after.
**Reason:** Approved by the owner on 2026-11-08: every behavior rule must be testable end to end in Stage 3, content never waits for the animation, and React and extra dependencies stay off the critical path.
**Areas affected:** build, navigation, visual-design

---

## [2026-11-08] Build layer clips horizontal overflow

**Context:** A selection box drawn at the 375 px viewport edge made `scrollWidth` 377 against `clientWidth` 375 during the hero build, so the page scrolled sideways.
**Decision:** The build layer's overlay roots clip the horizontal axis with `overflow-x: clip` and keep the vertical axis visible; fixed pieces such as the dock and boot terminal are unaffected; insetting individual handles was rejected.
**Reason:** Protects "the final layout never moves" for every present and future overlay piece; `clip` over `hidden` so the layer is not a scroll container and sticky window bars keep working; supported by the last two versions of every target browser.
**Areas affected:** build, visual-design

---

## [2026-11-08] Stage 3 Phase 4 controls and navigation

**Context:** After Phase 3 the build plays but the visitor cannot take over: no skip, no speed control, no replay, no keyboard rules. Phase 4 of the Stage 3 PRD assigns these controls and the behavior rules to the runtime.
**Decision:** The dock leaves the aria-hidden layer as a `role="group"` named "Site build" with real buttons, while its status text, log and hint stay aria-hidden and every other layer child is aria-hidden. The scheduler gains `skip`, `runAll`, `finishThrough` and a `queued n/5` status callback (the PRD assigns these to Phase 4; turbo and timing rules are unchanged). `Esc` skips only the active section and yields to an open popover or dialog; `Shift + Esc` runs all. A skip shows `✔ <Section> Section created. (<t>s)` for 1.5 s before the dock returns to idle. The scroll hint pulses after 4 s idle and a scroll restarts that count. The done state lasts 4 s, then collapses into `❯_`, and a reopened done state collapses again after 4 s. Replay and Play build always play the show at normal speed from the boot: when the dock is in a ready state (reduced motion or a saved ∞) they switch the speed to 1× and save it, and a Replay from a finished 1× or 2× build keeps that speed. The controls API lives in `src/runtime/api.ts`. The footer summary is filled by the runtime with the same seconds as the dock. A blocked `localStorage` is swallowed when saving the speed, as the theme toggle does. The `Shift + Esc` status is unverified until the owner checks real Chrome on Windows.
**Reason:** The PRD requires every behavior rule to hold and the controls to be keyboard and screen reader reachable; real buttons are the only accessible option, and a rebuildable show keeps Replay free of reset logic.
**Areas affected:** build, navigation, visual-design

---

## [2026-11-08] Footer slot reserves its width and the speed button name contains its glyph

**Context:** The Stage 3 Phase 4 test-after review found two defects: the footer build-summary slot moved boxes when it filled, up to 176.6 px, against PRD AC-4 and AC-17; and axe reported `label-content-name-mismatch` on the dock speed button, against AC-18, because its visible `1×`, `2×`, `∞` was not part of its name `Build speed: 1x. Switch to 2x`.
**Decision:** The footer slot takes the free width of the footer row so its box no longer depends on its content, with the same look as Stage 2 while empty. The three speed button names change to `Build speed: 1×. Switch to 2×`, `Build speed: 2×. Switch to instant` and `Build speed: ∞ (instant). Switch to 1×`, keeping the PRD AC-13 structure (state, then next state). This wording change is owner-visible and the glyphs are unchanged.
**Reason:** The final layout never moves; WCAG 2.5.3 Label in Name lets speech-input users say what they see; a fixed width would guess the summary length and fail on mobile; the PRD quotes the names as examples, so the structure is kept and only the characters change.
**Areas affected:** build, visual-design

---

## [2026-11-09] Stage 3 approved: the runtime is the base for Stage 4

**Context:** Stage 3 exit criteria (docs/07-roadmap-and-decisions.md): every scenario in docs/02-experience.md#behavior-rules covered by an E2E test; merged in PR #2.
**Decision:** The runtime (scheduler, boot terminal, dock, build windows, element effects except `image-resolve`, controls, deep links, the focus rule, reduced motion, the saved speed) and the base build scripts for the five sections are approved. Stage 4 builds on the Stage 3 base scripts, adding `image-resolve`, the real assets and per-section tuning, and the final layout still never moves. The `Shift + Esc` check on real Chrome for Windows stays open.
**Reason:** Approved by the owner on 2026-11-09, with all nine CI jobs passing on the merged branch.
**Areas affected:** build, navigation, visual-design, content

---

## [2026-11-10] Stage 4 PRD approved: final section builds, image-resolve and budgets

**Context:** Stage 4 · Sections and effects needed its scope settled on top of the Stage 3 runtime (PRPs/prds/stage-4-sections-effects.prd.md): the real assets were not in the repository, the base scripts missed their budgets (Projects ≈ 3.4 s against 2.5 s), and the dock showed `Reading <file>...` in every section.
**Decision:** Stage 4 ships with the placeholder photo and no covers; it builds the image pipeline (Astro `image()` fields, `astro:assets` + `sharp`, responsive AVIF/WebP, the photo eager with `fetchpriority="high"`, covers lazy) and the real files become a content-only swap re-checked by CI. A build-time ASCII version of the photo (about 48 columns, ramp `@%#*+=-:. `, transparent pixels as spaces) and a tiny blurred version of each cover are generated with the images and live only as build-layer data. `image-resolve` for the hero: select → skeleton → the ASCII fills the photo's box in the overlay and vanishes in a 4×4 Bayer order over 700 ms while the photo rises from a low, non-zero opacity; for covers: the inlined blurred version fades out in the overlay as the real cover appears, inside the card. No animated `mask-image` or `filter`. Budgets keep their values: the hero is final with its window gone ≤ 3.2 s from load, and every other section reaches its `✔ <Section> Section created.` line ≤ 2.5 s after its trigger; to fit, cards last about 300–350 ms with a 120 ms overlap (never more than two at once) and sections after the hero may open their window at Enter. Window commands and dock logs come from the content, with each build script declaring its dock log. In `src/runtime/`, the scheduler and controls (scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api) stay frozen except recorded bug fixes; the effects files, an optional `log` field through types.ts and compiler.ts, and layer.ts may change. Committed images carry no EXIF, XMP or GPS metadata. The unstyled → styled effect moves to v1.1 and `warn  Coffee level low` to the Stage 5 easter eggs. Project page bodies are drafted in docs/09-content-draft.md and approved by the owner before they reach the content files.
**Reason:** Approved by the owner on 2026-11-10: the launch is not blocked on content the owner provides later, the documented budgets and the one-element-at-a-time grammar behind D8 are kept, and effects stay on `opacity` and `clip-path` with no new browser dependency.
**Areas affected:** build, content, visual-design

---

## [2026-11-10] Stage 4 Phase 3 · Section tuning

**Context:** After Phases 1 and 2 the scripts still carried prototype v2 timings and placeholder text, and About, Projects, Stack and Contact missed the 2.5 s budget.
**Decision:** Sections after the hero open their window at Enter, and the dock keeps its log for 100 ms. `pop` staggers its children 90 ms apart. Cards last 300 ms with a 120 ms overlap and retimed phases (skeleton 150–190 ms, cover and title 190–270 ms, summary 210–285 ms, tags 240–300 ms). A build script may declare an optional dock `log`, carried through the compiler into the timeline. Every window command argument and dock log comes from the content, and the hero command types the photo's original file name, never the hashed one. The first card starts while the heading is still typing (a budget lever). The scheduler and the other frozen runtime files are untouched.
**Reason:** Meets the hero ≤ 3.2 s and other sections ≤ 2.5 s budgets with the levers the runtime already has, keeps one element at a time and never more than two cards at once (D8), and keeps commands authentic (B22). The rhythm is open to the owner's review on the preview.
**Areas affected:** build, content, visual-design

---

## [2026-11-10] Project page text approved

**Context:** Phase 4 of the Stage 4 PRD (project pages) waited on the owner's approval of the four project page bodies drafted in docs/09-content-draft.md, including three Praesto Sum sections the material did not cover.
**Decision:** The four bodies in docs/09-content-draft.md "Project pages" are approved and are copied as is into `src/content/projects/<slug>.md`. relay's "What I learned" states the audit finding as recorded in the relay repository (feedback passed along but read by no writer agent, so retries started from scratch). AI Track Record keeps its opening question, with two wording fixes. Praesto Sum's "Why one user", "Why Cloudflare Workers" and "Installing it" come from its public README and its ADR-0003 and ADR-0004. No number beyond the material is claimed.
**Reason:** Approved by the owner on 2026-11-10; every fact is traceable to an approved doc or the owner's public repositories, and the copy follows the writing rules in docs/09.
**Areas affected:** content

---

## [2026-11-10] Stage 4 Phase 5 quality gates

**Context:** Stage 4 targets needed enforcement in CI and a review path for what a machine cannot judge: Lighthouse asserted no LCP, nothing verified that the scheduler and controls files still match the Stage 3 merge, and the rhythm of the build is the owner's call.
**Decision:** (1) Lighthouse CI gains `largest-contentful-paint` with `maxNumericValue` 2500 and median aggregation over the existing 3 runs; no other threshold changes, and a miss goes to the owner as numbers, never as a relaxed threshold. (2) The scheduler diff check `scripts/check-frozen-runtime.mjs` (`pnpm check:frozen`) compares the nine frozen files (scheduler, clock, triggers, focus-rule, resize, keys, controls-timing, main, api) against `b4271cb`. It runs inside the existing `check` CI job with full history (`fetch-depth: 0`), so the job count stays nine and branch protection is unchanged; a git failure (unknown base, shallow clone) fails loudly. A bug-fix exception needs its own docs/decisions.md entry before its file is added to the script exception list. (3) The owner rhythm review is a human hand-off in docs/stage-4-rhythm-review.md and stays "awaiting owner review" until the owner approves on the preview.
**Reason:** Every Stage 4 target stays enforced by something that can fail, thresholds are not weakened to pass, and a human approval is never claimed by the pipeline.
**Areas affected:** build, visual-design

---

## [2026-11-22] Stage 4 approved: section builds, image-resolve and the rhythm

**Context:** Stage 4 exit criteria (docs/07-roadmap-and-decisions.md): every section with the effects from docs/04-animations.md, within its budget. Merged in PR #3, with the rhythm left to the owner in docs/stage-4-rhythm-review.md.
**Decision:** The five final section builds, `image-resolve`, the image pipeline and the project pages are approved. The rhythm is approved as is: the 300 ms cards, the first card overlapping the Projects heading, the 100 ms dock log, the stack group pops, `PHOTO_START_OPACITY` 0.12 and the ASCII color all keep their values. The photo start opacity and the ASCII color are checked again when the real photo replaces the placeholder. Adding a fifth project re-tunes Projects first, which has 30 ms of slack. Stage 5 · Extras is next.
**Reason:** Approved by the owner on 2026-11-22 after a review on the production build of `main`, because no Workers Builds preview was found on PR #3. Every section reaches its created line within budget: the hero at 2.64 s with its window gone at about 3.2 s, and the others at 2.38 to 2.46 s against 2.5 s. LCP is 1659 ms in Lighthouse CI against 2500 ms, and the LCP element is the ASCII overlay, not the photo. The numbers are in docs/stage-4-rhythm-review.md.
**Areas affected:** build, visual-design, content

---

## [2026-11-26] Stage 5 PRD approved: the Command Palette, shortcuts, transitions, the ENOENT 404 and the easter eggs

**Context:** Stage 5 · Extras needed its scope settled on top of the Stage 3 runtime and the Stage 4 sections (PRPs/prds/stage-5-extras.prd.md). The site had no `⌘K`, palette, `?` list or scroll-spy. The collapsed `❯_` only reopened the done state, a card click was a plain link, and the 404 was a bare heading. On Chrome for Windows, `Run all` had no guaranteed keyboard path. docs/06 planned the palette as a hydrated React island and the transition through Astro's view transitions, and the documented 404 suggestion `/projects` is not a page.
**Decision:**
- **Scope.** The whole of Stage 5 is in this PRD, with the easter eggs as the last phase, so they can move to v1.1 without touching the rest.
- **Command Palette.**
  - A native modal `<dialog>`, rendered as static HTML by a React component with no client directive, on every page. A bundled TypeScript module drives it, not a hydrated island (hydrating React would cost about 55 to 60 KB gzip).
  - An accessible combobox with `aria-activedescendant`, wrapping arrows, Enter to run, focus back to the opener, a `No commands match "…"` state and a polite result count. A built-in fuzzy matcher, no dependency.
  - Exactly the N6 commands. The build commands (`Run all`, `Replay the build`, `Speed`) appear only on `/`. `Go to <section>` does what the nav link does and leaves the next `Tab` in the section; off `/` it navigates to `/#<section>`. `Open project` shares the card path. GitHub and LinkedIn open in the same tab.
- **How the palette opens.**
  - It opens from `Ctrl/⌘ + K`, a new nav button and the collapsed `❯_`. The collapsed button is renamed `Open command palette` and no longer reopens the done state.
  - The nav button reads `⌘K` on Apple platforms and `Ctrl K` elsewhere. The inline head script chooses the label before first paint. The button appears at every width and is hidden without JavaScript.
  - `?` opens its own shortcuts dialog. The shortcut handlers live outside the frozen keys.ts, which already lets a plain `Esc` through to an open dialog.
- **Scroll-spy.** An IntersectionObserver with a middle-line root margin marks the visible section's nav link with `aria-current="true"`, on `/` only. Only color and a transformed underline change.
- **Card → project page.**
  - The dock first types `open("slug");` at the window pace (≤ 350 ms). It does not type at `∞`, under reduced motion, on modifier clicks or without JavaScript.
  - The page then opens with a native cross-document view transition (`@view-transition` under no-preference motion), not Astro's ClientRouter. Names are set in `pageswap` on the clicked card only, and the transition lasts about 300 ms.
  - Browsers without the API get a plain navigation. Back restores `/` from the back/forward cache with nothing rebuilt, and a reverse morph is optional.
- **The 404.**
  - It becomes an `error.log` window in the page register, complete without JavaScript: the `<h1>` `Page not found.`, `Error: ENOENT: no such file or directory, open '<path>'` (the path filled as text), a suggestion and `Go home`.
  - The suggestion is the closest `/projects/<slug>` (edit distance ≤ 2 or a prefix of at least 3 characters), otherwise `/#projects`.
  - A light `aria-hidden` line types `open("/path");` before the window opens. No runtime runs on the 404.
- **Easter eggs.**
  - B25 ships on desktop. The first window dot is clickable but never focusable, it skips the section once, and a decorative `warn  Window closed. Building anyway...` Toast shows above the dock for about 2.5 s.
  - `warn  Coffee level low` ships at 1 in 20 page loads, shown together with `Initializing application...`, so no boot timing changes. It never shows on Replay, Play build, reduced motion or `∞`.
- **Runtime boundary.** No frozen runtime file changes. The palette only reads `getControls()`.

**Reason:** Approved by the owner on 2026-11-26. The JavaScript budget stays almost untouched, the runtime stays home-only with no state carried across pages, the existing `Esc` yielding is reused, and every page keeps working without JavaScript. The palette's `Run all` covers a swallowed `Shift + Esc`.
**Areas affected:** navigation, build, content, visual-design

---

## [2026-12-01] Stage 5 approved: the Command Palette, scroll-spy, transitions, the ENOENT 404 and the easter eggs

**Context:** Stage 5 exit criteria (docs/07-roadmap-and-decisions.md): shortcuts and palette fully usable by keyboard. Merged in PR #4, which delivered the five phases of PRPs/prds/stage-5-extras.prd.md.
**Decision:** The Command Palette and the `?` shortcuts dialog, nav scroll-spy, the card → project page transition, the `ENOENT` 404 window and the two easter eggs (the first-dot close with its `warn` Toast and the 1-in-20 `Coffee level low` boot line) are approved as shipped. Two checks stay open for Stage 6, which brings cross-browser testing and the live site: Back restoring `/` from a real back/forward cache, and whether `location.pathname` keeps the requested path under Cloudflare's `404-page` handling (docs/domain/areas/navigation.md). Stage 6 · Polish and launch is next.
**Reason:** Approved by the owner on 2026-12-01 after checking the production build of `main` locally, because the repository is not yet connected to Workers Builds and PR #4 had no preview. All nine CI jobs passed on PR #4, Lighthouse included. On the final branch, 649 unit and 480 e2e tests passed, and the gzip budgets held: JavaScript total 19.3 of 90 KB, runtime 14.1 of 18 KB, critical 15.0 of 20 KB and CSS 8.1 of 25 KB. No frozen runtime file changed. The two open checks could not be run locally: the local Chromium never restored a page from the back/forward cache, so only a synthetic `pageshow` test covers the restore code, and Wrangler was not installed, so the Cloudflare 404 path was not checked.
**Areas affected:** navigation, build, content, visual-design

---

<!-- Template for future entries:

## [YYYY-MM-DD] Title of the decision

**Context:** Why this decision was needed.
**Decision:** What was decided.
**Reason:** Why this option was chosen over alternatives.
**Areas affected:** [list domain areas]

-->

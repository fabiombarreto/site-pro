Status: approved by the owner on 2026-11-22

# Stage 4 rhythm review (owner hand-off)

The autonomous pipeline cannot perform this review: it is a judgement of feel on the pull request preview. No box below is checked by the pipeline, and no measured value is filled in. The phase's success signal ("the owner approves the rhythm") is completed by the owner. The boxes below were checked on 2026-11-22 to record the owner's approval.

## How to run it

1. Open the pull request's Workers Builds preview.
2. Watch the build at 1x speed on desktop (1280x800) and on a phone (375x812), in both themes (Midnight and Daylight).
3. Compare it with prototype v2 and with docs/04-animations.md.
4. Record the numbers you measure in the pull request, not in this file's checklist.

## Budgets to eyeball

Figures below are compiled timelines of the committed content (`tests/unit/runtime-pacing.test.ts` and `src/sections/*.build.ts`).

| Section | Created at | Budget |
|---|---|---|
| Hero | 2650 ms from load (done at 3150 ms, window gone) | 3.2 s |
| About | about 2400 ms after its trigger | 2.5 s |
| Projects | about 2470 ms after its trigger | 2.5 s |
| Stack | about 2440 ms after its trigger | 2.5 s |
| Contact | about 2432 ms after its trigger | 2.5 s |

## Open items

- [x] 300 ms cards squeeze the skeleton to 40 ms and the cover resolve to 80 ms: is that readable? Accepted as is.
- [x] The first card starts while the Projects heading is still typing: is the overlap acceptable? Accepted as is.
- [x] The dock log is visible only about 100 ms: is it legible? Accepted as is (measured at 100 ms in every section).
- [x] Up to 4 stack groups pop at once: is the group pop distinct enough? Accepted as is.
- [x] Slack is thin: hero 50 ms and projects 30 ms. A fifth project would overrun the 2.5 s budget, so adding a project needs re-tuning. Accepted; adding a project re-tunes Projects first.
- [x] `PHOTO_START_OPACITY` (0.12) and the ASCII color need tuning on the preview with the placeholder, and again with the real photo. Accepted as is with the placeholder.
- [ ] Re-check `PHOTO_START_OPACITY` and the ASCII color when the real photo replaces the placeholder (content swap, docs/development.md).
- [x] LCP measured on the preview (a trace or Lighthouse) and reported as numbers in the pull request. Measured on 2026-11-22; numbers in the review record below.

## Levers

| What | Where |
|---|---|
| `CARD_MS`, `STAGGER_GAP_MS`, `DISSOLVE_MS`, `PHOTO_START_OPACITY` | `src/runtime/effect-timing.ts` |
| Step pitches and overlaps, minimum settle | `src/sections/pacing.ts` and `src/sections/*.build.ts` |
| ASCII color token | `src/styles/build-layer.css`, rule `.sp-ascii` (`color: var(--accent-fg)`, defined in `src/styles/tokens.css`) |

Any change re-runs the unit timing tests, `pnpm check:budgets` and `pnpm lighthouse`. No budget or Lighthouse threshold is relaxed to pass.

## Decision

Owner approval: approved on 2026-11-22. Every open item is accepted as is, with no tuning. Only the re-check with the real photo stays open.

### Review record (2026-11-22)

No Workers Builds preview was found on PR #3: its GitHub checks are the nine CI jobs only. The review ran on the production build of `main` at `bda5bcf`, served locally with `pnpm preview`. The files are the same, so the rhythm is the same. PR #3 is merged, so the numbers are recorded here instead of in the pull request.

| Measure | Value | Budget |
|---|---|---|
| Hero | created at 2.64 s; window gone about 3.2 s after navigation | 3.2 s |
| About | 2.38 s | 2.5 s |
| Projects | 2.46 s | 2.5 s |
| Stack | 2.43 s | 2.5 s |
| Contact | 2.42 s | 2.5 s |
| Dock log visible | 100 ms in every section | - |
| LCP, Lighthouse CI (median of 3 runs) | 1659 ms on `/`, 965 ms on `/projects/relay/`; performance score 0.99 to 1 | 2500 ms |
| LCP, real-time trace (Chromium, no throttling, 1280x800 and 375x812) | 1984 to 1988 ms; the LCP element is the ASCII overlay `pre.sp-ascii`, not the photo | 2500 ms |

Section times are the dock's `✔ <Section> Section created.` seconds at 1x. They match on desktop and phone.

Notes from the review:

- The scheduler advances at most 50 ms per frame (`MAX_FRAME_MS`), so a stalled frame makes real time run past the dock's seconds. On a cold browser start, the hero reached its created line about 4.4 s after navigation while the dock said 2.64 s. Warm runs showed no frame gap over 40 ms.
- With steps 100 ms apart, the window command line restarts before a command finishes typing. `stack.gr` is typed and cleared about 7 times, once per group. `projects.card(` restarts 3 times, and `hero.title("Fab` is cut. This was flagged in the review and accepted with the rest of the rhythm.

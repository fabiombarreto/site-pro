// PRPs/prds/stage-5-extras.prd.md AC-14 Coffee (phase 5 plan: AC-A3, AC-A4): with Math.random stubbed before load to a
// value below 0.05, the 1x boot shows `warn  Coffee level low` in the warn style together with `Initializing
// application...` and before `Opening hero.tsx...`, with the hero headline readable by 2.0 s and final by 3.2 s of clock
// time; at 0.05 or more it never appears; never on Replay, Play build, reduced motion or a saved infinity.
// The page has no test hook: every spec stubs Math.random in an init script. Boot lines appear at the hero's Enter
// (810 ms) and 100 ms later, so samples sit mid-slot (progress is rounded to 1 %, 31 ms of the hero, and a sampled
// moment is up to ~52 ms late and ~16 ms early). Playwright's clock lets real time pass, so the boot box is measured
// with offsetHeight and scrollHeight, never getBoundingClientRect.
import { expect, test, type Page } from '@playwright/test';
import {
  DESKTOP_VIEWPORT,
  sleep,
  snapshot,
  startClocked,
  useInstantBuild,
} from './support/runtime';
import { heroAt, startPaused } from './support/layer';
import { advanceTo, heroFrame } from './support/effects';
import { clickIn, dockInfo, frames, untilFrames } from './support/controls';
import {
  COFFEE_ROLL,
  NO_COFFEE_ROLL,
  bootBox,
  bootLogs,
  stubRandom,
} from './support/coffee';

test.use({ viewport: DESKTOP_VIEWPORT });

const INIT = 'Initializing application...';
const COFFEE = 'Coffee level low';
const OPENING = 'Opening hero.tsx...';

test('shows the warn Coffee line together with Initializing and before Opening, in a boot box that does not grow', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await stubRandom(page, COFFEE_ROLL);
  const duration = await startPaused(page);

  // Before the Enter no log is shown, so Coffee never leads.
  await heroAt(page, 700, duration);
  expect(await bootLogs(page)).toEqual([]);
  const before = await bootBox(page);
  expect(before).not.toBeNull();

  // After the Enter (810 ms) and before 910 ms: Initializing and Coffee appear together.
  await heroAt(page, 830, duration);
  const first = await bootLogs(page);
  expect(first).toHaveLength(2);
  expect(first[0]?.text).toContain(INIT);
  expect(first[0]?.level).toBe('info');
  expect(first[1]?.text).toContain(COFFEE);
  expect(first[1]?.level).toBe('warn');

  // 100 ms later Opening follows, after Coffee.
  await heroAt(page, 960, duration);
  const all = await bootLogs(page);
  expect(all.map((l) => l.text.trim())).toEqual([
    expect.stringContaining(INIT),
    expect.stringContaining(COFFEE),
    expect.stringContaining(OPENING),
  ]);
  expect(all[2]?.level).toBe('info');

  // The third line fits: the boot box keeps its height and holds its content without overflow.
  const after = await bootBox(page);
  expect(after?.height).toBe(before?.height);
  expect(after?.content ?? Infinity).toBeLessThanOrEqual(
    (after?.height ?? 0) + 1,
  );
  await expect(page.locator('.sp-boot')).toHaveAttribute('aria-hidden', 'true');
});

test('keeps the hero headline readable by 2.0 s with the Coffee line in the boot', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await stubRandom(page, COFFEE_ROLL);
  const duration = await startPaused(page);
  await advanceTo(page, 'top', duration, 1920);
  const f = await heroFrame(page);
  expect(f.title.fx).toBeNull();
  expect(f.title.clip).toBe('');
  expect(f.title.opacity).toBe('1');
  await expect(page.locator('h1')).toHaveText('Fabio Barreto.');
});

test('keeps the hero final within 3.2 s of clock time with the Coffee line in the boot', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await stubRandom(page, COFFEE_ROLL);
  const duration = await startPaused(page);
  const offset = (await snapshot(page)).progress * duration;
  const closing = await untilFrames(
    page,
    (b) => b.states[0] === 'closing',
    'hero closing',
  );
  const done = await untilFrames(
    page,
    (b) => b.states[0] === 'done',
    'hero done',
  );
  expect(offset + closing.t + done.t).toBeLessThanOrEqual(3200);
  await expect(page.locator('.sp-boot')).toHaveCount(0);
  await expect(page.locator('.sp-window')).toHaveCount(0);
});

for (const roll of [0.05, NO_COFFEE_ROLL, 0.9999]) {
  test(`never shows Coffee for a roll of ${roll}`, async ({ page }) => {
    test.setTimeout(120_000);
    await stubRandom(page, roll);
    const duration = await startPaused(page);
    await heroAt(page, 960, duration);
    const logs = await bootLogs(page);
    expect(logs.map((l) => l.text.trim())).toEqual([
      expect.stringContaining(INIT),
      expect.stringContaining(OPENING),
    ]);
    expect(logs.every((l) => l.level === 'info')).toBe(true);
    expect(await page.locator('body').textContent()).not.toContain(COFFEE);
  });
}

// Samples the boot logs every 50 ms of clock time for `ms` and returns every text seen.
async function watchBootLogs(
  page: Page,
  ms: number,
): Promise<{ seen: Set<string>; sawBoot: boolean }> {
  const seen = new Set<string>();
  let sawBoot = false;
  for (let t = 0; t < ms; t += 50) {
    await page.clock.runFor(50);
    await sleep(4);
    if ((await page.locator('.sp-boot').count()) > 0) sawBoot = true;
    for (const l of await bootLogs(page)) seen.add(l.text.trim());
  }
  return { seen, sawBoot };
}

test('never shows Coffee on Replay, even when the first boot rolled it', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await stubRandom(page, COFFEE_ROLL);
  const duration = await startPaused(page);
  await heroAt(page, 960, duration);
  expect((await bootLogs(page)).map((l) => l.text)).toContainEqual(
    expect.stringContaining(COFFEE),
  );

  await page.keyboard.press('Shift+Escape');
  await frames(page, 3);
  expect((await dockInfo(page)).state).toBe('done');
  await clickIn(page, '[data-dock-action="replay"]');

  const { seen, sawBoot } = await watchBootLogs(page, 1500);
  expect(sawBoot, 'the replayed hero shows its boot').toBe(true);
  expect([...seen].some((t) => t.includes(INIT))).toBe(true);
  expect([...seen].some((t) => t.includes(COFFEE))).toBe(false);
  expect(await page.locator('body').textContent()).not.toContain(COFFEE);
});

test('never shows Coffee on Play build after a saved infinity, and not on load', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await stubRandom(page, COFFEE_ROLL);
  await useInstantBuild(page);
  await startClocked(page);
  await page.clock.pauseAt(60000);
  await frames(page, 3);
  await expect(page.locator('.sp-boot')).toHaveCount(0);
  expect(await page.locator('body').textContent()).not.toContain(COFFEE);

  await clickIn(page, '[data-dock-action="play"]');
  const { seen, sawBoot } = await watchBootLogs(page, 1500);
  expect(sawBoot, 'Play build shows the boot').toBe(true);
  expect([...seen].some((t) => t.includes(COFFEE))).toBe(false);
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('never shows Coffee and builds no boot', async ({ page }) => {
    await stubRandom(page, COFFEE_ROLL);
    await page.goto('/', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-status',
      'done',
    );
    await expect(page.locator('.sp-boot')).toHaveCount(0);
    expect(await page.locator('body').textContent()).not.toContain(COFFEE);
  });
});

test('never shows Coffee on load with a saved infinity', async ({ page }) => {
  await stubRandom(page, COFFEE_ROLL);
  await useInstantBuild(page);
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute(
    'data-build-status',
    'done',
  );
  await expect(page.locator('.sp-boot')).toHaveCount(0);
  expect(await page.locator('body').textContent()).not.toContain(COFFEE);
});

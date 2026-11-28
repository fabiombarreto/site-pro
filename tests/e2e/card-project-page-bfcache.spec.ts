// PRPs/prds/stage-5-extras.prd.md AC-10 Back from the back/forward cache: Back restores `/` from the cache (pageshow
// with persisted true) at the same scroll position, every section still built, nothing built again, no build-layer
// piece left from the typed line, and a card click works again (phase 3 plan: AC-A5).
// Environment limit, measured on 2026-11-27 (Chrome 156 headless shell on Windows): Playwright's Chromium never
// restores a page from the back/forward cache, even with --disable-back-forward-cache dropped and BackForwardCache
// enabled (navigation notRestoredReasons: "masked"). So the contract is covered two ways:
//  1. a real Back, which asserts the full restore when the browser persists the page and otherwise asserts what is
//     observable on a reload (recorded as the annotation `bfcache-not-restored`);
//  2. the same restore driven by the pageshow event with persisted true on the live page that was caught mid-typing,
//     which exercises the page's own restore code on every browser, including this one.
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP_VIEWPORT } from './support/runtime';
import { dockInfo, readBuild } from './support/controls';
import {
  builtHome,
  cardPoint,
  inlineCardNames,
  openCall,
  recordSwap,
  typedLine,
} from './support/card-path';

test.use({
  viewport: DESKTOP_VIEWPORT,
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

const buildArtifacts = (page: Page): Promise<Record<string, number>> =>
  page.evaluate(() => {
    const count = (selector: string) =>
      document.querySelectorAll(selector).length;
    return {
      windows: count('.sp-window'),
      boot: count('.sp-boot'),
      outlines: count('.sp-outline'),
      effectMarkers: count('[data-build-fx], [data-build-fx-layer]'),
      layers: count('[data-build-layer]'),
    };
  });

const restoreEvent = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.dispatchEvent(
      new PageTransitionEvent('pageshow', { persisted: true }),
    );
  });

test('a pageshow with persisted true on the page left mid-typing restores the dock, clears the names and re-enables the card click', async ({
  page,
}) => {
  test.setTimeout(300_000);
  await builtHome(page);
  const point = await cardPoint(page, 'relay');
  expect(point.hit).toBe(true);
  const y = await page.evaluate(() => window.scrollY);
  const states = (await readBuild(page)).states;
  const dock = await dockInfo(page);
  const artifacts = await buildArtifacts(page);
  expect(artifacts.windows).toBe(0);
  expect(artifacts.boot).toBe(0);
  expect(artifacts.outlines).toBe(0);

  // Caught mid-typing: the dock shows part of the line and the page has not been left yet.
  await page.mouse.click(point.x, point.y);
  await page.clock.runFor(60);
  const partial = await typedLine(page);
  expect(partial.length).toBeGreaterThan(0);
  expect(partial.length).toBeLessThan(openCall('relay').length);
  // What the page sets on the clicked card while it is swapped out.
  await page.evaluate(() => {
    document
      .querySelector<HTMLElement>('.sp-card-cover')
      ?.style.setProperty('view-transition-name', 'project-cover');
  });
  expect(await inlineCardNames(page)).toEqual(['project-cover']);

  await restoreEvent(page);

  expect(await typedLine(page)).not.toContain('open(');
  expect(await dockInfo(page)).toEqual(dock);
  expect(await inlineCardNames(page)).toEqual([]);
  expect(
    Math.abs((await page.evaluate(() => window.scrollY)) - y),
  ).toBeLessThan(3);
  expect((await readBuild(page)).states).toEqual(states);

  // The interrupted typing does not carry on, and nothing is built or written into the dock afterwards.
  await page.clock.runFor(5000);
  expect(new URL(page.url()).pathname).toBe('/');
  expect((await readBuild(page)).states).toEqual(states);
  expect(await buildArtifacts(page)).toEqual(artifacts);
  expect(await dockInfo(page)).toEqual(dock);

  // A card click types and navigates again.
  const again = await cardPoint(page, 'relay');
  expect(again.hit).toBe(true);
  await page.mouse.click(again.x, again.y);
  await page.clock.runFor(60);
  const early = await typedLine(page);
  expect(early.length).toBeGreaterThan(0);
  expect(openCall('relay').startsWith(early)).toBe(true);
  await page.clock.runFor(400);
  await page.waitForURL(/\/projects\/relay\/?$/);
});

test('Back from a project page returns to / at the same scroll position and a card click works again', async ({
  page,
}, testInfo) => {
  test.setTimeout(300_000);
  await page.addInitScript(() => {
    const store = window as unknown as { __shows: boolean[] };
    store.__shows = [];
    window.addEventListener('pageshow', (event) => {
      store.__shows.push(event.persisted);
    });
  });
  await builtHome(page);
  await recordSwap(page);
  const point = await cardPoint(page, 'relay');
  expect(point.hit).toBe(true);
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeGreaterThan(300);
  const states = (await readBuild(page)).states;
  const dock = await dockInfo(page);

  await page.mouse.click(point.x, point.y);
  await page.clock.runFor(400);
  await page.waitForURL(/\/projects\/relay\/?$/);
  await page.goBack();
  await page.waitForURL((url) => url.pathname === '/');

  const shows = await page.evaluate(
    () => (window as unknown as { __shows: boolean[] }).__shows,
  );
  if (shows.at(-1) === true) {
    // Restored from the back/forward cache: the same document, nothing rebuilt, nothing of the typed line left.
    expect(shows).toEqual([false, true]);
    expect(
      Math.abs((await page.evaluate(() => window.scrollY)) - y),
    ).toBeLessThan(3);
    expect((await readBuild(page)).states).toEqual(states);
    expect(await dockInfo(page)).toEqual(dock);
    expect(await typedLine(page)).not.toContain('open(');
    expect(await inlineCardNames(page)).toEqual([]);
    await page.clock.runFor(5000);
    expect((await readBuild(page)).states).toEqual(states);
    expect(await dockInfo(page)).toEqual(dock);
    const again = await cardPoint(page, 'relay');
    await page.mouse.click(again.x, again.y);
    await page.clock.runFor(60);
    expect(await typedLine(page)).not.toBe('');
    await page.clock.runFor(400);
    await page.waitForURL(/\/projects\/relay\/?$/);
  } else {
    // This browser reloaded the page instead (see the header): a fresh home page, with no name left on any card.
    testInfo.annotations.push({
      type: 'bfcache-not-restored',
      description: 'Chromium did not restore / from the back/forward cache',
    });
    expect(shows).toEqual([false]);
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('.sp-card')).toHaveCount(4);
    expect(await inlineCardNames(page)).toEqual([]);
    expect(await typedLine(page)).not.toContain('open(');
  }
});

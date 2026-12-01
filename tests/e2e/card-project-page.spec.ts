// PRPs/prds/stage-5-extras.prd.md AC-9 Card to project page: the typed open("slug"); line at the window pace, then the
// project page; the cross-document view transition names; the instant paths (a saved infinity, reduced motion, a
// modifier or middle click, no JavaScript) and the palette's Open project taking the same path as a card click
// (phase 3 plan: AC-A1, AC-A2, AC-A3, AC-A4). Back from the back/forward cache is in card-project-page-bfcache.spec.ts.
// Fake clock conventions of docs/context/testing.md: page.clock before navigation, real pointer and key input through
// page.mouse and page.keyboard (they do not wait for animation frames), page controls through page.evaluate.
// The browser without cross-document view transitions is not exercised: it is the same plain navigation the saved
// infinity, reduced motion and no-JS cases below already assert, and Playwright's Chromium always has the API.
import { expect, test } from '@playwright/test';
import { DESKTOP_VIEWPORT, useInstantBuild } from './support/runtime';
import { dockInfo } from './support/controls';
import {
  builtHome,
  cardPoint,
  inlineCardNames,
  openCall,
  readSwap,
  recordSwap,
  typedLine,
} from './support/card-path';
import { dialogOpen } from './support/palette';

test.use({ viewport: DESKTOP_VIEWPORT });

const projectPath = (slug: string): RegExp =>
  new RegExp(`/projects/${slug}/?$`);

test.describe('a plain card click on the building page', () => {
  test('types open("relay"); at 12 ms per character on the runtime clock, then opens /projects/relay within 350 ms', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await builtHome(page);
    await recordSwap(page);
    const point = await cardPoint(page, 'relay');
    expect(point.hit).toBe(true);
    const line = openCall('relay');

    await page.mouse.click(point.x, point.y);
    expect((await dockInfo(page)).state).toBe('typing');
    expect(await typedLine(page)).toBe('');
    expect(new URL(page.url()).pathname).toBe('/');

    await page.clock.runFor(60);
    const early = await typedLine(page);
    expect(early.length).toBeGreaterThan(0);
    expect(early.length).toBeLessThan(line.length);
    expect(line.startsWith(early)).toBe(true);
    expect(new URL(page.url()).pathname).toBe('/');

    await page.clock.runFor(60);
    const later = await typedLine(page);
    expect(later.length).toBeGreaterThan(early.length);
    expect(later.length).toBeLessThan(line.length);
    expect(line.startsWith(later)).toBe(true);
    expect(new URL(page.url()).pathname).toBe('/');

    // 350 ms of clock time in all after the click: the whole line is typed and the page has been left.
    await page.clock.runFor(230);
    await page.waitForURL(projectPath('relay'));
    expect((await readSwap(page))?.dock).toBe(line);
  });

  test('types a longer slug in step and names only the clicked card for the view transition', async ({
    page,
  }) => {
    test.setTimeout(240_000);
    await builtHome(page);
    await recordSwap(page);
    const point = await cardPoint(page, 'ai-track-record');
    expect(point.hit).toBe(true);
    const line = openCall('ai-track-record');
    // 24 characters: 288 ms at 12 ms per character, inside the 350 ms cap.
    expect(line).toHaveLength(24);

    await page.mouse.click(point.x, point.y);
    await page.clock.runFor(100);
    const early = await typedLine(page);
    expect(early.length).toBeGreaterThan(0);
    expect(early.length).toBeLessThan(line.length);
    expect(line.startsWith(early)).toBe(true);

    await page.clock.runFor(250);
    await page.waitForURL(projectPath('ai-track-record'));

    const swap = await readSwap(page);
    expect(swap?.dock).toBe(line);
    // A view transition runs, and only the clicked card's cover and title carry the paired names.
    expect(swap?.transition).toBe(true);
    for (const card of swap?.names ?? []) {
      if (card.slug === 'ai-track-record') {
        expect(card.cover).toBe('project-cover');
        expect(card.title).toBe('project-title');
      } else {
        expect(card.cover, `cover of ${card.slug}`).toBe('none');
        expect(card.title, `title of ${card.slug}`).toBe('none');
      }
    }
    expect(swap?.names.filter((c) => c.cover !== 'none')).toHaveLength(1);

    // The project header carries the matching names, with the duration token at about 300 ms.
    const header = await page.evaluate(() => {
      const name = (selector: string): string | null => {
        const el = document.querySelector(selector);
        return el
          ? getComputedStyle(el).getPropertyValue('view-transition-name')
          : null;
      };
      return {
        cover: name('.sp-project-cover'),
        title: name('.sp-project-title'),
        // Chromium serializes 300ms as ".3s": read the token as a duration in milliseconds.
        duration: (() => {
          const probe = document.createElement('div');
          probe.style.transitionDuration = 'var(--page-transition-ms)';
          document.body.append(probe);
          const seconds = parseFloat(
            getComputedStyle(probe).transitionDuration,
          );
          probe.remove();
          return Math.round(seconds * 1000);
        })(),
      };
    });
    expect(header).toEqual({
      cover: 'project-cover',
      title: 'project-title',
      duration: 300,
    });
  });
});

test.describe('clicks the browser keeps', () => {
  test('a Ctrl click, a Shift click and a middle click open the page in a new tab and type nothing', async ({
    page,
    context,
  }) => {
    test.setTimeout(240_000);
    await builtHome(page);
    await recordSwap(page);
    const point = await cardPoint(page, 'relay');
    expect(point.hit).toBe(true);
    const before = await dockInfo(page);

    const gestures: { name: string; click: () => Promise<void> }[] = [
      {
        name: 'Ctrl',
        click: async () => {
          await page.keyboard.down('Control');
          await page.mouse.click(point.x, point.y);
          await page.keyboard.up('Control');
        },
      },
      {
        name: 'Shift',
        click: async () => {
          await page.keyboard.down('Shift');
          await page.mouse.click(point.x, point.y);
          await page.keyboard.up('Shift');
        },
      },
      {
        name: 'middle',
        click: () => page.mouse.click(point.x, point.y, { button: 'middle' }),
      },
    ];

    for (const gesture of gestures) {
      const opened = context.waitForEvent('page');
      await gesture.click();
      const tab = await opened;
      await tab.waitForURL(projectPath('relay'));
      await tab.close();

      await page.clock.runFor(500);
      expect(
        await typedLine(page),
        `${gesture.name}: typed line`,
      ).not.toContain('open(');
      expect(await dockInfo(page), `${gesture.name}: dock`).toEqual(before);
      expect(new URL(page.url()).pathname, `${gesture.name}: page`).toBe('/');
    }
    expect(await readSwap(page)).toBeNull();
  });
});

test.describe('the instant paths keep the plain link', () => {
  test('with a saved infinity no line is typed and the click goes straight to the project page', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-status',
      'done',
    );
    await recordSwap(page);
    const point = await cardPoint(page, 'relay');
    expect(point.hit).toBe(true);
    await page.mouse.click(point.x, point.y);
    await page.waitForURL(projectPath('relay'));
    const swap = await readSwap(page);
    expect(swap?.dock).not.toContain('open(');
    expect(swap?.dock).not.toBe('');
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('no line is typed, no view transition runs and no card carries a name', async ({
      page,
    }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute(
        'data-build-status',
        'done',
      );
      await recordSwap(page);
      const point = await cardPoint(page, 'relay');
      expect(point.hit).toBe(true);
      await page.mouse.click(point.x, point.y);
      await page.waitForURL(projectPath('relay'));
      const swap = await readSwap(page);
      expect(swap?.dock).not.toContain('open(');
      expect(swap?.transition).toBe(false);
      for (const card of swap?.names ?? []) {
        expect(card.cover, `cover of ${card.slug}`).toBe('none');
        expect(card.title, `title of ${card.slug}`).toBe('none');
      }
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the card link is a plain link to the project page', async ({
      page,
    }) => {
      await page.goto('/');
      const link = page.locator('a.sp-card-link[href="/projects/relay"]');
      await expect(link).toHaveCount(1);
      await link.click();
      await page.waitForURL(projectPath('relay'));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  });
});

test.describe('Open project in the palette', () => {
  test('on the building page it takes the card path: the typed line, then the project page in the same tab', async ({
    page,
    context,
  }) => {
    test.setTimeout(240_000);
    await builtHome(page);
    await recordSwap(page);
    const line = openCall('praesto-sum');

    await page.keyboard.press('Control+K');
    expect(await dialogOpen(page, 'command-palette')).toBe(true);
    await page.keyboard.type('praesto');
    await page.keyboard.press('Enter');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    expect((await dockInfo(page)).state).toBe('typing');
    expect(new URL(page.url()).pathname).toBe('/');

    await page.clock.runFor(80);
    const early = await typedLine(page);
    expect(early.length).toBeGreaterThan(0);
    expect(early.length).toBeLessThan(line.length);
    expect(line.startsWith(early)).toBe(true);

    await page.clock.runFor(400);
    await page.waitForURL(projectPath('praesto-sum'));
    expect(context.pages()).toHaveLength(1);
    const swap = await readSwap(page);
    expect(swap?.dock).toBe(line);
    expect(swap?.transition).toBe(true);
    expect(swap?.names.find((c) => c.slug === 'praesto-sum')?.title).toBe(
      'project-title',
    );
  });

  test('on a project page it navigates directly to the other project', async ({
    page,
    context,
  }) => {
    await page.goto('/projects/relay/');
    await page.keyboard.press('Control+K');
    await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
    await page.keyboard.type('praesto');
    await page.keyboard.press('Enter');
    await page.waitForURL(projectPath('praesto-sum'));
    expect(context.pages()).toHaveLength(1);
  });
});

test('a visit to / carries no inline view-transition name on any card', async ({
  page,
}) => {
  await useInstantBuild(page);
  await page.goto('/');
  await expect(page.locator('.sp-card')).toHaveCount(4);
  expect(await inlineCardNames(page)).toEqual([]);
});

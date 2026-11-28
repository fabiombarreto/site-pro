// PRPs/prds/stage-5-extras.prd.md AC-1 (Esc closes the palette without skipping the building section)
// PRPs/prds/stage-5-extras.prd.md AC-2 (Run all and Replay the build through the palette)
// PRPs/prds/stage-5-extras.prd.md AC-6 (Esc closing the shortcuts dialog does not skip; Shift + Esc runs all with a dialog open)
// PRPs/prds/stage-5-extras.prd.md AC-7 (the collapsed dock button opens the palette)
// Fake clock conventions of docs/context/testing.md: page.clock before navigation, element.click() inside
// page.evaluate for page controls, keys through page.keyboard.
import { expect, test } from '@playwright/test';
import { DESKTOP_VIEWPORT } from './support/runtime';
import { startPaused } from './support/layer';
import {
  dockInfo,
  frames,
  isFinal,
  readBuild,
  skipHero,
  untilFrames,
} from './support/controls';
import { dialogOpen } from './support/palette';

test.use({ viewport: DESKTOP_VIEWPORT });

async function heroBuilding(page: import('@playwright/test').Page) {
  await startPaused(page);
  await untilFrames(page, (b) => b.states[0] === 'building', 'hero building');
}

test('Esc closes the palette and the building section keeps building; the next Esc skips it', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await heroBuilding(page);
  await page.keyboard.press('Control+K');
  expect(await dialogOpen(page, 'command-palette')).toBe(true);
  await page.keyboard.press('Escape');
  await frames(page, 5);
  expect(await dialogOpen(page, 'command-palette')).toBe(false);
  expect((await readBuild(page)).states[0]).toBe('building');

  await page.keyboard.press('Escape');
  await frames(page, 2);
  expect((await readBuild(page)).states[0]).toBe('skipped');
});

test('Esc closing the shortcuts dialog does not skip the building section', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await heroBuilding(page);
  await page.keyboard.press('?');
  expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(true);
  await page.keyboard.press('Escape');
  await frames(page, 5);
  expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(false);
  expect((await readBuild(page)).states[0]).toBe('building');
});

test('Shift + Esc with the palette open runs every section and closes the dialog', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await heroBuilding(page);
  await page.keyboard.press('Control+K');
  expect(await dialogOpen(page, 'command-palette')).toBe(true);
  await page.keyboard.press('Shift+Escape');
  await untilFrames(page, (b) => b.states.every(isFinal), 'every section done');
  expect(await dialogOpen(page, 'command-palette')).toBe(false);
});

test('Run all from the palette leaves every section done', async ({ page }) => {
  test.setTimeout(150_000);
  await heroBuilding(page);
  await page.keyboard.press('Control+K');
  await page.keyboard.type('run all');
  await page.keyboard.press('Enter');
  expect(await dialogOpen(page, 'command-palette')).toBe(false);
  await untilFrames(page, (b) => b.states.every(isFinal), 'every section done');
  expect(await dockInfo(page).then((d) => d.text)).toMatch(
    /^✔ Build complete: 5 sections in /,
  );
});

test('Replay the build from the palette does what the footer replay does', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await startPaused(page);
  await skipHero(page);
  await page.keyboard.press('Shift+Escape');
  await frames(page, 2);
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));

  await page.keyboard.press('Control+K');
  await page.keyboard.type('replay');
  await page.keyboard.press('Enter');
  expect(await dialogOpen(page, 'command-palette')).toBe(false);
  await untilFrames(
    page,
    (b) => b.states[0] !== 'pending',
    'hero restarted',
    5000,
  );
  const r = await page.evaluate(() => ({
    y: window.scrollY,
    mode: document.documentElement.getAttribute('data-build-mode'),
    boot: document.querySelectorAll('.sp-boot').length,
  }));
  expect(r).toEqual({ y: 0, mode: 'pending', boot: 1 });
  expect((await readBuild(page)).states.slice(1)).toEqual([
    'pending',
    'pending',
    'pending',
    'pending',
  ]);
});

test('the Speed command sets the stored speed while a build runs', async ({
  page,
}) => {
  test.setTimeout(120_000);
  await heroBuilding(page);
  await page.keyboard.press('Control+K');
  await page.keyboard.type('speed: 2');
  await page.keyboard.press('Enter');
  await frames(page, 2);
  expect(await page.evaluate(() => localStorage.getItem('sp-speed'))).toBe('2');
  expect(
    await page.evaluate(() =>
      document.documentElement.getAttribute('data-build-speed'),
    ),
  ).toBe('2');
});

test('the collapsed dock button is named Open command palette, sits in the dock group and opens the palette', async ({
  page,
}) => {
  test.setTimeout(150_000);
  await startPaused(page);
  await skipHero(page);
  await page.keyboard.press('Shift+Escape');
  await frames(page, 2);
  await page.clock.runFor(6000);
  expect((await dockInfo(page)).state).toBe('collapsed');

  const info = await page.evaluate(() => {
    const button = document.querySelector<HTMLElement>(
      '.sp-dock [data-dock-action="palette"]',
    );
    return {
      name: button?.getAttribute('aria-label') ?? null,
      inGroup: button?.closest('[role="group"]') !== null,
      expand: document.querySelectorAll('[data-dock-action="expand"]').length,
    };
  });
  expect(info).toEqual({
    name: 'Open command palette',
    inGroup: true,
    expand: 0,
  });
  expect((await dockInfo(page)).shown).toEqual(['palette']);

  await page.evaluate(() =>
    document
      .querySelector<HTMLElement>('.sp-dock [data-dock-action="palette"]')
      ?.focus(),
  );
  await page.keyboard.press('Enter');
  expect(await dialogOpen(page, 'command-palette')).toBe(true);
  expect(await page.evaluate(() => document.activeElement?.id)).toBe(
    'palette-input',
  );
  await page.keyboard.press('Escape');
  expect(await dialogOpen(page, 'command-palette')).toBe(false);
  expect(
    await page.evaluate(() =>
      document.activeElement?.getAttribute('data-dock-action'),
    ),
  ).toBe('palette');
});

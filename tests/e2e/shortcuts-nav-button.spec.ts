// PRPs/prds/stage-5-extras.prd.md AC-5 The nav Ctrl K button (label, accessible name, platform, layout shift, no JavaScript)
// PRPs/prds/stage-5-extras.prd.md AC-6 The shortcuts dialog (? outside and inside text fields, Esc and Close, focus return)
import { expect, test, type Page } from '@playwright/test';
import { useInstantBuild } from './support/runtime';
import {
  dialogOpen,
  navButtonLabel,
  pretendApple,
  shiftTotal,
  trackLayoutShift,
} from './support/palette';

const VIEWPORTS = [
  { name: '1280x800', size: { width: 1280, height: 800 } },
  { name: '375x812', size: { width: 375, height: 812 } },
];

test.beforeEach(async ({ page }) => {
  await useInstantBuild(page);
});

test.describe('the nav button', () => {
  for (const viewport of VIEWPORTS) {
    test(`shows Ctrl K with a name that contains it and sits next to the menu button at ${viewport.name}`, async ({
      page,
    }) => {
      await trackLayoutShift(page);
      await page.setViewportSize(viewport.size);
      await page.goto('/');
      const button = page.locator('.sp-nav [data-palette-open]');
      await expect(button).toBeVisible();
      const label = await navButtonLabel(page);
      expect(label).toBe('Ctrl K');
      const name = await button.getAttribute('aria-label');
      expect(name).toBe('Command palette (Ctrl K)');
      expect(name).toContain(label);
      await expect(button).toHaveAttribute('aria-keyshortcuts', 'Control+K');

      const menu = page.locator('.sp-nav .sp-menu-toggle');
      if (viewport.size.width < 768) {
        await expect(menu).toBeVisible();
        const a = (await button.boundingBox())!;
        const b = (await menu.boundingBox())!;
        expect(a.x + a.width).toBeLessThanOrEqual(b.x + 0.5);
        expect(
          Math.abs(a.y + a.height / 2 - (b.y + b.height / 2)),
        ).toBeLessThan(12);
      }
      await page.waitForTimeout(500);
      expect(await shiftTotal(page)).toBeLessThanOrEqual(0.01);
    });
  }

  test('is on every page', async ({ page }) => {
    for (const path of ['/projects/relay/', '/nope']) {
      await page.goto(path);
      await expect(page.locator('.sp-nav [data-palette-open]')).toBeVisible();
    }
  });

  test('reads ⌘K on an Apple platform and Meta + K opens the palette', async ({
    page,
  }) => {
    await pretendApple(page);
    await trackLayoutShift(page);
    await page.goto('/');
    const button = page.locator('.sp-nav [data-palette-open]');
    await expect(button).toBeVisible();
    expect(await navButtonLabel(page)).toBe('⌘K');
    await expect(button).toHaveAttribute('aria-label', 'Command palette (⌘K)');
    await expect(button).toHaveAttribute('aria-keyshortcuts', 'Meta+K');
    await page.keyboard.press('Meta+K');
    await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
    await page.keyboard.press('Escape');
    await page.keyboard.press('?');
    await expect(page.locator('#shortcuts-dialog kbd:visible')).toContainText([
      'Esc',
      'Shift + Esc',
      '⌘ + K',
      '?',
    ]);
    expect(await shiftTotal(page)).toBeLessThanOrEqual(0.01);
  });

  test('is absent without JavaScript and the nav keeps its links', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-palette-open]')).toBeHidden();
    await expect(page.getByRole('button', { name: /palette/i })).toHaveCount(0);
    await expect(page.locator('.sp-nav-links').getByRole('link')).toHaveCount(
      4,
    );
    await context.close();
  });
});

const dialogText = (page: Page) =>
  page.locator('#shortcuts-dialog').innerText();

test.describe('the shortcuts dialog', () => {
  test('? lists the four shortcuts in a modal dialog', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('?');
    await expect.poll(() => dialogOpen(page, 'shortcuts-dialog')).toBe(true);
    expect(
      await page.evaluate(() =>
        document.getElementById('shortcuts-dialog')?.matches(':modal'),
      ),
    ).toBe(true);
    const text = await dialogText(page);
    expect(text).toContain('Skip the current section build');
    expect(text).toContain('Build every remaining section');
    expect(text).toContain('Open the Command Palette');
    expect(text).toContain('Show this list');
    await expect(page.locator('#shortcuts-dialog kbd:visible')).toHaveText([
      'Esc',
      'Shift + Esc',
      'Ctrl + K',
      '?',
    ]);
  });

  test('opens on a project page too', async ({ page }) => {
    await page.goto('/projects/relay/');
    await page.keyboard.press('?');
    await expect.poll(() => dialogOpen(page, 'shortcuts-dialog')).toBe(true);
  });

  test('Esc closes it and returns focus to the control that had it', async ({
    page,
  }) => {
    await page.goto('/');
    const about = page.locator('.sp-nav-links a[href="#about"]');
    await about.focus();
    await page.keyboard.press('?');
    await expect.poll(() => dialogOpen(page, 'shortcuts-dialog')).toBe(true);
    await page.keyboard.press('Escape');
    expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(false);
    await expect(about).toBeFocused();
  });

  test('the Close button closes it', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('?');
    await expect.poll(() => dialogOpen(page, 'shortcuts-dialog')).toBe(true);
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(false);
  });

  test('? typed in the palette input goes into the input and opens no dialog', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('Control+K');
    await expect.poll(() => dialogOpen(page, 'command-palette')).toBe(true);
    await page.keyboard.type('?');
    await expect(page.locator('#palette-input')).toHaveValue('?');
    expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(false);
    expect(await dialogOpen(page, 'command-palette')).toBe(true);
  });

  test('Ctrl + K does not open the palette over the shortcuts dialog', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('?');
    await expect.poll(() => dialogOpen(page, 'shortcuts-dialog')).toBe(true);
    await page.keyboard.press('Control+K');
    expect(await dialogOpen(page, 'command-palette')).toBe(false);
    expect(await dialogOpen(page, 'shortcuts-dialog')).toBe(true);
  });
});

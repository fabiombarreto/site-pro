// PRPs/prds/stage-5-extras.prd.md AC-15 Accessibility, layout and themes (the palette and shortcuts dialog parts):
// 0 axe violations with the palette open (empty, filtering, no results) and the shortcuts dialog open, in both themes at
// 1280x800 and 375x812; the documented tokens; no layout shift and no moved page box when a dialog opens or closes;
// no horizontal overflow (B26).
import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, PHONE } from './support/home';
import { useInstantBuild } from './support/runtime';
import { dialogOpen, shiftTotal, trackLayoutShift } from './support/palette';

const VIEWPORTS = [
  { name: '1280x800', size: { width: 1280, height: 800 } },
  { name: '375x812', size: PHONE },
];
const THEMES = ['midnight', 'daylight'] as const;

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await useInstantBuild(page);
      await page.addInitScript((value) => {
        if (value === 'daylight') localStorage.setItem('sp-theme', value);
      }, theme);
    });

    for (const viewport of VIEWPORTS) {
      test.describe(viewport.name, () => {
        test.beforeEach(async ({ page }) => {
          await page.setViewportSize(viewport.size);
          await page.goto('/');
          await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            theme,
          );
        });

        test('has no axe violations with the palette open and empty', async ({
          page,
        }) => {
          await page.keyboard.press('Control+K');
          await expect
            .poll(() => dialogOpen(page, 'command-palette'))
            .toBe(true);
          await expectNoAxeViolations(page);
        });

        test('has no axe violations while filtering', async ({ page }) => {
          await page.keyboard.press('Control+K');
          await page.keyboard.type('rel');
          await expectNoAxeViolations(page);
        });

        test('has no axe violations with no results', async ({ page }) => {
          await page.keyboard.press('Control+K');
          await page.keyboard.type('xyz');
          await expect(page.locator('.sp-palette-empty')).toBeVisible();
          await expectNoAxeViolations(page);
        });

        test('has no axe violations with the shortcuts dialog open', async ({
          page,
        }) => {
          await page.keyboard.press('?');
          await expect
            .poll(() => dialogOpen(page, 'shortcuts-dialog'))
            .toBe(true);
          await expectNoAxeViolations(page);
        });
      });
    }

    test('both dialogs use the documented tokens', async ({ page }) => {
      await page.goto('/');
      const result = await page.evaluate(() => {
        const probe = document.createElement('div');
        probe.style.cssText =
          'background:var(--bg-overlay);border-radius:var(--radius-lg);box-shadow:var(--shadow-window)';
        document.body.append(probe);
        const want = getComputedStyle(probe);
        const expected = {
          bg: want.backgroundColor,
          radius: want.borderRadius,
          shadow: want.boxShadow,
        };
        const actual = ['command-palette', 'shortcuts-dialog'].map((id) => {
          const s = getComputedStyle(document.getElementById(id) as Element);
          return {
            bg: s.backgroundColor,
            radius: s.borderRadius,
            shadow: s.boxShadow,
            blur: s.backdropFilter,
          };
        });
        probe.remove();
        return { expected, actual };
      });
      for (const dialog of result.actual) {
        expect(dialog.bg).toBe(result.expected.bg);
        expect(dialog.radius).toBe(result.expected.radius);
        expect(dialog.shadow).toBe(result.expected.shadow);
        expect(dialog.blur).toContain('blur');
      }
    });
  });
}

for (const viewport of VIEWPORTS) {
  test(`opening and closing either dialog shifts nothing at ${viewport.name}`, async ({
    page,
  }) => {
    await useInstantBuild(page);
    await trackLayoutShift(page);
    await page.setViewportSize(viewport.size);
    await page.goto('/');
    await page.waitForTimeout(300);

    const measure = () =>
      page.evaluate(() => ({
        boxes: [
          ...document.querySelectorAll('.sp-nav, main section, footer'),
        ].map((el) => {
          const r = el.getBoundingClientRect();
          return [r.x, r.y + window.scrollY, r.width, r.height];
        }),
        overflow:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        height: document.documentElement.scrollHeight,
      }));

    const before = await measure();
    expect(before.overflow).toBe(0);
    const shiftBefore = await shiftTotal(page);

    for (const [open, id] of [
      ['Control+K', 'command-palette'],
      ['?', 'shortcuts-dialog'],
    ] as const) {
      await page.keyboard.press(open);
      await expect.poll(() => dialogOpen(page, id)).toBe(true);
      const during = await measure();
      expect(during.height).toBe(before.height);
      expect(during.overflow).toBe(0);
      during.boxes.forEach((box, i) =>
        box.forEach((v, j) =>
          expect(v).toBeCloseTo((before.boxes[i] as number[])[j] as number, 0),
        ),
      );
      await page.keyboard.press('Escape');
      expect(await dialogOpen(page, id)).toBe(false);
      const after = await measure();
      expect(after).toEqual(before);
    }
    await page.waitForTimeout(300);
    expect(await shiftTotal(page)).toBeCloseTo(shiftBefore, 5);
  });
}

// PRPs/prds/stage-2-foundation.prd.md AC-5 Zero axe violations, project pages and 404 share (phase 6 plan: AC-A4)
// Each /projects/<slug> page and an unknown path, in both themes at 1280x800, 800x1024 and 375x812,
// and a project page at 375x812 with the mobile menu open. The 404 is measured once settled (stage-5-extras AC-15).
import { expect, test, type Page } from '@playwright/test';
import { expectNoAxeViolations, PHONE, PROJECTS, TABLET } from './support/home';

const VIEWPORTS = [
  { name: '1280x800', size: { width: 1280, height: 800 } },
  { name: '800x1024', size: TABLET },
  { name: '375x812', size: PHONE },
];

const THEMES = ['midnight', 'daylight'] as const;

const PATHS = [...PROJECTS.map((p) => `/projects/${p.slug}`), '/nope'];

// PRPs/prds/stage-5-extras.prd.md AC-11 and AC-15: with motion allowed the 404 window stays at opacity 0 until the
// aria-hidden typed line has finished, then opens with opacity and transform. AC-15's 0 violations describes the
// settled 404, so axe runs once the typed line is gone and the window is fully opaque (axe would otherwise measure
// blended colors mid-opening).
async function settleNotFound(page: Page): Promise<void> {
  await expect(page.locator('html')).toHaveAttribute('data-enoent-started', '');
  await expect(page.locator('.sp-enoent-cmd')).toHaveCount(0);
  await expect
    .poll(() =>
      page
        .locator('.sp-enoent-window')
        .evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe('1');
}

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => {
        if (value === 'daylight') localStorage.setItem('sp-theme', value);
      }, theme);
    });

    for (const path of PATHS) {
      for (const viewport of VIEWPORTS) {
        test(`has no axe violations on ${path} at ${viewport.name}`, async ({
          page,
        }) => {
          await page.setViewportSize(viewport.size);
          await page.goto(path);
          await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            theme,
          );
          if (path === '/nope') await settleNotFound(page);
          await expectNoAxeViolations(page);
        });
      }
    }

    test('has no axe violations on /projects/relay at 375x812 with the mobile menu open', async ({
      page,
    }) => {
      await page.setViewportSize(PHONE);
      await page.goto('/projects/relay');
      await page.getByRole('button', { name: 'Open the menu' }).click();
      await expect(page.locator('#mobile-menu')).toBeVisible();
      await expectNoAxeViolations(page);
    });
  });
}

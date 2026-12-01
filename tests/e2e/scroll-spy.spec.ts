// PRPs/prds/stage-5-extras.prd.md AC-8 Scroll-spy (phase 2 plan: AC-A1, AC-A2, AC-A3)
// Exactly one nav link (desktop and the menu) is active while About, Projects, Stack or Contact crosses the middle
// line of the viewport and none at the hero, in every build state including infinity and reduced motion; the nav
// boxes and the document height stay equal while the active link changes; without JavaScript no link is active;
// project pages load no scroll-spy and keep their nav markup.
import { expect, test, type Page } from '@playwright/test';
import { NAV_LINKS, PHONE } from './support/home';
import {
  DESKTOP_VIEWPORT,
  sleep,
  startClocked,
  useInstantBuild,
} from './support/runtime';

const SECTIONS = NAV_LINKS.map((l) => l.id);

interface LinkState {
  href: string | null;
  active: boolean;
  current: string | null;
}
interface SpyState {
  desktop: LinkState[];
  menu: LinkState[];
}

const readState = (page: Page): Promise<SpyState> =>
  page.evaluate(() => {
    const pick = (selector: string): LinkState[] =>
      [...document.querySelectorAll<HTMLAnchorElement>(selector)].map((a) => ({
        href: a.getAttribute('href'),
        active: a.classList.contains('is-active'),
        current: a.getAttribute('aria-current'),
      }));
    return {
      desktop: pick('.sp-nav-links a'),
      menu: pick('#mobile-menu a.sp-menu-link'),
    };
  });

// The ids of the links that are marked active; a link marked by only one of the two signals is reported as broken.
const markedIds = (links: LinkState[]): string[] =>
  links.flatMap((l) => {
    if (l.active !== (l.current === 'true')) return [`broken:${l.href}`];
    return l.active ? [String(l.href).replace('#', '')] : [];
  });

const expectedMarks = (id: string | null): string[] => (id ? [id] : []);

// Puts the middle line of the viewport inside the section (or at the very top for the hero).
async function scrollToMiddleOf(page: Page, id: string): Promise<void> {
  const crossing = await page.evaluate((i) => {
    const el = document.getElementById(i) as HTMLElement;
    const rect = el.getBoundingClientRect();
    const wanted = window.scrollY + rect.top + rect.height / 2;
    const top = Math.max(0, wanted - window.innerHeight / 2);
    window.scrollTo({ top, behavior: 'instant' });
    const after = el.getBoundingClientRect();
    const line = window.innerHeight / 2;
    return after.top <= line && after.bottom > line;
  }, id);
  expect(crossing, `${id} crosses the middle line after scrolling`).toBe(true);
}

// Lets the observer and a frame run (advancing the fake clock when one is installed) until the marks match.
async function settleOn(
  page: Page,
  id: string | null,
  clocked = false,
): Promise<void> {
  let last: SpyState | null = null;
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (clocked) await page.clock.runFor(100);
    await sleep(25);
    last = await readState(page);
    if (
      JSON.stringify(markedIds(last.desktop)) ===
        JSON.stringify(expectedMarks(id)) &&
      JSON.stringify(markedIds(last.menu)) === JSON.stringify(expectedMarks(id))
    ) {
      return;
    }
  }
  expect(markedIds(last?.desktop ?? [])).toEqual(expectedMarks(id));
  expect(markedIds(last?.menu ?? [])).toEqual(expectedMarks(id));
}

async function walkEverySection(page: Page, clocked = false): Promise<void> {
  await settleOn(page, null, clocked);
  for (const id of SECTIONS) {
    await scrollToMiddleOf(page, id);
    await settleOn(page, id, clocked);
  }
  // Back and forth: leaving a section hands the mark over, and the hero clears it.
  await scrollToMiddleOf(page, 'projects');
  await settleOn(page, 'projects', clocked);
  await scrollToMiddleOf(page, 'top');
  await settleOn(page, null, clocked);
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP_VIEWPORT });

  test('marks one link per section at the middle line and none at the hero, at infinity', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-status',
      'done',
    );
    await walkEverySection(page);
  });

  test('marks one link per section during a 1x build', async ({ page }) => {
    await startClocked(page);
    await page.clock.runFor(300);
    await walkEverySection(page, true);
  });

  test('marks the section links to the document in the menu and in the desktop nav together', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await scrollToMiddleOf(page, 'stack');
    await settleOn(page, 'stack');
    const state = await readState(page);
    expect(state.desktop.map((l) => l.href)).toEqual(
      SECTIONS.map((id) => `#${id}`),
    );
    expect(state.menu.map((l) => l.href)).toEqual(
      SECTIONS.map((id) => `#${id}`),
    );
    expect(state.desktop.filter((l) => l.active)).toHaveLength(1);
    expect(state.menu.filter((l) => l.active)).toHaveLength(1);
  });

  test('draws the underline only under the active link', async ({ page }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await scrollToMiddleOf(page, 'projects');
    await settleOn(page, 'projects');
    const scaleOf = (href: string): Promise<string> =>
      page
        .locator(`.sp-nav-links a[href="${href}"]`)
        .evaluate((a) => getComputedStyle(a, '::after').transform);
    await expect
      .poll(() => scaleOf('#projects'))
      .toBe('matrix(1, 0, 0, 1, 0, 0)');
    for (const other of ['#about', '#stack', '#contact']) {
      await expect.poll(() => scaleOf(other)).toBe('matrix(0, 0, 0, 1, 0, 0)');
    }
  });

  test('does not move any nav box, change a link style or change the document height while the active link changes', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-status',
      'done',
    );
    await page.waitForTimeout(300);

    const measure = () =>
      page.evaluate(() => {
        const boxes = [...document.querySelectorAll('.sp-nav, .sp-nav *')].map(
          (el) => {
            const r = el.getBoundingClientRect();
            return [r.x, r.y, r.width, r.height];
          },
        );
        const styles = [
          ...document.querySelectorAll('.sp-nav-links a, #mobile-menu a'),
        ].map((el) => {
          const s = getComputedStyle(el);
          return [
            s.fontWeight,
            s.fontSize,
            s.fontFamily,
            s.letterSpacing,
            s.paddingTop,
            s.paddingRight,
            s.paddingBottom,
            s.paddingLeft,
            s.borderTopWidth,
            s.borderBottomWidth,
            s.display,
            s.position,
          ].join('|');
        });
        return {
          boxes,
          styles,
          height: document.documentElement.scrollHeight,
        };
      });

    await scrollToMiddleOf(page, 'top');
    await settleOn(page, null);
    const baseline = await measure();

    for (const id of SECTIONS) {
      await scrollToMiddleOf(page, id);
      await settleOn(page, id);
      await page.waitForTimeout(250);
      const now = await measure();
      expect(now.height).toBe(baseline.height);
      expect(now.styles).toEqual(baseline.styles);
      expect(now.boxes).toHaveLength(baseline.boxes.length);
      now.boxes.forEach((box, i) =>
        box.forEach((v, j) =>
          expect(v).toBeCloseTo(
            (baseline.boxes[i] as number[])[j] as number,
            1,
          ),
        ),
      );
    }
  });

  test('never scrolls, focuses or rewrites the address by itself', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await scrollToMiddleOf(page, 'contact');
    await settleOn(page, 'contact');
    const before = await page.evaluate(() => ({
      y: window.scrollY,
      hash: location.hash,
      focus: document.activeElement?.tagName,
    }));
    await scrollToMiddleOf(page, 'about');
    await settleOn(page, 'about');
    const after = await page.evaluate(() => ({
      hash: location.hash,
      focus: document.activeElement?.tagName,
    }));
    expect(before.hash).toBe('');
    expect(after.hash).toBe('');
    expect(after.focus).toBe(before.focus);
  });
});

test.describe('reduced motion', () => {
  test.use({ viewport: DESKTOP_VIEWPORT, reducedMotion: 'reduce' });

  test('marks one link per section at the middle line and none at the hero', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-mode',
      'instant',
    );
    await walkEverySection(page);
  });
});

test.describe('phone viewport', () => {
  test.use({ viewport: PHONE });

  test('marks the active section in the menu links and none at the hero', async ({
    page,
  }) => {
    await useInstantBuild(page);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(
      'data-build-status',
      'done',
    );
    await settleOn(page, null);
    await scrollToMiddleOf(page, 'stack');
    await settleOn(page, 'stack');

    await page.getByRole('button', { name: 'Open the menu' }).click();
    const current = page.locator('#mobile-menu a[aria-current="true"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('href', '#stack');
    await expect(current).toHaveClass(/is-active/);
    await expect(
      page.locator('#mobile-menu a.sp-menu-link.is-active'),
    ).toHaveCount(1);
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ viewport: DESKTOP_VIEWPORT, javaScriptEnabled: false });

  test('marks no link active on the home page, even at the bottom', async ({
    page,
  }) => {
    await page.goto('/');
    await page.mouse.wheel(0, 100000);
    await page.waitForTimeout(200);
    await expect(page.locator('.sp-nav-links a')).toHaveCount(4);
    await expect(page.locator('.sp-nav .is-active')).toHaveCount(0);
    await expect(page.locator('.sp-nav [aria-current]')).toHaveCount(0);
  });
});

test.describe('project pages', () => {
  test.use({ viewport: DESKTOP_VIEWPORT });

  test('load no scroll-spy and keep their nav links unchanged while scrolling', async ({
    page,
  }) => {
    const bodies: Promise<string>[] = [];
    page.on('response', (response) => {
      if (/\.js(\?|$)/.test(response.url())) bodies.push(response.text());
    });
    await page.goto('/projects/relay/');
    await page.waitForLoadState('networkidle');
    const before = await page.evaluate(
      () => document.querySelector('.sp-nav-links')?.outerHTML ?? '',
    );
    expect(before).toContain('#about');
    await page.mouse.wheel(0, 100000);
    await page.waitForTimeout(300);
    const after = await page.evaluate(
      () => document.querySelector('.sp-nav-links')?.outerHTML ?? '',
    );
    expect(after).toBe(before);
    expect(after).not.toContain('is-active');
    expect(after).not.toContain('aria-current');
    const texts = await Promise.all(bodies);
    expect(texts.some((t) => t.includes('-50% 0px -50% 0px'))).toBe(false);
  });

  test('the home page does load it', async ({ page }) => {
    const bodies: Promise<string>[] = [];
    page.on('response', (response) => {
      if (/\.js(\?|$)/.test(response.url())) bodies.push(response.text());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const texts = await Promise.all(bodies);
    expect(texts.some((t) => t.includes('-50% 0px -50% 0px'))).toBe(true);
  });
});

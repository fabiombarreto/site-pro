// PRPs/prds/stage-5-extras.prd.md AC-13 Close the build window (B25): at 1280x800 a click on the first dot of a building
// window finishes the section within a frame with one skip and shows the decorative warn Toast above the dock for about
// 2.5 s; the dot never takes keyboard focus and the other two dots stay inert; at 375x812 the compact title bar has no
// dots and a tap on it still skips (phase 5 plan: AC-A1, AC-A2)
// Time is Playwright's page.clock: clicks on page controls are element.click() inside page.evaluate (locator clicks wait
// for animation frames), and the Toast lifetime is read in clock time. The Toast fades in over 150 ms and out over the
// last 250 ms, so axe and the box checks sample after the fade-in has settled.
import { expect, test, type Page } from '@playwright/test';
import { DESKTOP_VIEWPORT, sleep } from './support/runtime';
import { startPaused } from './support/layer';
import { expectNoAxeViolations } from './support/home';
import { freezeBuild } from './support/effects';
import { frames, isFinal, readBuild, untilFrames } from './support/controls';

const MESSAGE = 'Window closed. Building anyway...';
const HERO_WINDOW = '.sp-window[data-section="top"]';

const advance = async (page: Page, ms: number): Promise<void> => {
  await page.clock.runFor(ms);
  await sleep(5);
};

const clickDot = (page: Page, index: number): Promise<void> =>
  page.evaluate(
    ([selector, i]) => {
      const dot = document.querySelectorAll<HTMLElement>(`${selector} .sp-dot`)[
        i as number
      ];
      if (!dot) throw new Error(`missing dot ${i}`);
      dot.click();
    },
    [HERO_WINDOW, index] as const,
  );

async function openBuildingHero(page: Page): Promise<void> {
  await startPaused(page);
  await untilFrames(page, (b) => b.states[0] === 'building', 'hero building');
  await expect(page.locator(HERO_WINDOW)).toHaveCount(1);
}

test.describe('at 1280x800', () => {
  test.use({ viewport: DESKTOP_VIEWPORT });

  test('a click on the first dot finishes the section within a frame with one skip and shows the warn Toast above the dock', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);

    await clickDot(page, 0);
    await advance(page, 34);
    const build = await readBuild(page);
    expect(isFinal(build.states[0]), 'the hero is finished').toBe(true);
    expect(build.states[1], 'one skip, not two: About stays waiting').toBe(
      'pending',
    );
    await expect(page.locator(HERO_WINDOW)).toHaveCount(0);

    // Past the fade-in the Toast is fully shown.
    await advance(page, 250);
    const toast = await page.evaluate(() => {
      const el = document.querySelector('.sp-toast');
      const dock = document.querySelector('.sp-dock');
      if (!el || !dock) return null;
      const t = el.getBoundingClientRect();
      const d = dock.getBoundingClientRect();
      return {
        count: document.querySelectorAll('.sp-toast').length,
        text: (el.textContent ?? '').trim(),
        level: el.querySelector('.sp-log')?.getAttribute('data-level') ?? null,
        hidden: !!el.closest('[aria-hidden="true"]'),
        inLayer: !!el.closest('[data-build-layer]'),
        opacity: getComputedStyle(el).opacity,
        bottom: t.bottom,
        dockTop: d.top,
        gap: d.top - t.bottom,
      };
    });
    expect(toast, 'a Toast is on the page').not.toBeNull();
    expect(toast?.count).toBe(1);
    expect(toast?.text).toContain(MESSAGE);
    expect(toast?.level).toBe('warn');
    expect(toast?.hidden).toBe(true);
    expect(toast?.inLayer).toBe(true);
    expect(toast?.opacity).toBe('1');
    expect(toast?.bottom ?? Infinity).toBeLessThanOrEqual(
      (toast?.dockTop ?? 0) + 0.5,
    );
    // Just above the dock: a small gap, not somewhere else on the page.
    expect(toast?.gap ?? Infinity).toBeLessThanOrEqual(48);
  });

  test('the Toast is gone after about 2.5 s of clock time and not before about 2 s', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);
    await clickDot(page, 0);
    await advance(page, 34);
    await expect(page.locator('.sp-toast')).toHaveCount(1);

    await advance(page, 2000);
    await expect(page.locator('.sp-toast')).toHaveCount(1);

    await advance(page, 700);
    await expect(page.locator('.sp-toast')).toHaveCount(0);
  });

  test('the Toast adds nothing focusable or un-hidden to the build layer and Tab never lands on a dot or the Toast', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);
    await clickDot(page, 0);
    await advance(page, 300);
    await expect(page.locator('.sp-toast')).toHaveCount(1);

    const inv = await page.evaluate(() => {
      const root = document.querySelector('[data-build-layer]') as HTMLElement;
      const toast = root.querySelector('.sp-toast') as HTMLElement;
      return {
        focusable: toast.querySelectorAll(
          'a, button, input, select, textarea, [tabindex]',
        ).length,
        ownTabindex: toast.hasAttribute('tabindex'),
        unhidden: [...root.querySelectorAll('*')]
          .filter((e) => !e.closest('[aria-hidden="true"]'))
          .filter((e) => !e.closest('.sp-dock')).length,
        pointer: getComputedStyle(toast).pointerEvents,
      };
    });
    expect(inv.focusable).toBe(0);
    expect(inv.ownTabindex).toBe(false);
    expect(inv.unhidden).toBe(0);
    expect(inv.pointer).toBe('none');

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      const onDecoration = await page.evaluate(
        () =>
          !!document.activeElement?.closest('.sp-toast, .sp-window, .sp-boot'),
      );
      expect(
        onDecoration,
        `Tab stop ${i + 1} stays out of dots and Toast`,
      ).toBe(false);
    }
  });

  test('has no axe violations while the Toast is fully shown', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);
    await clickDot(page, 0);
    // Sample after the fade-in has settled (opacity 1), then freeze the build so axe sees that moment.
    await advance(page, 400);
    await expect(page.locator('.sp-toast')).toHaveCount(1);
    expect(
      await page.evaluate(
        () =>
          getComputedStyle(document.querySelector('.sp-toast') as Element)
            .opacity,
      ),
    ).toBe('1');
    await freezeBuild(page);
    await expectNoAxeViolations(page);
  });

  test('the first dot never takes keyboard focus and only it looks clickable', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);

    const dots = await page.evaluate((selector) => {
      const els = [
        ...document.querySelectorAll<HTMLElement>(`${selector} .sp-dot`),
      ];
      return els.map((el) => {
        el.focus();
        return {
          tag: el.tagName,
          hasTabindex: el.hasAttribute('tabindex'),
          focused: document.activeElement === el,
          role: el.getAttribute('role'),
          label: el.getAttribute('aria-label'),
          cursor: getComputedStyle(el).cursor,
        };
      });
    }, HERO_WINDOW);
    expect(dots).toHaveLength(3);
    for (const dot of dots) {
      expect(dot.tag).toBe('SPAN');
      expect(dot.hasTabindex).toBe(false);
      expect(dot.focused).toBe(false);
      expect(dot.role).toBeNull();
      expect(dot.label).toBeNull();
    }
    expect(dots[0]?.cursor).toBe('pointer');
    expect(dots[1]?.cursor).not.toBe('pointer');
    expect(dots[2]?.cursor).not.toBe('pointer');
  });

  for (const index of [1, 2]) {
    test(`a click on dot ${index + 1} shows no Toast`, async ({ page }) => {
      test.setTimeout(120_000);
      await openBuildingHero(page);
      await clickDot(page, index);
      await frames(page, 2);
      await advance(page, 300);
      await expect(page.locator('.sp-toast')).toHaveCount(0);
    });
  }
});

test.describe('at 375x812', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });

  test('the compact title bar has no dots and a tap on it still skips with no Toast', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await openBuildingHero(page);

    const bar = await page.evaluate((selector) => {
      const el = document.querySelector(`${selector} .sp-window-bar`);
      return {
        display: el ? getComputedStyle(el).display : 'missing',
        dotsShown: [...document.querySelectorAll(`${selector} .sp-dot`)].filter(
          (d) => d.getClientRects().length > 0,
        ).length,
      };
    }, HERO_WINDOW);
    expect(bar.display).toBe('none');
    expect(bar.dotsShown).toBe(0);

    // The compact bar is the command bar: bring it under the nav, then tap its middle.
    await page.evaluate(() =>
      window.scrollTo({ top: 150, behavior: 'instant' }),
    );
    await advance(page, 32);
    const tap = await page.evaluate((selector) => {
      const r = (
        document.querySelector(`${selector} .sp-window-cmd`) as Element
      ).getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, HERO_WINDOW);
    expect((await readBuild(page)).states[0]).not.toBe('skipped');

    await page.touchscreen.tap(tap.x, tap.y);
    await frames(page, 2);
    expect((await readBuild(page)).states[0]).toBe('skipped');
    await advance(page, 300);
    await expect(page.locator('.sp-toast')).toHaveCount(0);
  });
});

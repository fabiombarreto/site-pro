// PRPs/prds/stage-5-extras.prd.md AC-11 The ENOENT window, AC-12 The 404 suggestion (in the page) and AC-15 (the 404
// parts: the documented tokens and no horizontal overflow; axe on the settled 404 lives in subpages-axe.spec.ts)
// (phase 4 plan: AC-A1 to AC-A6)
// An unknown path is answered with 404 and an error.log window in the page register: complete without JavaScript, the
// path filled as text, an aria-hidden typed line then the window opening with motion allowed, nothing typed under
// reduced motion or a saved infinity, and the final box never moving.
import { expect, test, type Browser, type Page } from '@playwright/test';
import { PHONE } from './support/home';
import { shiftTotal, trackLayoutShift } from './support/palette';
import { sleep } from './support/runtime';

const DESKTOP = { width: 1280, height: 800 };
const ERROR_LINE = 'Error: ENOENT: no such file or directory';
const TYPED_LINE = 'open("/nope");';
const LONG_PATH = `/${'a'.repeat(120)}`;
// The URL of a path with markup. An encoded slash is avoided: `astro preview` answers 500 for %2F.
const MARKUP_PATH = '/%3Cb%3Ex%3C/b%3E';

const windowOpacity = (page: Page): Promise<string> =>
  page
    .locator('.sp-enoent-window')
    .evaluate((el) => getComputedStyle(el).opacity);

// Records whether the typed line was ever in the document, from before any page script runs.
async function watchTypedLine(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __cmdSeen: boolean };
    w.__cmdSeen = false;
    new MutationObserver(() => {
      if (document.querySelector('.sp-enoent-cmd')) w.__cmdSeen = true;
    }).observe(document, { childList: true, subtree: true });
  });
}

const typedLineSeen = (page: Page): Promise<boolean> =>
  page.evaluate(() => (window as unknown as { __cmdSeen: boolean }).__cmdSeen);

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

// The window's box on the page with JavaScript disabled: the reference every other box must equal.
async function noJavaScriptWindow(
  browser: Browser,
  baseURL: string | undefined,
  viewport: { width: number; height: number },
  path = '/nope',
): Promise<Box> {
  const context = await browser.newContext({
    baseURL,
    viewport,
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  const box = await page.locator('.sp-enoent-window').boundingBox();
  await context.close();
  if (!box) throw new Error('the no-JavaScript window has no box');
  return box;
}

test.describe('the window, with JavaScript, settled (reduced motion shows it at once)', () => {
  test.use({ viewport: DESKTOP, reducedMotion: 'reduce' });

  test('answers 404 with the error.log window, the ENOENT line with the path, the suggestion and Go home', async ({
    page,
  }) => {
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);

    const win = page.getByRole('main').locator('.sp-enoent-window');
    await expect(win).toBeVisible();
    await expect(win).toContainText('error.log');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Page not found.',
    );
    await expect(win.locator('.sp-enoent-line')).toHaveText(
      `${ERROR_LINE}, open '/nope'`,
    );
    await expect(win.locator('.sp-enoent-suggest-row')).toHaveText(
      'Did you mean /#projects?',
    );
    await expect(win.getByRole('link', { name: '/#projects' })).toHaveAttribute(
      'href',
      '/#projects',
    );
    await expect(win.getByRole('link', { name: 'Go home' })).toHaveAttribute(
      'href',
      '/',
    );
    await expect(win.locator('a[href="/"]')).toHaveCount(1);
  });

  test('shows a path with markup as text and never parses it', async ({
    page,
  }) => {
    const response = await page.goto(MARKUP_PATH);
    expect(response?.status()).toBe(404);
    await expect(page.locator('.sp-enoent-line')).toHaveText(
      `${ERROR_LINE}, open '/<b>x</b>'`,
    );
    await expect(page.locator('main b')).toHaveCount(0);
    await expect(page.locator('.sp-enoent-line *')).toHaveCount(1);
  });

  test('cuts a 120 character path with an ellipsis on one line whose height is reserved', async ({
    page,
    browser,
    baseURL,
  }) => {
    await page.goto('/nope');
    await expect(page.locator('.sp-enoent-line')).toContainText("open '/nope'");
    const short = await page.locator('.sp-enoent-line').boundingBox();
    const shortWindow = await page.locator('.sp-enoent-window').boundingBox();

    const response = await page.goto(LONG_PATH);
    expect(response?.status()).toBe(404);
    const line = page.locator('.sp-enoent-line');
    await expect(line).toContainText("open '/aaa");
    const text = (await line.textContent()) ?? '';
    const shown = /open '(.*)'$/.exec(text)?.[1] ?? '';
    expect(shown.startsWith('/aaa')).toBe(true);
    expect(shown.endsWith('…')).toBe(true);
    expect(Array.from(shown).length).toBeLessThan(LONG_PATH.length);

    const oneLine = await line.evaluate(
      (el) => el.scrollHeight <= el.clientHeight,
    );
    expect(oneLine).toBe(true);
    const long = await line.boundingBox();
    const longWindow = await page.locator('.sp-enoent-window').boundingBox();
    expect(long?.height).toBeCloseTo(short?.height ?? -1, 1);
    expect(longWindow?.height).toBeCloseTo(shortWindow?.height ?? -1, 1);
    expect(longWindow?.width).toBeCloseTo(shortWindow?.width ?? -1, 1);

    // The long path takes the same box as the no-JavaScript page.
    const reference = await noJavaScriptWindow(browser, baseURL, DESKTOP);
    expect(longWindow?.height).toBeCloseTo(reference.height, 0);
  });
});

test.describe('the suggestion in the page (AC-12)', () => {
  test.use({ viewport: DESKTOP, reducedMotion: 'reduce' });

  const CASES: [string, string][] = [
    ['/projects/rely', '/projects/relay'],
    ['/projects/rely/', '/projects/relay'],
    ['/projects/site', '/projects/site-pro'],
    ['/nope', '/#projects'],
    ['/projects/zzzzzz', '/#projects'],
    ['/about', '/#projects'],
  ];

  for (const [path, destination] of CASES) {
    test(`suggests ${destination} for ${path}, with the destination as the link text`, async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      const link = page.locator('.sp-enoent-suggest');
      await expect(link).toHaveText(destination);
      await expect(link).toHaveAttribute('href', destination);
      await expect(page.locator('.sp-enoent-suggest-row')).toHaveText(
        `Did you mean ${destination}?`,
      );
    });
  }

  test('leads to the project when the suggestion is followed', async ({
    page,
  }) => {
    await page.goto('/projects/rely');
    await expect(page.locator('.sp-enoent-suggest')).toHaveText(
      '/projects/relay',
    );
    await page.getByRole('link', { name: '/projects/relay' }).click();
    await expect(page).toHaveURL(/\/projects\/relay\/?$/);
  });
});

test.describe('without JavaScript', () => {
  test('the same window shows the ENOENT line without the path, the default suggestion and Go home', async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: DESKTOP,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);

    const win = page.getByRole('main').locator('.sp-enoent-window');
    await expect(win).toBeVisible();
    expect(await windowOpacity(page)).toBe('1');
    await expect(win).toContainText('error.log');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Page not found.',
    );
    await expect(win.locator('.sp-enoent-line')).toHaveText(ERROR_LINE);
    await expect(win.locator('.sp-enoent-suggest-row')).toHaveText(
      'Did you mean /#projects?',
    );
    await expect(win.getByRole('link', { name: '/#projects' })).toHaveAttribute(
      'href',
      '/#projects',
    );
    await expect(win.getByRole('link', { name: 'Go home' })).toHaveAttribute(
      'href',
      '/',
    );
    await context.close();
  });
});

test.describe('the typed line and the window opening, motion allowed', () => {
  test.use({ viewport: DESKTOP });

  test('types open("/nope"); at the dock pace, then opens the window with opacity and transform within 1.2 s', async ({
    page,
  }) => {
    // The clock is paused before the page loads: it runs in real time after install, which would type the line
    // (and a later jump forward would finish it) before the first sample.
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('/nope', { waitUntil: 'domcontentloaded' });
    // Hidden with opacity (the window is still laid out) until the line has been typed.
    expect(await windowOpacity(page)).toBe('0');

    const sample = () =>
      page.evaluate(() => {
        const win = document.querySelector('.sp-enoent-window') as HTMLElement;
        const cmd = document.querySelector('.sp-enoent-cmd');
        const style = getComputedStyle(win);
        const matrix = /^matrix\(([^,]+),/.exec(style.transform);
        return {
          cmd: cmd ? (cmd.textContent ?? '') : null,
          ariaHidden: cmd ? cmd.getAttribute('aria-hidden') : null,
          opacity: Number(style.opacity),
          scale:
            style.transform === 'none' ? 1 : matrix ? Number(matrix[1]) : -1,
          layout: [
            win.offsetLeft,
            win.offsetTop,
            win.offsetWidth,
            win.offsetHeight,
          ],
        };
      });

    const samples: (Awaited<ReturnType<typeof sample>> & { at: number })[] = [];
    for (let at = 16; at <= 1600; at += 16) {
      await page.clock.runFor(16);
      samples.push({ ...(await sample()), at });
    }

    // The typed line is aria-hidden and grows as a prefix of the command.
    const typed = samples.filter((s) => s.cmd !== null);
    expect(typed.length).toBeGreaterThan(0);
    for (const s of typed) {
      expect(s.ariaHidden).toBe('true');
      expect(TYPED_LINE.startsWith(s.cmd ?? '#')).toBe(true);
    }
    const lengths = typed.map((s) => (s.cmd ?? '').length);
    lengths.forEach((n, i) => {
      if (i > 0) expect(n).toBeGreaterThanOrEqual(lengths[i - 1] ?? 0);
    });
    expect(new Set(lengths).size).toBeGreaterThan(5);

    // At 12 ms per character the 14 characters take about 170 ms.
    const full = samples.findIndex((s) => s.cmd === TYPED_LINE);
    expect(full).toBeGreaterThanOrEqual(0);
    const fullAt = samples[full]?.at ?? 0;
    expect(fullAt).toBeGreaterThanOrEqual(150);
    expect(fullAt).toBeLessThanOrEqual(320);

    // The window stays closed until the whole line is typed, then opens with opacity and a scale below 1.
    for (const s of samples.slice(0, full + 1)) expect(s.opacity).toBe(0);
    const opening = samples.filter((s) => s.opacity > 0 && s.opacity < 1);
    expect(opening.length).toBeGreaterThan(3);
    for (const s of opening) {
      expect(s.scale).toBeGreaterThanOrEqual(0.95);
      expect(s.scale).toBeLessThanOrEqual(1);
      // Near the end the scale rounds to 1; while the window is still half open it is visibly below 1.
      if (s.opacity < 0.9) expect(s.scale).toBeLessThan(1);
    }
    const opacities = samples.map((s) => s.opacity);
    opacities.forEach((o, i) => {
      if (i > 0) expect(o).toBeGreaterThanOrEqual(opacities[i - 1] ?? 0);
    });

    // Typed and open within 1.2 s of clock time, and the line is gone.
    const open = samples.find((s) => s.opacity === 1 && s.cmd === null);
    expect(open).toBeDefined();
    expect(open?.at ?? Infinity).toBeLessThanOrEqual(1200);
    const last = samples[samples.length - 1];
    expect(last?.opacity).toBe(1);
    expect(last?.scale).toBe(1);
    expect(last?.cmd).toBeNull();

    // Only transform and opacity animate: the laid out box never moves.
    for (const s of samples) expect(s.layout).toEqual(last?.layout);
  });

  test('settles to the no-JavaScript box with no layout shift, no build runtime and no storage write', async ({
    page,
    browser,
    baseURL,
  }) => {
    const scripts: string[] = [];
    page.on('response', (r) => {
      if (/\.js(\?|$)/.test(r.url())) scripts.push(r.url());
    });
    await trackLayoutShift(page);
    await watchTypedLine(page);
    const response = await page.goto('/nope');
    expect(response?.status()).toBe(404);

    await expect(page.locator('html')).toHaveAttribute(
      'data-enoent-started',
      '',
    );
    await expect(page.locator('.sp-enoent-cmd')).toHaveCount(0);
    await expect.poll(() => windowOpacity(page)).toBe('1');
    await page.evaluate(() => document.fonts.ready);
    await sleep(300);
    expect(await typedLineSeen(page)).toBe(true);

    const box = await page.locator('.sp-enoent-window').boundingBox();
    const reference = await noJavaScriptWindow(browser, baseURL, DESKTOP);
    for (const key of ['x', 'y', 'width', 'height'] as const) {
      expect(
        Math.abs((box?.[key] ?? Infinity) - reference[key]),
        `window ${key}`,
      ).toBeLessThanOrEqual(0.5);
    }
    expect(await shiftTotal(page)).toBeLessThanOrEqual(0.01);

    // The home page's script bundle (the build runtime) is never requested, and nothing is stored.
    expect(
      scripts.filter((url) => /index\.astro_astro_type_script/.test(url)),
    ).toEqual([]);
    const state = await page.evaluate(() => ({
      buildAttributes: [
        'data-build-mode',
        'data-build-status',
        'data-build-speed',
      ].filter((name) => document.documentElement.hasAttribute(name)),
      buildLayer: document.querySelectorAll('.sp-boot, .sp-dock, .sp-window')
        .length,
      local: localStorage.length,
      session: sessionStorage.length,
    }));
    expect(state).toEqual({
      buildAttributes: [],
      buildLayer: 0,
      local: 0,
      session: 0,
    });
  });

  test('shows the window through the watchdog when its script never runs', async ({
    page,
  }) => {
    await page.route('**/_astro/404*.js', (route) => route.abort());
    await page.clock.install({ time: 0 });
    await page.goto('/nope', { waitUntil: 'domcontentloaded' });
    expect(await windowOpacity(page)).toBe('0');
    await page.clock.runFor(3500);
    expect(await windowOpacity(page)).toBe('1');
    await expect(page.locator('.sp-enoent-cmd')).toHaveCount(0);
  });
});

test.describe('the window is shown at once, with no typed line', () => {
  test.use({ viewport: DESKTOP });

  test('under reduced motion', async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL,
      viewport: DESKTOP,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await watchTypedLine(page);
    await page.goto('/nope', { waitUntil: 'domcontentloaded' });
    expect(await windowOpacity(page)).toBe('1');
    await expect(page.locator('.sp-enoent-line')).toContainText("open '/nope'");
    await sleep(800);
    expect(await windowOpacity(page)).toBe('1');
    expect(await typedLineSeen(page)).toBe(false);
    await expect(page.locator('.sp-enoent-cmd')).toHaveCount(0);
    await context.close();
  });

  test('with a saved infinity speed, which the page only reads', async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('sp-speed', 'inf'));
    await watchTypedLine(page);
    await page.goto('/nope', { waitUntil: 'domcontentloaded' });
    expect(await windowOpacity(page)).toBe('1');
    await expect(page.locator('.sp-enoent-line')).toContainText("open '/nope'");
    await sleep(800);
    expect(await windowOpacity(page)).toBe('1');
    expect(await typedLineSeen(page)).toBe(false);
    await expect(page.locator('.sp-enoent-cmd')).toHaveCount(0);
    expect(
      await page.evaluate(() => ({
        keys: Object.keys(localStorage),
        speed: localStorage.getItem('sp-speed'),
        session: sessionStorage.length,
      })),
    ).toEqual({ keys: ['sp-speed'], speed: 'inf', session: 0 });
  });
});

const VIEWPORTS = [
  { name: '1280x800', size: DESKTOP },
  { name: '375x812', size: PHONE },
];

for (const theme of ['midnight', 'daylight'] as const) {
  test.describe(`${theme} theme, settled 404 (AC-15)`, () => {
    test.use({ reducedMotion: 'reduce' });

    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => {
        if (value === 'daylight') localStorage.setItem('sp-theme', value);
      }, theme);
    });

    for (const viewport of VIEWPORTS) {
      for (const path of ['/nope', LONG_PATH]) {
        const label = path === '/nope' ? '/nope' : 'a 120 character path';
        test(`uses the documented tokens and no horizontal overflow for ${label} at ${viewport.name}`, async ({
          page,
        }) => {
          await page.setViewportSize(viewport.size);
          await page.goto(path);
          await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            theme,
          );
          await expect(page.locator('.sp-enoent-line')).toContainText(
            "open '/",
          );
          const result = await page.evaluate(() => {
            const probe = document.createElement('div');
            probe.style.cssText =
              'background:var(--bg-raised);border-radius:var(--radius-lg);box-shadow:var(--shadow-window)';
            document.body.append(probe);
            const want = getComputedStyle(probe);
            const expected = {
              bg: want.backgroundColor,
              radius: want.borderRadius,
              shadow: want.boxShadow,
            };
            const have = getComputedStyle(
              document.querySelector('.sp-enoent-window') as Element,
            );
            const actual = {
              bg: have.backgroundColor,
              radius: have.borderRadius,
              shadow: have.boxShadow,
            };
            probe.remove();
            return {
              expected,
              actual,
              overflow:
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth,
            };
          });
          expect(result.actual).toEqual(result.expected);
          expect(result.overflow).toBe(0);
        });
      }
    }
  });
}

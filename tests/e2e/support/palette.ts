// Shared helpers for the Command Palette and shortcuts specs (PRPs/prds/stage-5-extras.prd.md AC-1 to AC-7, AC-15).
import type { Page } from '@playwright/test';

export const PALETTE_LABELS_HOME = [
  'Go to About',
  'Go to Projects',
  'Go to Stack',
  'Go to Contact',
  'Open project: relay',
  'Open project: AI Track Record',
  'Open project: Praesto Sum',
  'Open project: site-pro',
  'Run all',
  'Replay the build',
  'Speed: 1×',
  'Speed: 2×',
  'Speed: instant',
  'Theme: Midnight',
  'Theme: Daylight',
  'Open GitHub',
  'Open LinkedIn',
];

export const BUILD_COMMAND_LABELS = [
  'Run all',
  'Replay the build',
  'Speed: 1×',
  'Speed: 2×',
  'Speed: instant',
];

export const dialogOpen = (page: Page, id: string): Promise<boolean> =>
  page.evaluate(
    (i) => (document.getElementById(i) as HTMLDialogElement).open,
    id,
  );

// The text the nav button shows: its spans that are rendered (the platform label that is hidden has display none).
export const navButtonLabel = (page: Page): Promise<string> =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '.sp-nav [data-palette-open] span',
      ),
    ]
      .filter((span) => getComputedStyle(span).display !== 'none')
      // The key label is generated content (attr(data-key) on a pseudo-element), so read what is rendered.
      .map((span) =>
        getComputedStyle(span, '::before').content.replace(/^["']|["']$/g, ''),
      )
      .join('')
      .trim(),
  );

export const optionLabels = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '#palette-listbox [role="option"]',
      ),
    ]
      .filter((o) => !o.hidden)
      .map((o) => o.querySelector('.sp-palette-label')?.textContent ?? ''),
  );

export const activeLabel = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const id = document
      .getElementById('palette-input')
      ?.getAttribute('aria-activedescendant');
    return id
      ? (document.getElementById(id)?.querySelector('.sp-palette-label')
          ?.textContent ?? null)
      : null;
  });

export const focusedId = (page: Page): Promise<string> =>
  page.evaluate(() => document.activeElement?.id ?? '');

// Accumulates layout-shift entries from the start of the document, readable with shiftTotal.
export async function trackLayoutShift(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const w = window as unknown as { __shift: number };
    w.__shift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        };
        if (!shift.hadRecentInput) w.__shift += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
}

export const shiftTotal = (page: Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { __shift: number }).__shift);

// Makes the page read as an Apple platform before any script runs.
export async function pretendApple(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgentData', { get: () => undefined });
    Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' });
  });
}

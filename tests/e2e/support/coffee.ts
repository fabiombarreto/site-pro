// Shared helpers for the Coffee easter egg (PRPs/prds/stage-5-extras.prd.md AC-14).
// The 1-in-20 roll is the only randomness in the boot log: a spec that needs a fixed boot stubs Math.random
// before any page script runs (an init script), because the page has no test hook by design.
import type { Page } from '@playwright/test';

// A roll that always selects the Coffee line (below 0.05).
export const COFFEE_ROLL = 0.01;
// A roll that never selects it (0.05 or more), for specs that need the plain two-line boot.
export const NO_COFFEE_ROLL = 0.5;

export async function stubRandom(page: Page, roll: number): Promise<void> {
  await page.addInitScript((value) => {
    Math.random = () => value;
  }, roll);
}

export interface BootLogEntry {
  level: string | null;
  text: string;
}

export const bootLogs = (page: Page): Promise<BootLogEntry[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll('.sp-boot .sp-log')].map((el) => ({
      level: el.getAttribute('data-level'),
      text: el.textContent ?? '',
    })),
  );

// The boot terminal's own box, measured without getBoundingClientRect so the fold transform (which may have
// started by about 1000 ms) cannot change the numbers.
export const bootBox = (
  page: Page,
): Promise<{ height: number; content: number } | null> =>
  page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.sp-boot');
    return el ? { height: el.offsetHeight, content: el.scrollHeight } : null;
  });

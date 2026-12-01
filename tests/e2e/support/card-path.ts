// Shared helpers for the card to project page specs (PRPs/prds/stage-5-extras.prd.md AC-9, AC-10).
// Builds on ./runtime, ./layer and ./controls: the clock is Playwright's page.clock, installed before navigation.
import type { Page } from '@playwright/test';
import { startPaused } from './layer';
import { isFinal, skipHero, untilFrames } from './controls';

export const SLUGS = ['relay', 'ai-track-record', 'praesto-sum', 'site-pro'];

// The typed line the dock shows for a slug.
export const openCall = (slug: string): string => `open("${slug}");`;

// Opens `/` on the paused fake clock and runs every section, so the final page is on screen with the dock settled
// (the collapsed dock after the done summary).
export async function builtHome(page: Page): Promise<void> {
  await startPaused(page);
  await skipHero(page);
  await page.keyboard.press('Shift+Escape');
  await untilFrames(page, (b) => b.states.every(isFinal), 'every section done');
  await page.clock.runFor(10_000);
}

// The dock's status text without the prompt, the cursor and the whitespace: what has been typed so far.
export const typedLine = (page: Page): Promise<string> =>
  page.evaluate(() =>
    (document.querySelector('.sp-dock-status')?.textContent ?? '').replace(
      /[❯█\s]/g,
      '',
    ),
  );

export interface CardPoint {
  x: number;
  y: number;
  hit: boolean;
}

// Scrolls the card's link into the middle of the viewport and returns where a real pointer reaches it.
export const cardPoint = (page: Page, slug: string): Promise<CardPoint> =>
  page.evaluate((s) => {
    const link = document.querySelector(
      `a.sp-card-link[href="/projects/${s}"]`,
    ) as HTMLElement;
    window.scrollTo({
      top: link.getBoundingClientRect().top + window.scrollY - 300,
      behavior: 'instant',
    });
    const r = link.getBoundingClientRect();
    const x = r.x + r.width / 2;
    const y = r.y + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    return { x, y, hit: !!hit && link.contains(hit) };
  }, slug);

export interface Swap {
  dock: string;
  transition: boolean;
  names: { slug: string | null; cover: string; title: string }[];
}

// Records, at the moment the page is swapped out, what the dock shows, whether a view transition runs and which
// view-transition-name every card's cover and title carry. The listener is added after the page's own pageswap
// listener, so it sees the names that listener set. The record survives the navigation in sessionStorage.
export const recordSwap = (page: Page): Promise<void> =>
  page.evaluate(() => {
    window.addEventListener('pageswap', (raw) => {
      const event = raw as Event & { viewTransition?: unknown };
      const name = (el: Element | null): string =>
        el
          ? getComputedStyle(el).getPropertyValue('view-transition-name')
          : 'missing';
      const names = [...document.querySelectorAll('.sp-card')].map((card) => ({
        slug:
          card
            .querySelector('a.sp-card-link')
            ?.getAttribute('href')
            ?.replace('/projects/', '') ?? null,
        cover: name(card.querySelector('.sp-card-cover')),
        title: name(card.querySelector('.sp-card-title')),
      }));
      const swap = {
        dock: (
          document.querySelector('.sp-dock-status')?.textContent ?? ''
        ).replace(/[❯█\s]/g, ''),
        transition: !!event.viewTransition,
        names,
      };
      sessionStorage.setItem('sp-swap', JSON.stringify(swap));
    });
  });

export const readSwap = (page: Page): Promise<Swap | null> =>
  page.evaluate(() => {
    const raw = sessionStorage.getItem('sp-swap');
    return raw ? (JSON.parse(raw) as Swap) : null;
  });

// The inline view-transition-name of every card cover and title: empty means the card carries no name.
export const inlineCardNames = (page: Page): Promise<string[]> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.sp-card *')]
      .map((el) => el.style.getPropertyValue('view-transition-name'))
      .filter((v) => v !== ''),
  );

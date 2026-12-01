// PRPs/prds/stage-5-extras.prd.md AC-9 Card to project page (typed open("slug"); at the window pace, plain clicks only,
// the view transition styles) and AC-10 Back from the back/forward cache (nothing in src blocks the cache)
// (phase 3 plan: AC-A1, AC-A2, AC-A3, AC-A5)
// Pure contracts of the card path: the typing pace, which clicks count, which paths are project pages, and the
// stylesheet and source-level conditions of the transition and of the cache.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  isPlainPrimaryClick,
  openCallChars,
  openCallDuration,
} from '../../src/runtime/layer-timing';
import { projectSlugFromPath } from '../../src/scripts/project-path';
import { buildStrings } from '../../src/strings';

const root = process.cwd();
const read = (rel: string): string => readFileSync(resolve(root, rel), 'utf8');

describe('the typed open("slug"); command', () => {
  it('is the project slug in an open call', () => {
    expect(buildStrings.openCall('relay')).toBe('open("relay");');
    expect(buildStrings.openCall('ai-track-record')).toBe(
      'open("ai-track-record");',
    );
  });

  it('types at 12 ms per character, so open("relay"); takes 168 ms', () => {
    const length = buildStrings.openCall('relay').length;
    expect(openCallDuration(length)).toBe(168);
    expect(openCallDuration(1)).toBe(12);
  });

  it('never takes longer than 350 ms, however long the command is', () => {
    expect(openCallDuration(29)).toBe(348);
    expect(openCallDuration(30)).toBe(350);
    expect(openCallDuration(200)).toBe(350);
  });

  it('shows no character at the click and the whole command once the duration has passed', () => {
    const length = buildStrings.openCall('relay').length;
    expect(openCallChars(0, length)).toBe(0);
    expect(openCallChars(168, length)).toBe(length);
    expect(openCallChars(5000, length)).toBe(length);
    expect(openCallChars(-40, length)).toBe(0);
  });

  it('reveals characters in step with the clock, away from the character boundaries', () => {
    const length = 14;
    expect(openCallChars(6, length)).toBe(0);
    expect(openCallChars(18, length)).toBe(1);
    expect(openCallChars(84, length)).toBe(7);
    expect(openCallChars(167, length)).toBe(13);
  });

  it('spreads a capped command over the 350 ms, not the 12 ms pace', () => {
    expect(openCallChars(175, 40)).toBe(20);
    expect(openCallChars(349, 40)).toBe(39);
    expect(openCallChars(350, 40)).toBe(40);
  });
});

describe('which clicks the card path takes', () => {
  const plain = {
    button: 0,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
  };

  it('takes a primary click with no modifier key', () => {
    expect(isPlainPrimaryClick(plain)).toBe(true);
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'] as const)(
    'leaves a click with %s held to the browser',
    (key) => {
      expect(isPlainPrimaryClick({ ...plain, [key]: true })).toBe(false);
    },
  );

  it('leaves the middle and the secondary buttons to the browser', () => {
    expect(isPlainPrimaryClick({ ...plain, button: 1 })).toBe(false);
    expect(isPlainPrimaryClick({ ...plain, button: 2 })).toBe(false);
  });
});

describe('which paths are project pages', () => {
  it('reads the slug from /projects/<slug> with or without a trailing slash', () => {
    expect(projectSlugFromPath('/projects/relay')).toBe('relay');
    expect(projectSlugFromPath('/projects/relay/')).toBe('relay');
    expect(projectSlugFromPath('/projects/ai-track-record/')).toBe(
      'ai-track-record',
    );
  });

  it.each([
    '/',
    '/projects',
    '/projects/',
    '/projects/relay/extra',
    '/projects/Relay',
    '/projects/re lay',
    '/other/relay',
    '/#projects',
    '',
  ])('returns null for %j', (path) => {
    expect(projectSlugFromPath(path)).toBeNull();
  });
});

describe('the cross-document view transition styles', () => {
  const css = read('src/styles/page-transition.css');
  const tokens = read('src/styles/tokens.css');

  it('opts in to automatic navigation transitions only under no-preference motion', () => {
    const open = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    expect(open).toBeGreaterThanOrEqual(0);
    const optIn = css.indexOf('@view-transition');
    expect(optIn).toBeGreaterThan(open);
    expect(css).toMatch(/@view-transition\s*{\s*navigation:\s*auto;?\s*}/);
    expect(css.slice(0, open).trim()).toBe('');
  });

  it('takes the duration from a token of about 300 ms', () => {
    expect(css).toMatch(
      /::view-transition-group\(\*\)\s*{[^}]*animation-duration:\s*var\(--page-transition-ms\)/,
    );
    const ms = /--page-transition-ms:\s*(\d+)ms/.exec(tokens);
    expect(ms).not.toBeNull();
    const value = Number(ms?.[1]);
    expect(value).toBeGreaterThanOrEqual(250);
    expect(value).toBeLessThanOrEqual(350);
  });

  it('names the project header cover and title for the pairing with the clicked card', () => {
    expect(css).toMatch(
      /\.sp-project-cover\s*{\s*view-transition-name:\s*project-cover;?\s*}/,
    );
    expect(css).toMatch(
      /\.sp-project-title\s*{\s*view-transition-name:\s*project-title;?\s*}/,
    );
  });

  it('names no card statically, so only the clicked card can carry a name', () => {
    expect(css).not.toMatch(/\.sp-card/);
  });

  it('is imported by the home page and the project pages, and not by the shared layout', () => {
    expect(read('src/pages/index.astro')).toContain('page-transition.css');
    expect(read('src/pages/projects/[slug].astro')).toContain(
      'page-transition.css',
    );
    expect(read('src/layouts/Base.astro')).not.toContain('page-transition.css');
  });
});

describe('the back/forward cache stays available', () => {
  const sources = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? sources(path) : [path];
    });

  it('has no unload or beforeunload handler and no no-store header in src or the deploy config', () => {
    const files = [
      ...sources(resolve(root, 'src')),
      resolve(root, 'astro.config.mjs'),
      resolve(root, 'wrangler.jsonc'),
    ];
    const offenders = files.filter((file) =>
      /\bunload\b|beforeunload|no-store/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});

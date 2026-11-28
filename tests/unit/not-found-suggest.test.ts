// PRPs/prds/stage-5-extras.prd.md AC-12 The 404 suggestion (Vitest on the suggestion function with the real slugs)
// and AC-11 The ENOENT window (the path shown as text and cut, the typed line at the dock pace within 1.2 s)
// (phase 4 plan: AC-A2, AC-A3, AC-A5)
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  cutPath,
  decodePath,
  suggestFor,
} from '../../src/scripts/not-found-suggest';
import {
  TYPED_PATH_MAX,
  easeOut,
  openProgress,
  totalDuration,
  typeDuration,
  typedChars,
} from '../../src/scripts/not-found-timing';
import { buildStrings } from '../../src/strings';

const slugs = readdirSync(resolve(process.cwd(), 'src/content/projects'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.slice(0, -3));

describe('the real project slugs', () => {
  it('are the four committed projects', () => {
    expect([...slugs].sort()).toEqual([
      'ai-track-record',
      'praesto-sum',
      'relay',
      'site-pro',
    ]);
  });
});

describe('the 404 suggestion for /projects/ paths', () => {
  it('suggests /projects/relay for /projects/rely (edit distance 1)', () => {
    expect(suggestFor('/projects/rely', slugs)).toBe('/projects/relay');
  });

  it('suggests /projects/site-pro for /projects/site (a prefix of a real slug)', () => {
    expect(suggestFor('/projects/site', slugs)).toBe('/projects/site-pro');
  });

  it('suggests the real slug for any prefix of at least 3 characters', () => {
    expect(suggestFor('/projects/rel', slugs)).toBe('/projects/relay');
    expect(suggestFor('/projects/ai-', slugs)).toBe(
      '/projects/ai-track-record',
    );
    expect(suggestFor('/projects/praesto', slugs)).toBe(
      '/projects/praesto-sum',
    );
  });

  it('suggests the real slug at an edit distance of exactly 2', () => {
    // rey -> relay inserts two letters; rexy -> relay replaces one and inserts one.
    expect(suggestFor('/projects/rey', slugs)).toBe('/projects/relay');
    expect(suggestFor('/projects/rexy', slugs)).toBe('/projects/relay');
  });

  it('falls back to /#projects at an edit distance of 3 that is not a prefix', () => {
    expect(suggestFor('/projects/rxxy', slugs)).toBe('/#projects');
  });

  it('does not treat a prefix shorter than 3 characters as a match', () => {
    expect(suggestFor('/projects/re', slugs)).toBe('/#projects');
    expect(suggestFor('/projects/ai', slugs)).toBe('/#projects');
  });

  it('keeps an exact slug pointing at itself', () => {
    for (const slug of slugs) {
      expect(suggestFor(`/projects/${slug}`, slugs)).toBe(`/projects/${slug}`);
    }
  });

  it('ignores case', () => {
    expect(suggestFor('/Projects/RELY', slugs)).toBe('/projects/relay');
    expect(suggestFor('/PROJECTS/Site', slugs)).toBe('/projects/site-pro');
  });

  it('ignores a trailing slash', () => {
    expect(suggestFor('/projects/rely/', slugs)).toBe('/projects/relay');
    expect(suggestFor('/Projects/Rely/', slugs)).toBe('/projects/relay');
    expect(suggestFor('/projects/site/', slugs)).toBe('/projects/site-pro');
  });
});

describe('the 404 suggestion default', () => {
  it('is /#projects for /nope, /projects/zzzzzz and /about', () => {
    expect(suggestFor('/nope', slugs)).toBe('/#projects');
    expect(suggestFor('/projects/zzzzzz', slugs)).toBe('/#projects');
    expect(suggestFor('/about', slugs)).toBe('/#projects');
  });

  it('is /#projects for the root and for the bare /projects paths', () => {
    expect(suggestFor('/', slugs)).toBe('/#projects');
    expect(suggestFor('/projects', slugs)).toBe('/#projects');
    expect(suggestFor('/projects/', slugs)).toBe('/#projects');
  });

  it('is /#projects when there are no projects', () => {
    expect(suggestFor('/projects/rely', [])).toBe('/#projects');
  });

  it('only matches paths under /projects/, however close the rest is', () => {
    expect(suggestFor('/relay', slugs)).toBe('/#projects');
    expect(suggestFor('/blog/projects/rely', slugs)).toBe('/#projects');
  });
});

describe('the path shown on the ENOENT line', () => {
  it('decodes percent escapes so markup is shown as text', () => {
    expect(decodePath('/%3Cb%3Ex%3C/b%3E')).toBe('/<b>x</b>');
    expect(decodePath('/nope')).toBe('/nope');
  });

  it('keeps a malformed escape as it is instead of throwing', () => {
    expect(decodePath('/%E0%A4%A')).toBe('/%E0%A4%A');
  });

  it('leaves a path that fits untouched', () => {
    expect(cutPath('/nope', 80)).toBe('/nope');
    const exact = '/' + 'a'.repeat(79);
    expect(cutPath(exact, 80)).toBe(exact);
  });

  it('cuts a longer path to the limit with a trailing ellipsis', () => {
    const long = '/' + 'a'.repeat(120);
    const cut = cutPath(long, 80);
    expect(Array.from(cut)).toHaveLength(80);
    expect(cut.endsWith('…')).toBe(true);
    expect(long.startsWith(cut.slice(0, -1))).toBe(true);
  });

  it('counts characters, not UTF-16 units, so a pair is never split', () => {
    const cut = cutPath('😀'.repeat(10), 5);
    expect(Array.from(cut)).toEqual(['😀', '😀', '😀', '😀', '…']);
  });
});

describe('the typed open("/path"); line', () => {
  it('is the dock command around the path', () => {
    expect(buildStrings.openCall('/nope')).toBe('open("/nope");');
  });

  it('types at 12 ms per character, so open("/nope"); takes 168 ms', () => {
    const length = buildStrings.openCall('/nope').length;
    expect(typeDuration(length)).toBe(168);
    expect(typeDuration(1)).toBe(12);
  });

  it('never types for more than 350 ms', () => {
    expect(typeDuration(30)).toBe(350);
    expect(typeDuration(500)).toBe(350);
  });

  it('shows nothing at the start and the whole line once typed', () => {
    const length = buildStrings.openCall('/nope').length;
    expect(typedChars(0, length)).toBe(0);
    expect(typedChars(168, length)).toBe(length);
    expect(typedChars(5000, length)).toBe(length);
    expect(typedChars(-30, length)).toBe(0);
  });

  it('reveals characters in step with the clock, away from the boundaries', () => {
    const length = 14;
    expect(typedChars(30, length)).toBe(2);
    expect(typedChars(90, length)).toBe(7);
    expect(typedChars(150, length)).toBe(12);
  });

  it('keeps the window closed while the line types and opens it afterwards', () => {
    const length = buildStrings.openCall('/nope').length;
    expect(openProgress(0, length)).toBe(0);
    expect(openProgress(typeDuration(length) - 1, length)).toBe(0);
    expect(openProgress(totalDuration(length), length)).toBe(1);
    const mid = openProgress(totalDuration(length) - 100, length);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });

  it('opens monotonically from 0 to 1 and eases out', () => {
    const length = buildStrings.openCall('/nope').length;
    let last = 0;
    for (let t = 0; t <= totalDuration(length) + 50; t += 10) {
      const p = openProgress(t, length);
      expect(p).toBeGreaterThanOrEqual(last);
      last = p;
    }
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });

  it('finishes typing and opening within 1.2 s, for the shortest and the longest typed path', () => {
    const shortest = buildStrings.openCall('/').length;
    const longest = buildStrings.openCall(
      cutPath('/' + 'a'.repeat(120), TYPED_PATH_MAX),
    ).length;
    expect(totalDuration(shortest)).toBeLessThanOrEqual(1200);
    expect(totalDuration(longest)).toBeLessThanOrEqual(1200);
  });

  it('cuts a long path with an ellipsis in the typed line only', () => {
    const typed = buildStrings.openCall(
      cutPath('/' + 'a'.repeat(120), TYPED_PATH_MAX),
    );
    expect(typed.startsWith('open("/')).toBe(true);
    expect(typed.endsWith('…");')).toBe(true);
    expect(Array.from(typed).length).toBeLessThan(
      Array.from(buildStrings.openCall('/' + 'a'.repeat(120))).length,
    );
  });
});

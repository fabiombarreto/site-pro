// PRPs/prds/stage-5-extras.prd.md AC-8 Scroll-spy (phase 2 plan: AC-A2 the active style changes only color and a
// transform, AC-A3 the script ships on the home page only) and AC-16 (no frozen runtime file is imported or changed).
// Source-level contracts; the behavior itself is covered by tests/e2e/scroll-spy.spec.ts.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const read = (rel: string): string => readFileSync(resolve(root, rel), 'utf8');

const rules = (source: string): { selector: string; props: string[] }[] =>
  [
    ...source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/([^{}@]+)\{([^{}]*)\}/g),
  ].map((m) => ({
    selector: (m[1] as string).trim().replace(/\s+/g, ' '),
    props: (m[2] as string)
      .split(';')
      .map((d) => d.split(':')[0]?.trim() ?? '')
      .filter(Boolean),
  }));

const navCss = read('src/components/page/NavBar.css');

describe('the nav link active style', () => {
  const activeRules = rules(navCss).filter((r) => /is-active/.test(r.selector));

  it('has active rules for the link and its underline', () => {
    expect(activeRules.some((r) => r.selector.includes('::after'))).toBe(true);
    expect(
      activeRules.some((r) => r.selector.includes('.sp-nav-link.is-active')),
    ).toBe(true);
  });

  it('changes only color and a transform, never a box, weight or size', () => {
    for (const rule of activeRules) {
      const allowed = rule.selector.includes('::after')
        ? ['transform']
        : ['color'];
      for (const prop of rule.props) {
        expect(allowed, `${rule.selector} sets ${prop}`).toContain(prop);
      }
    }
  });

  it('keeps the underline always present and collapsed until a link is active', () => {
    const base = rules(navCss).find(
      (r) => r.selector === '.sp-nav-link::after',
    );
    expect(base, 'a base underline rule').toBeDefined();
    expect(base?.props).toContain('content');
    expect(base?.props).toContain('position');
    expect(navCss).toMatch(
      /\.sp-nav-link::after\s*\{[^}]*position:\s*absolute[^}]*transform:\s*scaleX\(0\)/,
    );
    expect(navCss).toMatch(
      /\.sp-nav-link\.is-active::after\s*\{\s*transform:\s*scaleX\(1\);?\s*\}/,
    );
  });
});

describe('the scroll-spy script', () => {
  const sourceFiles = (dir: string): string[] =>
    readdirSync(resolve(root, dir)).flatMap((name) => {
      const rel = join(dir, name);
      return statSync(resolve(root, rel)).isDirectory()
        ? sourceFiles(rel)
        : [rel];
    });
  const importers = sourceFiles('src').filter(
    (file) =>
      /\.(astro|ts|tsx)$/.test(file) &&
      /['"][^'"]*scroll-spy['"]/.test(read(file)),
  );

  it('is loaded by the home page only', () => {
    expect(importers.map((f) => f.replace(/\\/g, '/'))).toEqual([
      'src/pages/index.astro',
    ]);
  });
});

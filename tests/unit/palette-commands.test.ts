// PRPs/prds/stage-5-extras.prd.md AC-2 Commands (the list, its order, build commands only on `/`)
// PRPs/prds/stage-5-extras.prd.md AC-4 Fuzzy search (every section and project is first for at most three letters)
import { describe, expect, it } from 'vitest';
import { buildCommands } from '../../src/sections/palette-commands';
import { rankCommands } from '../../src/scripts/palette-match';

const PROJECTS = [
  { slug: 'relay', title: 'relay' },
  { slug: 'ai-track-record', title: 'AI Track Record' },
  { slug: 'praesto-sum', title: 'Praesto Sum' },
  { slug: 'site-pro', title: 'site-pro' },
];
const LINKS = {
  github: 'https://github.com/fabiombarreto',
  linkedin: 'https://www.linkedin.com/in/fabio-martins-barreto',
};
const BUILD_LABELS = [
  'Run all',
  'Replay the build',
  'Speed: 1×',
  'Speed: 2×',
  'Speed: instant',
];

const labelsOf = (home: boolean): string[] =>
  buildCommands({ home, projects: PROJECTS, links: LINKS }).map((c) => c.label);

describe('the command list on the home page', () => {
  it('lists the commands in the documented order', () => {
    expect(labelsOf(true)).toEqual([
      'Go to About',
      'Go to Projects',
      'Go to Stack',
      'Go to Contact',
      'Open project: relay',
      'Open project: AI Track Record',
      'Open project: Praesto Sum',
      'Open project: site-pro',
      ...BUILD_LABELS,
      'Theme: Midnight',
      'Theme: Daylight',
      'Open GitHub',
      'Open LinkedIn',
    ]);
  });

  it('points each project at its page and each link at the profile', () => {
    const commands = buildCommands({
      home: true,
      projects: PROJECTS,
      links: LINKS,
    });
    const hrefOf = (label: string) =>
      commands.find((c) => c.label === label)?.href;
    expect(hrefOf('Open project: relay')).toBe('/projects/relay');
    expect(hrefOf('Open project: site-pro')).toBe('/projects/site-pro');
    expect(hrefOf('Open GitHub')).toBe(LINKS.github);
    expect(hrefOf('Open LinkedIn')).toBe(LINKS.linkedin);
  });

  it('gives every command a distinct id', () => {
    const ids = buildCommands({
      home: true,
      projects: PROJECTS,
      links: LINKS,
    }).map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('the command list off the home page', () => {
  it('drops exactly the build commands', () => {
    const all = labelsOf(true);
    const off = labelsOf(false);
    expect(off).toEqual(all.filter((label) => !BUILD_LABELS.includes(label)));
    for (const label of BUILD_LABELS) expect(off).not.toContain(label);
    expect(off.slice(0, 4)).toEqual([
      'Go to About',
      'Go to Projects',
      'Go to Stack',
      'Go to Contact',
    ]);
  });
});

describe('finding a destination with at most three letters', () => {
  const labels = labelsOf(true);
  const cases: [string, string][] = [
    ['abo', 'Go to About'],
    ['pro', 'Go to Projects'],
    ['sta', 'Go to Stack'],
    ['con', 'Go to Contact'],
    ['rel', 'Open project: relay'],
    ['ai', 'Open project: AI Track Record'],
    ['pra', 'Open project: Praesto Sum'],
    ['sit', 'Open project: site-pro'],
    ['dayl', 'Theme: Daylight'],
  ];
  for (const [query, expected] of cases) {
    it(`ranks "${expected}" first for "${query}"`, () => {
      expect(labels[rankCommands(query, labels)[0] as number]).toBe(expected);
    });
  }
});

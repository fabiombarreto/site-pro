// PRPs/prds/stage-5-extras.prd.md AC-4 Fuzzy search (deterministic ranking, word start before scattered, ties in list order)
import { describe, expect, it } from 'vitest';
import { rankCommands } from '../../src/scripts/palette-match';

const LABELS = [
  'Go to About',
  'Go to Projects',
  'Open project: relay',
  'Replay the build',
  'Theme: Daylight',
];

describe('rankCommands', () => {
  it('returns every command in the original order for an empty or blank query', () => {
    expect(rankCommands('', LABELS)).toEqual([0, 1, 2, 3, 4]);
    expect(rankCommands('   ', LABELS)).toEqual([0, 1, 2, 3, 4]);
  });

  it('puts the word-start match first', () => {
    expect(rankCommands('rel', LABELS)[0]).toBe(2);
    expect(rankCommands('proj', LABELS)[0]).toBe(1);
    expect(rankCommands('dayl', LABELS)[0]).toBe(4);
  });

  it('drops commands that do not match', () => {
    expect(rankCommands('xyz', LABELS)).toEqual([]);
    expect(rankCommands('dayl', LABELS)).not.toContain(0);
  });

  it('ignores case and surrounding whitespace in the query', () => {
    expect(rankCommands('  REL ', LABELS)).toEqual(rankCommands('rel', LABELS));
  });

  it('ranks a word start before a substring before a scattered match', () => {
    const labels = ['xxabcxx', 'a_b_c', 'abc def'];
    // 'abc def' starts a word with the query, 'xxabcxx' contains it, 'a_b_c' only scatters it.
    expect(rankCommands('abc', labels)).toEqual([2, 0, 1]);
  });

  it('keeps ties in the original order', () => {
    expect(rankCommands('go', ['Go to A', 'Go to B', 'Go to C'])).toEqual([
      0, 1, 2,
    ]);
  });
});

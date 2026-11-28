// PRPs/prds/stage-5-extras.prd.md AC-1 (Ctrl/Meta + K, ignoring Alt and composition), AC-6 (? outside text fields),
// AC-5 (the Apple platform rule behind the label)
import { describe, expect, it } from 'vitest';
import { isApplePlatform } from '../../src/scripts/platform';
import {
  isPaletteShortcut,
  isShortcutsKey,
  type KeyLike,
} from '../../src/scripts/shortcut-keys';

const key = (over: Partial<KeyLike>): KeyLike => ({
  key: 'k',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  isComposing: false,
  ...over,
});

describe('isPaletteShortcut', () => {
  it('accepts Ctrl + K and Meta + K in either letter case', () => {
    expect(isPaletteShortcut(key({ ctrlKey: true }))).toBe(true);
    expect(isPaletteShortcut(key({ metaKey: true }))).toBe(true);
    expect(isPaletteShortcut(key({ ctrlKey: true, key: 'K' }))).toBe(true);
  });

  it('rejects a bare K, other letters, Alt, Shift and composition', () => {
    expect(isPaletteShortcut(key({}))).toBe(false);
    expect(isPaletteShortcut(key({ ctrlKey: true, key: 'j' }))).toBe(false);
    expect(isPaletteShortcut(key({ ctrlKey: true, altKey: true }))).toBe(false);
    expect(isPaletteShortcut(key({ ctrlKey: true, shiftKey: true }))).toBe(
      false,
    );
    expect(isPaletteShortcut(key({ ctrlKey: true, isComposing: true }))).toBe(
      false,
    );
  });
});

describe('isShortcutsKey', () => {
  const question = key({ key: '?', shiftKey: true });

  it('accepts ? outside a text field', () => {
    expect(isShortcutsKey(question, false)).toBe(true);
  });

  it('rejects ? inside a text field', () => {
    expect(isShortcutsKey(question, true)).toBe(false);
  });

  it('rejects ? with Ctrl, Meta or Alt, during composition, and other keys', () => {
    expect(isShortcutsKey({ ...question, ctrlKey: true }, false)).toBe(false);
    expect(isShortcutsKey({ ...question, metaKey: true }, false)).toBe(false);
    expect(isShortcutsKey({ ...question, altKey: true }, false)).toBe(false);
    expect(isShortcutsKey({ ...question, isComposing: true }, false)).toBe(
      false,
    );
    expect(isShortcutsKey(key({ key: '/' }), false)).toBe(false);
  });
});

describe('isApplePlatform', () => {
  it('recognizes Mac and iOS platforms', () => {
    for (const name of ['MacIntel', 'macOS', 'iPhone', 'iPad', 'iPod'])
      expect(isApplePlatform(name), name).toBe(true);
  });

  it('treats everything else, and a missing platform, as non-Apple', () => {
    for (const name of ['Win32', 'Linux x86_64', 'Android', '']) {
      expect(isApplePlatform(name), name).toBe(false);
    }
    expect(isApplePlatform(null)).toBe(false);
    expect(isApplePlatform(undefined)).toBe(false);
  });
});

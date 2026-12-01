export const CHAR_MS = 12;
export const CHAR_CAP_MS = 350;
export const HOLD_MS = 100;
export const OPEN_MS = 280;
export const TYPED_PATH_MAX = 32;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function typeDuration(length: number): number {
  return Math.min(length * CHAR_MS, CHAR_CAP_MS);
}

export function typedChars(elapsed: number, length: number): number {
  const duration = typeDuration(length);
  const progress = duration <= 0 ? 1 : clamp01(elapsed / duration);
  return Math.floor(length * progress);
}

export function openProgress(elapsed: number, length: number): number {
  const start = typeDuration(length) + HOLD_MS;
  return clamp01((elapsed - start) / OPEN_MS);
}

export function easeOut(p: number): number {
  return 1 - (1 - p) ** 3;
}

export function totalDuration(length: number): number {
  return typeDuration(length) + HOLD_MS + OPEN_MS;
}

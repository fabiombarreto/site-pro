export const PROJECTS_FALLBACK = '/#projects';

const PROJECTS_PREFIX = '/projects/';

export function decodePath(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function cutPath(path: string, max: number): string {
  const chars = Array.from(path);
  if (chars.length <= max) return path;
  return chars.slice(0, max - 1).join('') + '…';
}

function distance(a: string, b: string): number {
  let prev: number[] = [];
  for (let j = 0; j <= b.length; j += 1) prev.push(j);
  for (let i = 1; i <= a.length; i += 1) {
    const row: number[] = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row.push(Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost));
    }
    prev = row;
  }
  return prev[b.length];
}

export function suggestFor(pathname: string, slugs: readonly string[]): string {
  let path = pathname.toLowerCase();
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  if (!path.startsWith(PROJECTS_PREFIX)) return PROJECTS_FALLBACK;
  const typed = path.slice(PROJECTS_PREFIX.length);
  let best: string | null = null;
  let bestRank = Infinity;
  for (const slug of slugs) {
    let rank = Infinity;
    if (typed.length >= 3 && slug.startsWith(typed)) {
      rank = 0;
    } else {
      const d = distance(typed, slug);
      if (d <= 2) rank = d;
    }
    if (rank < bestRank) {
      best = slug;
      bestRank = rank;
    }
  }
  return best === null ? PROJECTS_FALLBACK : `${PROJECTS_PREFIX}${best}`;
}

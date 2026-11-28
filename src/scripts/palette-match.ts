function wordStarts(label: string, query: string): boolean {
  return label.split(/[\s:-]+/).some((word) => word.startsWith(query));
}

function isSubsequence(label: string, query: string): boolean {
  let at = 0;
  for (const char of label) {
    if (char === query[at]) at += 1;
    if (at === query.length) return true;
  }
  return query.length === 0;
}

export function rankCommands(
  query: string,
  labels: readonly string[],
): number[] {
  const q = query.trim().toLowerCase();
  if (q === '') return labels.map((_, index) => index);
  const ranked: { index: number; tier: number }[] = [];
  labels.forEach((raw, index) => {
    const label = raw.toLowerCase();
    if (wordStarts(label, q)) ranked.push({ index, tier: 0 });
    else if (label.includes(q)) ranked.push({ index, tier: 1 });
    else if (isSubsequence(label, q)) ranked.push({ index, tier: 2 });
  });
  ranked.sort((a, b) => a.tier - b.tier || a.index - b.index);
  return ranked.map((entry) => entry.index);
}

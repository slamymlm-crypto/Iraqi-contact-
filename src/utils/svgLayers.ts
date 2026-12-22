export interface LayerInfo {
  id: string;
  label: string;
  visible: boolean;
}

export interface TextEditInfo {
  index: number;
  content: string;
}

export interface ColorEditInfo {
  hex: string;
  count: number;
}

/**
 * Pure string-based SVG color extractor so tests run in Node without DOMParser.
 */
export function extractPaletteColors(svgString: string): ColorEditInfo[] {
  const counts = new Map<string, number>();
  const matches = svgString.match(/#[0-9a-fA-F]{6}\b/g) ?? [];
  for (const raw of matches) {
    const hex = raw.toUpperCase();
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([hex, count]) => ({ hex, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

export function replaceSvgColor(svgString: string, fromHex: string, toHex: string): string {
  const normalizedFrom = fromHex.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(normalizedFrom, 'gi');
  return svgString.replace(re, toHex.trim().toUpperCase());
}

/**
 * Pure helper to reorder an array item safely by index delta (-1 up, +1 down).
 */
export function moveItem<T>(items: T[], index: number, delta: number): T[] {
  const nextIndex = index + delta;
  if (index < 0 || index >= items.length || nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, moved);
  return copy;
}

/**
 * Checks whether an uploaded text resembles a valid SVG markup fragment.
 */
export function looksLikeSvg(raw: string): boolean {
  const trimmed = raw.trim();
  return /<svg[\s>]/i.test(trimmed) && /<\/svg>/i.test(trimmed);
}

/**
 * Pure helper to generate a safe file name for exporting SVG stickers/cards.
 */
export function buildSvgFileName(title: string): string {
  const clean = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${clean || 'sahab-graphic'}.svg`;
}

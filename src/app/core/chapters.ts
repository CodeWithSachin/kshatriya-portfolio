import type { Chapter } from '../layout/chapter-rail';

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

/** 12 → '१२' */
export function toDevanagari(n: number): string {
  return String(n)
    .split('')
    .map((digit) => DEVANAGARI_DIGITS[Number(digit)])
    .join('');
}

/**
 * The home page's chapters, in scroll order. This list is the only place a
 * chapter's number is decided: the rail, each section's eyebrow and its
 * watermark all derive from the position here, so reordering or removing a
 * chapter renumbers everything at once.
 */
const ORDER = [
  { id: 'hero', label: 'HERO' },
  { id: 'manifesto', label: 'MANIFESTO' },
  { id: 'slash', label: 'KSHATRA' },
  { id: 'about', label: 'ABOUT' },
  { id: 'numbers', label: 'SANKHYA' },
  { id: 'packages', label: 'SAMHITA' },
  { id: 'projects', label: 'NIRMANA' },
  { id: 'tools', label: 'SHASTRA' },
  { id: 'journey', label: 'BHUMI' },
  { id: 'cta', label: 'INVITE' },
  { id: 'contact', label: 'SAMPARK' },
] as const;

export type ChapterId = (typeof ORDER)[number]['id'];

export const CHAPTERS: Chapter[] = ORDER.map((chapter, index) => ({
  ...chapter,
  dev: toDevanagari(index),
}));

function position(id: ChapterId): number {
  return ORDER.findIndex((chapter) => chapter.id === id);
}

/** Devanagari chapter number for a section eyebrow, e.g. '३'. */
export function chapterNumeral(id: ChapterId): string {
  return toDevanagari(position(id));
}

/** Zero-padded Latin chapter number for a watermark, e.g. '03'. */
export function chapterIndex(id: ChapterId): string {
  return String(position(id)).padStart(2, '0');
}

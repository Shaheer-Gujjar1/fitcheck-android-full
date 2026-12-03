import type { ClosetItem, FitLog } from '../types/fitcheck';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/** Returns matching fits for an occasion (case-insensitive), falling back to all fits. */
export function getFitsForOccasion(fits: FitLog[], occasion: string): FitLog[] {
  const normalized = occasion.trim().toLowerCase();
  const matched = fits.filter((fit) => fit.occasion.trim().toLowerCase() === normalized);
  return matched.length > 0 ? matched : fits;
}

/** Picks a suggested fit for an occasion at a given rotation index. */
export function pickSuggestedFit(
  fits: FitLog[],
  occasion: string,
  rotationIndex = 0
): { fit: FitLog | null; isExactMatch: boolean; matchCount: number } {
  if (fits.length === 0) {
    return { fit: null, isExactMatch: false, matchCount: 0 };
  }
  const normalized = occasion.trim().toLowerCase();
  const matched = fits.filter((fit) => fit.occasion.trim().toLowerCase() === normalized);
  const pool = matched.length > 0 ? matched : fits;
  const safeIndex = ((rotationIndex % pool.length) + pool.length) % pool.length;
  return {
    fit: pool[safeIndex],
    isExactMatch: matched.length > 0,
    matchCount: pool.length,
  };
}

/** Checks whether a fit was worn within the last 7 days. */
export function wasWornThisWeek(
  lastWornAt: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!lastWornAt) return false;
  const wornMs = Date.parse(lastWornAt);
  if (Number.isNaN(wornMs)) return false;
  return nowMs - wornMs >= 0 && nowMs - wornMs <= SEVEN_DAYS_MS;
}

/** Filters closet items by category ("All" returns all items). */
export function filterClosetItems(items: ClosetItem[], category: string): ClosetItem[] {
  if (category === 'All') return items;
  const normalized = category.trim().toLowerCase();
  return items.filter((item) => item.category.trim().toLowerCase() === normalized);
}

/** Filters fits by occasion ("All" returns all fits). */
export function filterFitsByOccasion(fits: FitLog[], occasion: string): FitLog[] {
  if (occasion === 'All') return fits;
  const normalized = occasion.trim().toLowerCase();
  return fits.filter((fit) => fit.occasion.trim().toLowerCase() === normalized);
}

const COLOUR_SWATCH_MAP: Record<string, string> = {
  black: '#18181B',
  white: '#F4F4F5',
  pink: '#F472B6',
  nude: '#D6B89C',
  taupe: '#8B7E74',
  floral: 'linear-gradient(135deg, #FB7185 0%, #FBBF24 50%, #34D399 100%)',
  blue: '#3B82F6',
  navy: '#1E3A8A',
  red: '#EF4444',
  green: '#22C55E',
  olive: '#65A30D',
  beige: '#E7D8C9',
  cream: '#FEF3C7',
  brown: '#78350F',
  grey: '#71717A',
  gray: '#71717A',
  gold: '#F59E0B',
  silver: '#CBD5E1',
  purple: '#A855F7',
};

/** Maps a free-text colour name to a CSS background value for swatch previews. */
export function getColourSwatch(colour: string): string {
  const key = colour.trim().toLowerCase();
  if (COLOUR_SWATCH_MAP[key]) return COLOUR_SWATCH_MAP[key];
  for (const [token, value] of Object.entries(COLOUR_SWATCH_MAP)) {
    if (key.includes(token)) return value;
  }
  return '#52525B';
}

import type { ClosetItem, FitLog, WearRecord } from '../types/fitcheck';

export interface BuyStyleRecommendation {
  title: string;
  silhouette: string;
  fabric: string;
  palette: string[];
  footwear: string;
  accessories: string;
  reason: string;
}

export interface StyleAdviceResult {
  matchedFit: FitLog | null;
  matchedClosetPieces: ClosetItem[];
  buyRecommendation: BuyStyleRecommendation | null;
  queryLabel: string;
}

const BUY_CATALOG: { keywords: string[]; rec: BuyStyleRecommendation }[] = [
  {
    keywords: ['rain', 'monsoon', 'wet', 'humid', 'baarish'],
    rec: {
      title: 'Breezy Lawn Kurti & Cropped Culottes',
      silhouette: 'Knee-length A-line kurti with cropped wide culottes (avoids muddy hems)',
      fabric: 'Breathable Swiss lawn or cotton voile',
      palette: ['Olive', 'Cream', 'Terracotta'],
      footwear: 'Water-friendly tan kolhapuri flats',
      accessories: 'Minimal silver studs & crossbody structured tote',
      reason: 'Keeps you cool and light in humid or rainy weather without sacrificing eastern polish.',
    },
  },
  {
    keywords: ['winter', 'cold', 'chilly', 'snow', 'frost', 'sardi'],
    rec: {
      title: 'Embroidered Khaddar Co-ord & Pashmina Shawl',
      silhouette: 'Relaxed long khaddar shirt with straight trousers and a draped shawl',
      fabric: 'Heavyweight khaddar or textured karandi',
      palette: ['Rust', 'Emerald', 'Beige'],
      footwear: 'Closed-toe velvet or leather khussay',
      accessories: 'Antique gold hoops & woven woollen shawl',
      reason: 'Warm, structured eastern layering that looks put-together in chilly weather.',
    },
  },
  {
    keywords: ['mehndi', 'dholki', 'mayoun', 'shaadi', 'wedding', 'nikkah', 'barat', 'walima'],
    rec: {
      title: 'Flared Organza Angrakha or Embroidered Gharara',
      silhouette: 'Floor-grazing angrakha or short gota kurti with flared gharara & sheer dupatta',
      fabric: 'Crinkle chiffon, tissue, or embroidered organza',
      palette: ['Marigold', 'Dusty Rose', 'Gold'],
      footwear: 'Embellished champagne khussay or block heels',
      accessories: 'Statement kundan jhumkas, gajray & pearl potli',
      reason: 'Celebratory Pakistani festive silhouette with movement and traditional craft.',
    },
  },
  {
    keywords: ['office', 'interview', 'work', 'presentation', 'internship', 'meeting'],
    rec: {
      title: 'Monochrome Raw-Silk Long Shirt & Cigarette Pants',
      silhouette: 'Clean-cut collarless long shirt with tailored straight trousers',
      fabric: 'Matte raw silk or crisp cotton-linen',
      palette: ['Navy', 'Taupe', 'Ivory'],
      footwear: 'Nude block heels or pointed leather mules',
      accessories: 'Minimal watch, small pearl studs & structured tote',
      reason: 'Sharp, modest, and executive-ready eastern tailoring without western pant-shirt.',
    },
  },
];

const DEFAULT_BUY_REC: BuyStyleRecommendation = {
  title: 'Pastel Chikankari Co-ord Set with Organza Dupatta',
  silhouette: 'Mid-length relaxed kurta with matching wide-leg trousers',
  fabric: 'Cotton-chikankari with light organza trim',
  palette: ['Sage', 'Ivory', 'Nude'],
  footwear: 'Tan kolhapuris or embellished khussay',
  accessories: 'Oxidized silver jhumkas & everyday tote',
  reason: 'Versatile riwayati-meets-modern staple that works effortlessly across casual and semi-formal plans.',
};

/**
 * Matches user-entered place and weather against logged fits and closet pieces.
 * Falls back to a tailored Pakistani eastern-modern "Buy This Style" guide when no match exists.
 */
export function getStyleAdvice(
  placeInput: string,
  weatherInput: string,
  fits: FitLog[],
  closet: ClosetItem[]
): StyleAdviceResult {
  const place = placeInput.trim();
  const weather = weatherInput.trim();
  const combined = `${place} ${weather}`.toLowerCase();
  const tokens = combined
    .split(/[\s,+/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const queryLabel = [place || 'Any occasion', weather || 'Any weather'].join(' · ');

  if (tokens.length === 0) {
    return {
      matchedFit: fits[0] ?? null,
      matchedClosetPieces: closet.slice(0, 3),
      buyRecommendation: fits.length === 0 ? DEFAULT_BUY_REC : null,
      queryLabel,
    };
  }

  let bestFit: FitLog | null = null;
  let bestScore = 0;

  for (const fit of fits) {
    const haystack = `${fit.title} ${fit.occasion} ${fit.weather} ${fit.vibe} ${fit.items}`.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (fit.occasion.toLowerCase().includes(token)) score += 3;
      if (fit.weather.toLowerCase().includes(token)) score += 2;
      if (haystack.includes(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestFit = fit;
    }
  }

  const matchedClosetPieces = closet.filter((item) => {
    const hay = `${item.name} ${item.category} ${item.colour}`.toLowerCase();
    return tokens.some((t) => hay.includes(t));
  });

  if (bestFit && bestScore >= 2) {
    return {
      matchedFit: bestFit,
      matchedClosetPieces: matchedClosetPieces.slice(0, 4),
      buyRecommendation: null,
      queryLabel,
    };
  }

  const matchedCatalog = BUY_CATALOG.find((entry) =>
    entry.keywords.some((kw) => combined.includes(kw))
  );

  return {
    matchedFit: null,
    matchedClosetPieces: matchedClosetPieces.slice(0, 3),
    buyRecommendation: matchedCatalog ? matchedCatalog.rec : DEFAULT_BUY_REC,
    queryLabel,
  };
}

export interface FitWearStat {
  fit: FitLog;
  wearCount: number;
  lastWornAt: string | null;
}

export interface WeeklySummary {
  totalWearsThisWeek: number;
  uniqueFitsThisWeek: number;
  topOccasionThisWeek: string | null;
  mostWorn: FitWearStat[];
  neverWorn: FitLog[];
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

/** Computes wear counts, weekly summary, most-worn, and never-worn fits. */
export function computeWearStats(
  fits: FitLog[],
  wearHistory: WearRecord[],
  nowMs: number = Date.now()
): WeeklySummary {
  const counts = new Map<string, number>();
  const latestByFit = new Map<string, string>();
  const occasionCountsThisWeek = new Map<string, number>();
  const uniqueFitsThisWeekSet = new Set<string>();
  let totalWearsThisWeek = 0;

  for (const record of wearHistory) {
    counts.set(record.fitId, (counts.get(record.fitId) ?? 0) + 1);
    const prevLatest = latestByFit.get(record.fitId);
    if (!prevLatest || Date.parse(record.wornAt) > Date.parse(prevLatest)) {
      latestByFit.set(record.fitId, record.wornAt);
    }

    const wornMs = Date.parse(record.wornAt);
    if (!Number.isNaN(wornMs) && nowMs - wornMs >= 0 && nowMs - wornMs <= SEVEN_DAYS_MS) {
      totalWearsThisWeek += 1;
      uniqueFitsThisWeekSet.add(record.fitId);
      occasionCountsThisWeek.set(
        record.occasion,
        (occasionCountsThisWeek.get(record.occasion) ?? 0) + 1
      );
    }
  }

  let topOccasionThisWeek: string | null = null;
  let topOccCount = 0;
  for (const [occ, c] of occasionCountsThisWeek.entries()) {
    if (c > topOccCount) {
      topOccCount = c;
      topOccasionThisWeek = occ;
    }
  }

  const mostWorn: FitWearStat[] = fits
    .map((fit) => ({
      fit,
      wearCount: counts.get(fit.id) ?? 0,
      lastWornAt: latestByFit.get(fit.id) ?? fit.lastWornAt ?? null,
    }))
    .filter((entry) => entry.wearCount > 0)
    .sort((a, b) => b.wearCount - a.wearCount);

  const neverWorn = fits.filter((fit) => (counts.get(fit.id) ?? 0) === 0);

  return {
    totalWearsThisWeek,
    uniqueFitsThisWeek: uniqueFitsThisWeekSet.size,
    topOccasionThisWeek,
    mostWorn,
    neverWorn,
  };
}

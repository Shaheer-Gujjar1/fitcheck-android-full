export type NavTab = 'today' | 'closet' | 'fits' | 'inspo' | 'track';

export type OccasionOption = 'Uni' | 'Formal' | 'Café Day';

export interface ClosetItem {
  id: string;
  name: string;
  category: string;
  colour: string;
}

export interface FitLog {
  id: string;
  title: string;
  occasion: string;
  weather: string;
  vibe: string;
  items: string;
  photoDataUrl?: string | null;
  lastWornAt?: string | null;
}

export interface InspoIdea {
  id: string;
  title: string;
  vibe: string;
  note: string;
}

export interface WearRecord {
  id: string;
  fitId: string;
  title: string;
  occasion: string;
  wornAt: string;
}

export interface FitCheckState {
  closet: ClosetItem[];
  fits: FitLog[];
  inspo: InspoIdea[];
  wearHistory: WearRecord[];
}

import { CalendarBlank, Fire, Sparkle, TrendUp } from '@phosphor-icons/react';
import { useMemo } from 'react';
import type { FitLog, WearRecord } from '../types/fitcheck';
import { computeWearStats } from '../utils/styleAdvisor';

interface TrackViewProps {
  fits: FitLog[];
  wearHistory: WearRecord[];
  onWearToday: (fitId: string) => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function TrackView({ fits, wearHistory, onWearToday }: TrackViewProps) {
  const stats = useMemo(() => computeWearStats(fits, wearHistory), [fits, wearHistory]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F6]">
          Track
        </h1>
        <p className="text-xs sm:text-sm text-[#9898A3] mt-0.5">
          Weekly summary, most-worn vs never-worn outfits, and wear history
        </p>
      </div>

      {/* Weekly Summary */}
      <section aria-label="Weekly summary" className="grid grid-cols-3 gap-2.5">
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9898A3]">
            This Week
          </p>
          <p className="font-display text-2xl font-bold text-[#F4F4F6] mt-1">
            {stats.totalWearsThisWeek}
          </p>
          <p className="text-[11px] text-[#9898A3] mt-0.5">outfits worn</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9898A3]">
            Unique Fits
          </p>
          <p className="font-display text-2xl font-bold text-[#FF4D2A] mt-1">
            {stats.uniqueFitsThisWeek}
          </p>
          <p className="text-[11px] text-[#9898A3] mt-0.5">last 7 days</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08]">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9898A3]">
            Top Vibe
          </p>
          <p className="font-display text-base sm:text-lg font-bold text-[#F4F4F6] mt-1.5 truncate">
            {stats.topOccasionThisWeek ?? '—'}
          </p>
          <p className="text-[11px] text-[#9898A3] mt-0.5">most worn</p>
        </div>
      </section>

      {/* Most-Worn & Never-Worn */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Most-Worn */}
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-3">
          <div className="flex items-center gap-2">
            <Fire size={16} weight="fill" className="text-[#FF4D2A]" />
            <h2 className="font-display text-sm font-bold text-[#F4F4F6]">Most-Worn Fits</h2>
          </div>

          {stats.mostWorn.length > 0 ? (
            <ul className="space-y-2">
              {stats.mostWorn.slice(0, 4).map(({ fit, wearCount }) => (
                <li
                  key={fit.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#1C1C22] border border-white/[0.05]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F4F4F6] truncate">{fit.title}</p>
                    <p className="font-mono text-[10px] text-[#9898A3]">{fit.occasion}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-[#FF4D2A]/15 text-[#FF8A70] font-mono text-[11px] font-semibold shrink-0">
                    {wearCount}×
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#9898A3]">No wears logged yet.</p>
          )}
        </div>

        {/* Never-Worn */}
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-3">
          <div className="flex items-center gap-2">
            <TrendUp size={16} className="text-emerald-400" />
            <h2 className="font-display text-sm font-bold text-[#F4F4F6]">
              Never-Worn ({stats.neverWorn.length})
            </h2>
          </div>

          {stats.neverWorn.length > 0 ? (
            <ul className="space-y-2">
              {stats.neverWorn.slice(0, 4).map((fit) => (
                <li
                  key={fit.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#1C1C22] border border-white/[0.05]"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F4F4F6] truncate">{fit.title}</p>
                    <p className="font-mono text-[10px] text-[#9898A3]">{fit.occasion}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onWearToday(fit.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4F4F6] text-[#0B0B0D] text-[11px] font-semibold hover:bg-white transition-colors active:scale-95 shrink-0"
                  >
                    <Sparkle size={11} weight="fill" />
                    Wear
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-emerald-300">Every saved outfit has been worn at least once.</p>
          )}
        </div>
      </section>

      {/* Wear History Timeline */}
      <section className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-3">
        <div className="flex items-center gap-2">
          <CalendarBlank size={16} className="text-[#9898A3]" />
          <h2 className="font-display text-sm font-bold text-[#F4F4F6]">Wear History</h2>
        </div>

        {wearHistory.length > 0 ? (
          <ul className="divide-y divide-white/[0.06]">
            {wearHistory.slice(0, 10).map((record) => (
              <li key={record.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-[#F4F4F6] truncate">
                    {record.title}
                  </p>
                  <p className="font-mono text-[11px] text-[#9898A3]">{record.occasion}</p>
                </div>
                <span className="font-mono text-[11px] text-[#9898A3] shrink-0">
                  {formatDate(record.wornAt)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#9898A3]">Tap &ldquo;Wear Today&rdquo; on any fit to build your history.</p>
        )}
      </section>
    </div>
  );
}

import { Camera, Plus, Trash, WarningCircle } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { FitLog } from '../types/fitcheck';
import { filterFitsByOccasion, wasWornThisWeek } from '../utils/fitcheckLogic';

interface FitsViewProps {
  fits: FitLog[];
  onOpenAdd: () => void;
  onDelete: (id: string) => void;
}

const DEFAULT_OCCASIONS = ['All', 'Uni', 'Formal', 'Café Day'];

export function FitsView({ fits, onOpenAdd, onDelete }: FitsViewProps) {
  const [selectedOccasion, setSelectedOccasion] = useState('All');
  const reduce = useReducedMotion();

  const occasions = useMemo(() => {
    const extra = fits
      .map((f) => f.occasion.trim())
      .filter((occ) => occ && !DEFAULT_OCCASIONS.some((d) => d.toLowerCase() === occ.toLowerCase()));
    return [...DEFAULT_OCCASIONS, ...Array.from(new Set(extra))];
  }, [fits]);

  const filtered = useMemo(
    () => filterFitsByOccasion(fits, selectedOccasion),
    [fits, selectedOccasion]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F6]">
            My Fits
          </h1>
          <p className="text-xs sm:text-sm text-[#9898A3] mt-0.5">
            {fits.length} outfits logged in your lookbook
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs font-semibold hover:bg-white transition-colors active:scale-[0.98] shrink-0"
        >
          <Plus size={15} weight="bold" />
          <span>Log Fit</span>
        </button>
      </div>

      {/* Occasion Filter Rail */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {occasions.map((occasion) => {
          const active = selectedOccasion === occasion;
          return (
            <button
              key={occasion}
              type="button"
              onClick={() => setSelectedOccasion(occasion)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors active:scale-[0.97] ${
                active
                  ? 'bg-[#FF4D2A] text-[#0B0B0D] border-[#FF4D2A] font-semibold'
                  : 'bg-[#141418] text-[#9898A3] border-white/[0.08] hover:text-[#F4F4F6]'
              }`}
            >
              {occasion}
            </button>
          );
        })}
      </div>

      {/* Fits Lookbook */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map((fit, idx) => {
            const wornRecently = wasWornThisWeek(fit.lastWornAt);
            return (
              <motion.article
                key={fit.id}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.2 }}
                className="rounded-2xl bg-[#141418] border border-white/[0.08] overflow-hidden flex flex-col justify-between"
              >
                {fit.photoDataUrl ? (
                  <div className="relative h-52 w-full bg-[#1C1C22]">
                    <img
                      src={fit.photoDataUrl}
                      alt={fit.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-transparent to-black/15" />
                    <button
                      type="button"
                      onClick={() => onDelete(fit.id)}
                      aria-label={`Delete ${fit.title}`}
                      className="absolute top-3 right-3 p-2 rounded-xl bg-[#0B0B0D]/75 backdrop-blur-md border border-white/15 text-[#D1D1D8] hover:text-[#FF4D2A] transition-colors active:scale-95"
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="px-4 pt-4 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1C1C22] border border-white/[0.06] font-mono text-[11px] text-[#9898A3]">
                      <Camera size={13} />
                      <span>No photo</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDelete(fit.id)}
                      aria-label={`Delete ${fit.title}`}
                      className="p-1.5 -mr-1 rounded-lg text-[#71717A] hover:text-[#FF4D2A] hover:bg-white/5 transition-colors active:scale-95"
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                )}

                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#F4F4F6] leading-snug">
                      {fit.title}
                    </h2>
                    <span className="font-mono text-[11px] text-[#FF4D2A] shrink-0">
                      #{fit.vibe}
                    </span>
                  </div>

                  <p className="font-mono text-[11px] text-[#9898A3]">
                    {fit.occasion} · {fit.weather}
                  </p>

                  <p className="text-xs text-[#D1D1D8] leading-relaxed">{fit.items}</p>

                  {wornRecently && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FF4D2A]/10 border border-[#FF4D2A]/30 text-[11px] font-medium text-[#FF8A70]">
                      <WarningCircle size={13} weight="fill" />
                      <span>Worn this week</span>
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#141418] border border-dashed border-white/15 p-8 text-center space-y-3">
          <p className="text-sm text-[#9898A3]">
            No fits logged for <span className="text-[#F4F4F6] font-medium">{selectedOccasion}</span>.
          </p>
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#1C1C22] border border-white/10 text-xs font-medium text-[#F4F4F6] hover:border-white/25 transition-colors"
          >
            <Plus size={14} weight="bold" />
            Log a fit
          </button>
        </div>
      )}
    </div>
  );
}

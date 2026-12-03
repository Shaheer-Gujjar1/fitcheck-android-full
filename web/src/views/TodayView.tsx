import {
  ArrowsClockwise,
  BookmarkSimple,
  CheckCircle,
  CoatHanger,
  MagnifyingGlass,
  Plus,
  ShoppingBagOpen,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useState, type FormEvent } from 'react';
import type { ClosetItem, FitLog, InspoIdea, NavTab, OccasionOption } from '../types/fitcheck';
import { getColourSwatch, pickSuggestedFit, wasWornThisWeek } from '../utils/fitcheckLogic';
import { getStyleAdvice, type StyleAdviceResult } from '../utils/styleAdvisor';

interface TodayViewProps {
  closet: ClosetItem[];
  fits: FitLog[];
  onWearToday: (fitId: string) => void;
  onOpenAddFit: () => void;
  onSaveInspo: (idea: Omit<InspoIdea, 'id'>) => void;
  onNavigate: (tab: NavTab) => void;
}

const OCCASIONS: OccasionOption[] = ['Uni', 'Formal', 'Café Day'];

export function TodayView({
  closet,
  fits,
  onWearToday,
  onOpenAddFit,
  onSaveInspo,
  onNavigate,
}: TodayViewProps) {
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionOption>('Uni');
  const [rotationIndex, setRotationIndex] = useState(0);
  const [customPlace, setCustomPlace] = useState('');
  const [customWeather, setCustomWeather] = useState('');
  const [customAdvice, setCustomAdvice] = useState<StyleAdviceResult | null>(null);
  const reduce = useReducedMotion();

  const { fit, isExactMatch, matchCount } = pickSuggestedFit(
    fits,
    selectedOccasion,
    rotationIndex
  );

  const activeFit = customAdvice ? customAdvice.matchedFit : fit;
  const wornRecently = activeFit ? wasWornThisWeek(activeFit.lastWornAt) : false;

  const handleSelectOccasion = (occasion: OccasionOption) => {
    setCustomAdvice(null);
    setSelectedOccasion(occasion);
    setRotationIndex(0);
  };

  const handleAdviseSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = getStyleAdvice(customPlace, customWeather, fits, closet);
    setCustomAdvice(result);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Hero Header */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9898A3]">
            Style Advisor
          </span>
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#9898A3]">
            <span>{closet.length} pieces</span>
            <span className="text-white/20">/</span>
            <span>{fits.length} fits</span>
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F4F4F6] leading-[1.08]">
          What to wear today?
        </h1>
        <p className="text-sm text-[#9898A3] max-w-[48ch] leading-relaxed">
          Tap a preset or enter your own place and weather for a wardrobe match — or a tailored
          &ldquo;Buy This Style&rdquo; guide.
        </p>
      </section>

      {/* Custom Place & Weather Advisor Form (No full chat) */}
      <form
        onSubmit={handleAdviseSubmit}
        className="p-3.5 rounded-2xl bg-[#141418] border border-white/[0.08] space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="advisor-place" className="sr-only">
              Place or occasion
            </label>
            <input
              id="advisor-place"
              type="text"
              value={customPlace}
              onChange={(e) => setCustomPlace(e.target.value)}
              placeholder="Place (e.g. Dholki, Office, Uni)"
              className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3 py-2 text-xs sm:text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
            />
          </div>
          <div className="flex gap-2">
            <label htmlFor="advisor-weather" className="sr-only">
              Weather
            </label>
            <input
              id="advisor-weather"
              type="text"
              value={customWeather}
              onChange={(e) => setCustomWeather(e.target.value)}
              placeholder="Weather (e.g. Rainy, Chilly)"
              className="flex-1 min-w-0 rounded-xl bg-[#1C1C22] border border-white/10 px-3 py-2 text-xs sm:text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4D2A] text-[#0B0B0D] text-xs font-semibold hover:bg-[#ff6243] transition-colors active:scale-[0.98] shrink-0"
            >
              <MagnifyingGlass size={14} weight="bold" />
              <span>Advise</span>
            </button>
          </div>
        </div>
        {customAdvice && (
          <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-[#9898A3]">
            <span>Showing advice for: {customAdvice.queryLabel}</span>
            <button
              type="button"
              onClick={() => {
                setCustomAdvice(null);
                setCustomPlace('');
                setCustomWeather('');
              }}
              className="text-[#FF4D2A] hover:underline"
            >
              Clear
            </button>
          </div>
        )}
      </form>

      {/* Quick Occasion Selector */}
      <section aria-label="Occasion selector">
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#141418] border border-white/[0.08]">
          {OCCASIONS.map((occasion) => {
            const active = !customAdvice && selectedOccasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                onClick={() => handleSelectOccasion(occasion)}
                className={`relative py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] ${
                  active ? 'text-[#0B0B0D]' : 'text-[#9898A3] hover:text-[#F4F4F6]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="today-occasion-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#FF4D2A]"
                  />
                )}
                <span className="relative z-10 whitespace-nowrap">{occasion}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Buy This Style Recommendation (when custom query has no closet/fit match) */}
      {customAdvice?.buyRecommendation && (
        <motion.section
          key={customAdvice.queryLabel}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-[#141418] border border-[#FF4D2A]/35 overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-[#FF4D2A]/10 border-b border-[#FF4D2A]/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#FF8A70]">
              <ShoppingBagOpen size={16} weight="fill" />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] font-semibold">
                Not in closet · Buy This Style
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {customAdvice.buyRecommendation.palette.map((col) => (
                <span
                  key={col}
                  title={col}
                  className="w-3.5 h-3.5 rounded-full border border-white/25"
                  style={{ background: getColourSwatch(col) }}
                />
              ))}
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#F4F4F6]">
                {customAdvice.buyRecommendation.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#9898A3] mt-1 leading-relaxed">
                {customAdvice.buyRecommendation.reason}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#1C1C22] border border-white/[0.06]">
                <span className="font-mono text-[10px] uppercase text-[#9898A3]">Silhouette</span>
                <p className="text-[#F4F4F6] mt-0.5 font-medium">
                  {customAdvice.buyRecommendation.silhouette}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#1C1C22] border border-white/[0.06]">
                <span className="font-mono text-[10px] uppercase text-[#9898A3]">Fabric</span>
                <p className="text-[#F4F4F6] mt-0.5 font-medium">
                  {customAdvice.buyRecommendation.fabric}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#1C1C22] border border-white/[0.06]">
                <span className="font-mono text-[10px] uppercase text-[#9898A3]">Footwear</span>
                <p className="text-[#F4F4F6] mt-0.5 font-medium">
                  {customAdvice.buyRecommendation.footwear}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#1C1C22] border border-white/[0.06]">
                <span className="font-mono text-[10px] uppercase text-[#9898A3]">Accessories</span>
                <p className="text-[#F4F4F6] mt-0.5 font-medium">
                  {customAdvice.buyRecommendation.accessories}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const rec = customAdvice.buyRecommendation!;
                onSaveInspo({
                  title: rec.title,
                  vibe: 'buyguide',
                  note: `${rec.silhouette}. ${rec.fabric}. Pair with ${rec.footwear} & ${rec.accessories}.`,
                });
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs sm:text-sm font-semibold hover:bg-white transition-colors active:scale-[0.98]"
            >
              <BookmarkSimple size={16} weight="fill" />
              <span>Save Guide to Inspo</span>
            </button>
          </div>
        </motion.section>
      )}

      {/* Suggested Fit Spotlight (from Wardrobe) */}
      {!customAdvice?.buyRecommendation && (
        <section aria-label="Suggested outfit">
          {activeFit ? (
            <motion.div
              key={`${selectedOccasion}-${activeFit.id}`}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="rounded-3xl bg-[#141418] border border-white/[0.08] overflow-hidden"
            >
              {activeFit.photoDataUrl ? (
                <div className="relative h-64 sm:h-72 w-full bg-[#1C1C22]">
                  <img
                    src={activeFit.photoDataUrl}
                    alt={activeFit.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141418] via-transparent to-black/20" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0B0D]/80 backdrop-blur-md border border-white/10 font-mono text-[11px] text-[#F4F4F6]">
                      {activeFit.occasion}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B0B0D]/80 backdrop-blur-md border border-white/10 font-mono text-[11px] text-[#D1D1D8]">
                      {activeFit.weather}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="px-5 pt-5 pb-3 border-b border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-[#1C1C22] border border-white/10 font-mono text-[11px] text-[#F4F4F6]">
                      {activeFit.occasion}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#1C1C22] border border-white/10 font-mono text-[11px] text-[#9898A3]">
                      {activeFit.weather}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[#FF4D2A]">#{activeFit.vibe}</span>
                </div>
              )}

              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {!customAdvice && !isExactMatch && (
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF4D2A] mb-1">
                        Closest rotation match
                      </p>
                    )}
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#F4F4F6]">
                      {activeFit.title}
                    </h2>
                  </div>
                  {activeFit.photoDataUrl && (
                    <span className="font-mono text-xs text-[#FF4D2A] shrink-0">
                      #{activeFit.vibe}
                    </span>
                  )}
                </div>

                {/* Pieces breakdown */}
                <div className="flex flex-wrap gap-1.5">
                  {activeFit.items
                    .split('+')
                    .map((piece) => piece.trim())
                    .filter(Boolean)
                    .map((piece) => (
                      <span
                        key={piece}
                        className="px-3 py-1.5 rounded-xl bg-[#1C1C22] border border-white/[0.07] text-xs font-medium text-[#E4E4E7]"
                      >
                        {piece}
                      </span>
                    ))}
                </div>

                {/* Don't repeat this week check */}
                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium ${
                    wornRecently
                      ? 'bg-[#FF4D2A]/10 border-[#FF4D2A]/30 text-[#FF8A70]'
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {wornRecently ? (
                    <>
                      <WarningCircle size={16} weight="fill" className="shrink-0" />
                      <span>Worn within the last 7 days — consider rotating</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle size={16} weight="fill" className="shrink-0" />
                      <span>Fresh for this week — not worn in the last 7 days</span>
                    </>
                  )}
                </div>

                {/* Card actions */}
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onWearToday(activeFit.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs sm:text-sm font-semibold hover:bg-white transition-colors active:scale-[0.98]"
                  >
                    <Sparkle size={16} weight="fill" />
                    <span>{wornRecently ? 'Wear Again Today' : 'Wear Today'}</span>
                  </button>
                  {!customAdvice && matchCount > 1 && (
                    <button
                      type="button"
                      onClick={() => setRotationIndex((prev) => prev + 1)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#1C1C22] border border-white/10 text-xs sm:text-sm font-medium text-[#F4F4F6] hover:border-white/25 transition-colors active:scale-[0.98]"
                    >
                      <ArrowsClockwise size={16} />
                      <span>Shuffle</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-3xl bg-[#141418] border border-dashed border-white/15 p-8 text-center space-y-4">
              <p className="text-sm text-[#9898A3]">
                No fits logged yet. Add your first outfit to unlock daily suggestions.
              </p>
              <button
                type="button"
                onClick={onOpenAddFit}
                className="inline-flex items-center gap-2 py-2.5 px-5 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs font-semibold hover:bg-white transition-colors"
              >
                <Plus size={16} weight="bold" />
                Log First Fit
              </button>
            </div>
          )}
        </section>
      )}

      {/* Quick Studio Shortcuts */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('closet')}
          className="flex items-center justify-between p-4 rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition-colors text-left active:scale-[0.98]"
        >
          <div>
            <p className="font-display text-sm font-semibold text-[#F4F4F6]">Open Closet</p>
            <p className="text-xs text-[#9898A3] mt-0.5">{closet.length} saved pieces</p>
          </div>
          <CoatHanger size={20} className="text-[#FF4D2A]" />
        </button>

        <button
          type="button"
          onClick={onOpenAddFit}
          className="flex items-center justify-between p-4 rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition-colors text-left active:scale-[0.98]"
        >
          <div>
            <p className="font-display text-sm font-semibold text-[#F4F4F6]">Log OOTD</p>
            <p className="text-xs text-[#9898A3] mt-0.5">Add photo & vibe</p>
          </div>
          <Plus size={20} className="text-[#F4F4F6]" />
        </button>
      </section>
    </div>
  );
}

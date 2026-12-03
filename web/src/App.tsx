import { ArrowCounterClockwise } from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { AddClosetModal } from './components/AddClosetModal';
import { AddFitModal } from './components/AddFitModal';
import { AddInspoModal } from './components/AddInspoModal';
import { BottomNav } from './components/BottomNav';
import { useFitCheckStore } from './hooks/useFitCheckStore';
import type { NavTab } from './types/fitcheck';
import { ClosetView } from './views/ClosetView';
import { FitsView } from './views/FitsView';
import { InspoView } from './views/InspoView';
import { TodayView } from './views/TodayView';
import { TrackView } from './views/TrackView';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [isClosetModalOpen, setIsClosetModalOpen] = useState(false);
  const [isFitModalOpen, setIsFitModalOpen] = useState(false);
  const [isInspoModalOpen, setIsInspoModalOpen] = useState(false);
  const [prefilledVibe, setPrefilledVibe] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const {
    closet,
    fits,
    inspo,
    wearHistory,
    storageWarning,
    addClosetItem,
    deleteClosetItem,
    addFit,
    deleteFit,
    markFitWornToday,
    addInspo,
    deleteInspo,
    resetDemoData,
  } = useFitCheckStore();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string) => setToast(message);

  const handleOpenAddFit = (vibe = '') => {
    setPrefilledVibe(vibe);
    setIsFitModalOpen(true);
  };

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0D] text-[#F4F4F6] flex flex-col">
      {/* Subtle Top Studio Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0B0D]/80 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D2A]" aria-hidden="true" />
            <span className="font-display text-base font-bold tracking-tight text-[#F4F4F6]">
              FitCheck
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#71717A] hidden sm:inline">
              OOTD Studio
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast('Demo wardrobe restored');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[#9898A3] hover:text-[#F4F4F6] hover:bg-white/5 transition-colors active:scale-95"
            title="Restore sample closet, fits, and inspo"
          >
            <ArrowCounterClockwise size={14} />
            <span>Reset demo</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-28">
        {storageWarning && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#FF4D2A]/15 border border-[#FF4D2A]/30 text-xs text-[#FF8A70]">
            {storageWarning}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activeTab === 'today' && (
              <TodayView
                closet={closet}
                fits={fits}
                onWearToday={(id) => {
                  markFitWornToday(id);
                  showToast('Marked as worn today');
                }}
                onOpenAddFit={() => handleOpenAddFit('')}
                onSaveInspo={(idea) => {
                  addInspo(idea);
                  showToast('Buy guide saved to Inspo');
                }}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'closet' && (
              <ClosetView
                items={closet}
                onOpenAdd={() => setIsClosetModalOpen(true)}
                onDelete={(id) => {
                  deleteClosetItem(id);
                  showToast('Removed from closet');
                }}
              />
            )}

            {activeTab === 'fits' && (
              <FitsView
                fits={fits}
                onOpenAdd={() => handleOpenAddFit('')}
                onDelete={(id) => {
                  deleteFit(id);
                  showToast('Fit deleted');
                }}
              />
            )}

            {activeTab === 'inspo' && (
              <InspoView
                ideas={inspo}
                onOpenAdd={() => setIsInspoModalOpen(true)}
                onDelete={(id) => {
                  deleteInspo(id);
                  showToast('Inspo removed');
                }}
                onUseVibe={(vibe) => handleOpenAddFit(vibe)}
              />
            )}

            {activeTab === 'track' && (
              <TrackView
                fits={fits}
                wearHistory={wearHistory}
                onWearToday={(id) => {
                  markFitWornToday(id);
                  showToast('Marked as worn today');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Transient Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#F4F4F6] text-[#0B0B0D] text-xs font-semibold shadow-xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-first Bottom Navigation */}
      <BottomNav activeTab={activeTab} onSelect={setActiveTab} />

      {/* Modals */}
      <AddClosetModal
        open={isClosetModalOpen}
        onClose={() => setIsClosetModalOpen(false)}
        onAdd={(item) => {
          addClosetItem(item);
          showToast('Added to closet');
        }}
      />

      <AddFitModal
        key={isFitModalOpen ? `open-${prefilledVibe}` : 'closed'}
        open={isFitModalOpen}
        onClose={() => setIsFitModalOpen(false)}
        initialVibe={prefilledVibe}
        onAdd={(fit) => {
          addFit(fit);
          setActiveTab('fits');
          showToast('Fit logged');
        }}
      />

      <AddInspoModal
        open={isInspoModalOpen}
        onClose={() => setIsInspoModalOpen(false)}
        onAdd={(idea) => {
          addInspo(idea);
          showToast('Inspo saved');
        }}
      />
    </div>
  );
}

export default App;

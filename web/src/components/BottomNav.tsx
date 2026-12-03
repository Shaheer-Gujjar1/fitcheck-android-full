import { BookmarkSimple, Camera, ChartBar, CoatHanger, Sparkle } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import type { NavTab } from '../types/fitcheck';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

const NAV_ITEMS: { id: NavTab; label: string; Icon: typeof Sparkle }[] = [
  { id: 'today', label: 'Today', Icon: Sparkle },
  { id: 'closet', label: 'Closet', Icon: CoatHanger },
  { id: 'fits', label: 'My Fits', Icon: Camera },
  { id: 'inspo', label: 'Inspo', Icon: BookmarkSimple },
  { id: 'track', label: 'Track', Icon: ChartBar },
];

export function BottomNav({ activeTab, onSelect }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-4 left-3 right-3 z-40 mx-auto max-w-md sm:max-w-xl"
    >
      <div className="grid grid-cols-5 gap-1 p-1.5 rounded-2xl bg-[#141418]/90 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2 px-1 rounded-xl text-[10px] sm:text-xs font-medium transition-colors active:scale-[0.97] ${
                isActive ? 'text-[#0B0B0D]' : 'text-[#9898A3] hover:text-[#F4F4F6]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#F4F4F6]"
                />
              )}
              <Icon size={18} weight={isActive ? 'fill' : 'regular'} className="relative z-10 shrink-0" />
              <span className="relative z-10 tracking-tight whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

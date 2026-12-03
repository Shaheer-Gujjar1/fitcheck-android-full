import { Plus, Trash } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { ClosetItem } from '../types/fitcheck';
import { filterClosetItems, getColourSwatch } from '../utils/fitcheckLogic';

interface ClosetViewProps {
  items: ClosetItem[];
  onOpenAdd: () => void;
  onDelete: (id: string) => void;
}

const DEFAULT_CATEGORIES = ['All', 'Dress', 'Shoes', 'Bag', 'Accessories'];

export function ClosetView({ items, onOpenAdd, onDelete }: ClosetViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const reduce = useReducedMotion();

  const categories = useMemo(() => {
    const extra = items
      .map((item) => item.category.trim())
      .filter((cat) => cat && !DEFAULT_CATEGORIES.some((d) => d.toLowerCase() === cat.toLowerCase()));
    return [...DEFAULT_CATEGORIES, ...Array.from(new Set(extra))];
  }, [items]);

  const filtered = useMemo(
    () => filterClosetItems(items, selectedCategory),
    [items, selectedCategory]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F6]">
            Closet
          </h1>
          <p className="text-xs sm:text-sm text-[#9898A3] mt-0.5">
            {items.length} wardrobe pieces archived
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs font-semibold hover:bg-white transition-colors active:scale-[0.98] shrink-0"
        >
          <Plus size={15} weight="bold" />
          <span>Add Piece</span>
        </button>
      </div>

      {/* Category Filter Rail */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition-colors active:scale-[0.97] ${
                active
                  ? 'bg-[#FF4D2A] text-[#0B0B0D] border-[#FF4D2A] font-semibold'
                  : 'bg-[#141418] text-[#9898A3] border-white/[0.08] hover:text-[#F4F4F6]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Closet Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filtered.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.2), duration: 0.2 }}
              className="group relative flex flex-col justify-between p-4 rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition-colors min-h-[126px]"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  aria-hidden="true"
                  className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                  style={{ background: getColourSwatch(item.colour) }}
                />
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  aria-label={`Remove ${item.name}`}
                  className="p-1.5 -mr-1.5 -mt-1.5 rounded-lg text-[#71717A] hover:text-[#FF4D2A] hover:bg-white/5 transition-colors active:scale-95"
                >
                  <Trash size={15} />
                </button>
              </div>

              <div className="mt-4">
                <h2 className="font-display text-sm font-semibold text-[#F4F4F6] leading-snug line-clamp-2">
                  {item.name}
                </h2>
                <p className="font-mono text-[11px] text-[#9898A3] mt-1.5">
                  {item.category} · {item.colour}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#141418] border border-dashed border-white/15 p-8 text-center space-y-3">
          <p className="text-sm text-[#9898A3]">
            No pieces in <span className="text-[#F4F4F6] font-medium">{selectedCategory}</span> yet.
          </p>
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#1C1C22] border border-white/10 text-xs font-medium text-[#F4F4F6] hover:border-white/25 transition-colors"
          >
            <Plus size={14} weight="bold" />
            Add a piece
          </button>
        </div>
      )}
    </div>
  );
}

import { ArrowUpRight, Plus, Trash } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import type { InspoIdea } from '../types/fitcheck';

interface InspoViewProps {
  ideas: InspoIdea[];
  onOpenAdd: () => void;
  onDelete: (id: string) => void;
  onUseVibe: (vibe: string) => void;
}

export function InspoView({ ideas, onOpenAdd, onDelete, onUseVibe }: InspoViewProps) {
  const reduce = useReducedMotion();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F6]">
            Inspo
          </h1>
          <p className="text-xs sm:text-sm text-[#9898A3] mt-0.5">
            Saved aesthetics and outfit notes to try next
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-xs font-semibold hover:bg-white transition-colors active:scale-[0.98] shrink-0"
        >
          <Plus size={15} weight="bold" />
          <span>Add Idea</span>
        </button>
      </div>

      {/* Inspo Cards */}
      {ideas.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {ideas.map((idea, idx) => (
            <motion.article
              key={idea.id}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.2 }}
              className="flex flex-col justify-between p-5 rounded-2xl bg-[#141418] border border-white/[0.08] hover:border-white/20 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-[#FF4D2A]/12 border border-[#FF4D2A]/25 font-mono text-[11px] font-medium text-[#FF8A70]">
                    #{idea.vibe}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(idea.id)}
                    aria-label={`Delete ${idea.title}`}
                    className="p-1.5 -mr-1.5 rounded-lg text-[#71717A] hover:text-[#FF4D2A] hover:bg-white/5 transition-colors active:scale-95"
                  >
                    <Trash size={15} />
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[#F4F4F6] tracking-tight">
                    {idea.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#9898A3] mt-1.5 leading-relaxed">
                    {idea.note}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => onUseVibe(idea.vibe)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F4F6] hover:text-[#FF4D2A] transition-colors"
                >
                  <span>Log a fit with this vibe</span>
                  <ArrowUpRight size={14} weight="bold" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#141418] border border-dashed border-white/15 p-8 text-center space-y-3">
          <p className="text-sm text-[#9898A3]">No inspo ideas saved yet.</p>
          <button
            type="button"
            onClick={onOpenAdd}
            className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#1C1C22] border border-white/10 text-xs font-medium text-[#F4F4F6] hover:border-white/25 transition-colors"
          >
            <Plus size={14} weight="bold" />
            Save your first idea
          </button>
        </div>
      )}
    </div>
  );
}

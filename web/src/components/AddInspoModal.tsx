import { useState, type FormEvent } from 'react';
import type { InspoIdea } from '../types/fitcheck';
import { BottomSheet } from './BottomSheet';

interface AddInspoModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (idea: Omit<InspoIdea, 'id'>) => void;
}

export function AddInspoModal({ open, onClose, onAdd }: AddInspoModalProps) {
  const [title, setTitle] = useState('');
  const [vibe, setVibe] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanVibe = vibe.trim().replace(/^#/, '');
    const cleanNote = note.trim();

    if (!cleanTitle || !cleanNote) {
      setError('Please enter a title and styling note.');
      return;
    }

    onAdd({
      title: cleanTitle,
      vibe: cleanVibe || 'inspo',
      note: cleanNote,
    });

    setTitle('');
    setVibe('');
    setNote('');
    setError(null);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Save Inspo Idea"
      subtitle="Pin a look or aesthetic to try later."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="inspo-title" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Look title
          </label>
          <input
            id="inspo-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Monochrome campus layer"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <label htmlFor="inspo-vibe" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Vibe tag
          </label>
          <input
            id="inspo-vibe"
            type="text"
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            placeholder="e.g. minimal, desi, golden hour"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <label htmlFor="inspo-note" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Styling notes
          </label>
          <textarea
            id="inspo-note"
            rows={3}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Key pieces, footwear, hair or accessories..."
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A] resize-none"
          />
        </div>

        {error && <p className="text-xs text-[#FF6B4A] font-medium">{error}</p>}

        <div className="flex items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-white/10 text-sm font-medium text-[#D1D1D8] hover:bg-white/5 transition-colors active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-sm font-semibold hover:bg-white transition-colors active:scale-[0.98]"
          >
            Save Idea
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

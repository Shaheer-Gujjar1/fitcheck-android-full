import { useState, type FormEvent } from 'react';
import type { ClosetItem } from '../types/fitcheck';
import { BottomSheet } from './BottomSheet';

interface AddClosetModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: Omit<ClosetItem, 'id'>) => void;
}

const CATEGORY_PRESETS = ['Dress', 'Shoes', 'Bag', 'Accessories', 'Top', 'Bottom'];
const COLOUR_PRESETS = ['Black', 'White', 'Pink', 'Nude', 'Taupe', 'Floral', 'Blue', 'Olive'];

export function AddClosetModal({ open, onClose, onAdd }: AddClosetModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Dress');
  const [colour, setColour] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCategory = category.trim();
    const cleanColour = colour.trim();

    if (!cleanName || !cleanCategory || !cleanColour) {
      setError('Please fill in item name, category, and colour.');
      return;
    }

    onAdd({ name: cleanName, category: cleanCategory, colour: cleanColour });
    setName('');
    setCategory('Dress');
    setColour('');
    setError(null);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Add to Closet"
      subtitle="Keep your wardrobe pieces organized by category and colour."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="closet-name" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Piece name
          </label>
          <input
            id="closet-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Ivory linen blazer"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <label htmlFor="closet-category" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Category
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {CATEGORY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCategory(preset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  category === preset
                    ? 'bg-[#FF4D2A] text-[#0B0B0D] border-[#FF4D2A]'
                    : 'bg-[#1C1C22] text-[#D1D1D8] border-white/10 hover:border-white/20'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            id="closet-category"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Or type a custom category"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <label htmlFor="closet-colour" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Colour
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {COLOUR_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setColour(preset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  colour.toLowerCase() === preset.toLowerCase()
                    ? 'bg-[#F4F4F6] text-[#0B0B0D] border-[#F4F4F6]'
                    : 'bg-[#1C1C22] text-[#D1D1D8] border-white/10 hover:border-white/20'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            id="closet-colour"
            type="text"
            value={colour}
            onChange={(e) => {
              setColour(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Emerald, Nude, Floral"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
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
            Add Piece
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

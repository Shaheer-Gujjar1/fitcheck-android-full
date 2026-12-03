import { Trash, UploadSimple } from '@phosphor-icons/react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { FitLog } from '../types/fitcheck';
import { readAndCompressImage } from '../utils/imageHelper';
import { BottomSheet } from './BottomSheet';

interface AddFitModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (fit: Omit<FitLog, 'id'>) => void;
  initialVibe?: string;
}

const OCCASION_PRESETS = ['Uni', 'Formal', 'Café Day'];
const WEATHER_PRESETS = ['Sunny', 'Mild', 'Evening', 'Breezy', 'Rainy'];

export function AddFitModal({ open, onClose, onAdd, initialVibe = '' }: AddFitModalProps) {
  const [title, setTitle] = useState('');
  const [occasion, setOccasion] = useState('Uni');
  const [weather, setWeather] = useState('Mild');
  const [vibe, setVibe] = useState(initialVibe);
  const [items, setItems] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsReadingPhoto(true);
    try {
      const compressed = await readAndCompressImage(file);
      setPhotoDataUrl(compressed);
      setError(null);
    } catch {
      setError('Could not load that image. Please try another photo.');
    } finally {
      setIsReadingPhoto(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanOccasion = occasion.trim();
    if (!cleanTitle || !cleanOccasion) {
      setError('Fit title and occasion are required.');
      return;
    }

    onAdd({
      title: cleanTitle,
      occasion: cleanOccasion,
      weather: weather.trim() || 'Mild',
      vibe: vibe.trim().replace(/^#/, '') || 'daily',
      items: items.trim() || 'Saved outfit',
      photoDataUrl,
      lastWornAt: new Date().toISOString(),
    });

    setTitle('');
    setOccasion('Uni');
    setWeather('Mild');
    setVibe('');
    setItems('');
    setPhotoDataUrl(null);
    setError(null);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Log Your Fit"
      subtitle="Capture today's look with occasion, weather, vibe, and photo."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fit-title" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Fit title
          </label>
          <input
            id="fit-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g. Rooftop coffee look"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <label htmlFor="fit-occasion" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Occasion
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {OCCASION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setOccasion(preset)}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  occasion === preset
                    ? 'bg-[#FF4D2A] text-[#0B0B0D] border-[#FF4D2A]'
                    : 'bg-[#1C1C22] text-[#D1D1D8] border-white/10 hover:border-white/20'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            id="fit-occasion"
            type="text"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="Uni, Formal, Café Day..."
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="fit-weather" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
              Weather
            </label>
            <input
              id="fit-weather"
              type="text"
              list="weather-presets"
              value={weather}
              onChange={(e) => setWeather(e.target.value)}
              placeholder="Sunny / Evening"
              className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
            />
            <datalist id="weather-presets">
              {WEATHER_PRESETS.map((w) => (
                <option key={w} value={w} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="fit-vibe" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
              Vibe tag
            </label>
            <input
              id="fit-vibe"
              type="text"
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              placeholder="soft / desi / minimal"
              className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3 py-2 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="fit-items" className="block text-xs font-medium text-[#D1D1D8] mb-1.5">
            Pieces worn
          </label>
          <input
            id="fit-items"
            type="text"
            value={items}
            onChange={(e) => setItems(e.target.value)}
            placeholder="e.g. Black embroidered dress + nude heels"
            className="w-full rounded-xl bg-[#1C1C22] border border-white/10 px-3.5 py-2.5 text-sm text-[#F4F4F6] placeholder:text-[#71717A] focus:outline-none focus:border-[#FF4D2A]"
          />
        </div>

        <div>
          <span className="block text-xs font-medium text-[#D1D1D8] mb-1.5">Fit photo (optional)</span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />

          {photoDataUrl ? (
            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-[#1C1C22]">
              <img src={photoDataUrl} alt="Selected fit preview" className="w-full h-44 object-cover" />
              <button
                type="button"
                onClick={() => {
                  setPhotoDataUrl(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B0B0D]/85 backdrop-blur-md text-xs font-medium text-[#F4F4F6] border border-white/15 hover:bg-[#FF4D2A] hover:text-[#0B0B0D] transition-colors"
              >
                <Trash size={14} />
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isReadingPhoto}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border border-dashed border-white/20 bg-[#1C1C22]/60 text-xs font-medium text-[#D1D1D8] hover:border-[#FF4D2A]/70 hover:text-[#F4F4F6] transition-colors"
            >
              <UploadSimple size={16} />
              {isReadingPhoto ? 'Processing photo...' : 'Upload outfit photo from device'}
            </button>
          )}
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
            disabled={isReadingPhoto}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#F4F4F6] text-[#0B0B0D] text-sm font-semibold hover:bg-white transition-colors active:scale-[0.98] disabled:opacity-50"
          >
            Save Fit
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}

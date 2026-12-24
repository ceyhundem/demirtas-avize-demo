import React, { useRef } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { PRESET_MEDIA_OPTIONS } from '../../data/seedData';
import { SafeImage } from '../SafeImage';

interface MediaPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export const MediaPicker: React.FC<MediaPickerProps> = ({
  label,
  value,
  onChange,
  error,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium tracking-[0.06em] text-[#1C1D1F]">
          {label}
        </span>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFileChange}
            aria-label={`${label} dosyası yükle`}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#1C1D1F]/25 bg-white px-3 py-1 text-[11px] tracking-[0.06em] text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.25} />
            <span>Görsel Yükle</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Görseli kaldır"
              className="inline-flex min-h-[34px] items-center justify-center border border-[#1C1D1F]/15 bg-white px-2.5 text-[#1C1D1F]/60 transition-colors hover:border-[#9B2C2C] hover:text-[#9B2C2C]"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="aspect-[4/3] overflow-hidden border border-[#1C1D1F]/15 bg-[#EFECE6] sm:col-span-5">
          <SafeImage src={value} alt={label} tone="light" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-2.5 sm:col-span-7">
          <label className="text-[11px] tracking-[0.06em] text-[#1C1D1F]/55">
            Hazır galeriden veya teknik çizimlerden seçin
          </label>
          <select
            value={PRESET_MEDIA_OPTIONS.some((o) => o.value === value) ? value : ''}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            aria-label={`${label} hazır görsel seçimi`}
            className="w-full border border-[#1C1D1F]/20 bg-white px-3 py-2 text-xs text-[#1C1D1F] focus:border-[#C9A25E] focus:outline-none"
          >
            <option value="">Seçiniz...</option>
            {PRESET_MEDIA_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={value.startsWith('data:') ? 'Yüklenen yerel görsel' : value}
            readOnly={value.startsWith('data:')}
            onChange={(e) => {
              if (!value.startsWith('data:')) onChange(e.target.value);
            }}
            placeholder="veya görsel URL yolu girin"
            className="w-full border border-[#1C1D1F]/15 bg-white px-3 py-2 text-xs text-[#1C1D1F]/80 focus:border-[#C9A25E] focus:outline-none"
          />
        </div>
      </div>

      {error && <p className="text-xs text-[#9B2C2C]">{error}</p>}
    </div>
  );
};

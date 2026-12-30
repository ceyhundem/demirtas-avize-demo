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
        <span className="text-xs font-semibold text-slate-800">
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
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-amber-300 hover:bg-amber-50/70 hover:text-slate-900"
          >
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Görsel Yükle</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Görseli kaldır"
              className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#E5E7EB] bg-slate-50 sm:col-span-5">
          <SafeImage src={value} alt={label} tone="light" className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-2.5 sm:col-span-7">
          <label className="text-[11px] font-medium text-slate-500">
            Hazır galeriden veya teknik çizimlerden seçin
          </label>
          <select
            value={PRESET_MEDIA_OPTIONS.some((o) => o.value === value) ? value : ''}
            onChange={(e) => {
              if (e.target.value) onChange(e.target.value);
            }}
            aria-label={`${label} hazır görsel seçimi`}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-slate-800 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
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
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-xs text-slate-700 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
          />
        </div>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
};

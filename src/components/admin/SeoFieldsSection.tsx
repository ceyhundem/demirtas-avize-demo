import React from 'react';
import { SeoMetadata } from '../../types/catalog';
import { slugify, suggestMetaTitle } from '../../utils/catalogLogic';

interface SeoFieldsSectionProps {
  seo: SeoMetadata;
  sourceNameTr: string;
  slugError?: string;
  onChange: (next: SeoMetadata) => void;
}

export const SeoFieldsSection: React.FC<SeoFieldsSectionProps> = ({
  seo,
  sourceNameTr,
  slugError,
  onChange,
}) => {
  const suggestedTitle = suggestMetaTitle(sourceNameTr || 'Ürün Adı');

  return (
    <div className="space-y-5">
      <div className="border-b border-[#E5E7EB] pb-3">
        <p className="text-xs leading-relaxed text-slate-500">
          Arama motoru görünümü ve bağlantı yapısı için URL slug, meta başlık, açıklama ve görsel alt metni bilgilerini düzenleyin.
        </p>
      </div>

      {/* URL Slug */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-slug" className="text-xs font-medium text-slate-700">
            URL Slug
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, slug: slugify(sourceNameTr) })}
            className="text-[11px] font-medium text-amber-700 underline-offset-4 hover:text-amber-800 hover:underline"
          >
            Türkçe addan oluştur
          </button>
        </div>
        <input
          id="seo-slug"
          type="text"
          value={seo.slug}
          onChange={(e) => onChange({ ...seo, slug: e.target.value })}
          placeholder="ornek-urun-adi"
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
        />
        {slugError && <p className="mt-1.5 text-xs text-rose-600">{slugError}</p>}
      </div>

      {/* Meta Title */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-title" className="text-xs font-medium text-slate-700">
            Meta Başlık (Meta Title)
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, metaTitle: suggestedTitle })}
            className="text-[11px] font-medium text-amber-700 underline-offset-4 hover:text-amber-800 hover:underline"
          >
            Öneriyi uygula
          </button>
        </div>
        <input
          id="seo-meta-title"
          type="text"
          value={seo.metaTitle}
          onChange={(e) => onChange({ ...seo, metaTitle: e.target.value })}
          placeholder={suggestedTitle}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
        />
        <p className="mt-1.5 text-[11px] text-slate-400">
          Önerilen format: <span className="font-medium text-slate-600">{suggestedTitle}</span>
        </p>
      </div>

      {/* Meta Description */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-desc" className="text-xs font-medium text-slate-700">
            Meta Açıklama (Meta Description)
          </label>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 tabular-nums text-[11px] font-medium text-slate-500">
            {seo.metaDescription.length} / 160
          </span>
        </div>
        <textarea
          id="seo-meta-desc"
          rows={3}
          value={seo.metaDescription}
          onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
          placeholder="Samsun İlkadım showroomumuzda sergilenen..."
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
        />
      </div>

      {/* Image Alt Text */}
      <div>
        <label htmlFor="seo-image-alt" className="mb-1.5 block text-xs font-medium text-slate-700">
          Görsel Alt Metni (Image Alt Text)
        </label>
        <input
          id="seo-image-alt"
          type="text"
          value={seo.imageAlt}
          onChange={(e) => onChange({ ...seo, imageAlt: e.target.value })}
          placeholder={`${sourceNameTr || 'Ürün'} — Demirtaş Aydınlatma`}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-all focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/15"
        />
      </div>

      {/* Modern Search Snippet Preview */}
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-4">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          Arama Sonucu Önizlemesi
        </p>
        <p className="truncate text-sm font-medium text-blue-700">
          {seo.metaTitle.trim() || suggestedTitle}
        </p>
        <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-700">
          demirtasaydinlatma.com/{seo.slug || slugify(sourceNameTr) || 'ornek'}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {seo.metaDescription.trim() ||
            'Demirtaş Aydınlatma — Pazar, 55070 İlkadım / Samsun mimari aydınlatma showroom ve kataloğu.'}
        </p>
      </div>
    </div>
  );
};

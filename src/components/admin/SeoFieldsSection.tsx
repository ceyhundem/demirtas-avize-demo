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
      <div className="border-b border-[#E4DFD6] pb-3">
        <p className="text-xs leading-relaxed text-[#1C1D1F]/60">
          Arama motoru görünümü ve bağlantı yapısı için URL slug, meta başlık, açıklama ve görsel alt metni bilgilerini düzenleyin.
        </p>
      </div>

      {/* URL Slug */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-slug" className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/80">
            URL Slug
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, slug: slugify(sourceNameTr) })}
            className="text-[11px] font-medium text-[#8E6F3A] underline-offset-4 hover:underline"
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
          className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
        {slugError && <p className="mt-1.5 text-xs text-[#8B3A3A]">{slugError}</p>}
      </div>

      {/* Meta Title */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-title" className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/80">
            Meta Başlık (Meta Title)
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, metaTitle: suggestedTitle })}
            className="text-[11px] font-medium text-[#8E6F3A] underline-offset-4 hover:underline"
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
          className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] text-[#1C1D1F]/50">
          Önerilen format: <span className="font-medium text-[#1C1D1F]/78">{suggestedTitle}</span>
        </p>
      </div>

      {/* Meta Description */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-desc" className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/80">
            Meta Açıklama (Meta Description)
          </label>
          <span className="rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 tabular-nums text-[10px] font-medium text-[#1C1D1F]/60">
            {seo.metaDescription.length} / 160
          </span>
        </div>
        <textarea
          id="seo-meta-desc"
          rows={3}
          value={seo.metaDescription}
          onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
          placeholder="Samsun İlkadım showroomumuzda sergilenen..."
          className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
      </div>

      {/* Image Alt Text */}
      <div>
        <label htmlFor="seo-image-alt" className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/80">
          Görsel Alt Metni (Image Alt Text)
        </label>
        <input
          id="seo-image-alt"
          type="text"
          value={seo.imageAlt}
          onChange={(e) => onChange({ ...seo, imageAlt: e.target.value })}
          placeholder={`${sourceNameTr || 'Ürün'} — Demirtaş Aydınlatma`}
          className="w-full rounded-md border border-[#E4DFD6] bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
      </div>

      {/* Editorial Search Snippet Preview */}
      <div className="rounded-md border border-[#E4DFD6] bg-[#F5F3EF] p-4">
        <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1C1D1F]/48">
          Arama Sonucu Önizlemesi
        </p>
        <p className="truncate text-sm font-medium text-[#1C1D1F]">
          {seo.metaTitle.trim() || suggestedTitle}
        </p>
        <p className="mt-0.5 truncate text-[11px] font-medium text-[#8E6F3A]">
          demirtasaydinlatma.com/{seo.slug || slugify(sourceNameTr) || 'ornek'}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#1C1D1F]/65">
          {seo.metaDescription.trim() ||
            'Demirtaş Aydınlatma — Pazar, 55070 İlkadım / Samsun mimari aydınlatma showroom ve kataloğu.'}
        </p>
      </div>
    </div>
  );
};

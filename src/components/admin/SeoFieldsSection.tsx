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
      <div className="border-b border-[#1C1D1F]/10 pb-3">
        <p className="text-xs leading-relaxed text-[#1C1D1F]/60">
          Arama motoru görünümü ve bağlantı yapısı için URL slug, meta başlık, açıklama ve görsel alt metni bilgilerini düzenleyin.
        </p>
      </div>

      {/* URL Slug */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-slug" className="text-xs font-medium tracking-[0.06em] text-[#1C1D1F]">
            URL Slug
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, slug: slugify(sourceNameTr) })}
            className="text-[11px] tracking-[0.06em] text-[#8E6F3A] underline-offset-4 hover:underline"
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
          className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
        {slugError && <p className="mt-1.5 text-xs text-[#9B2C2C]">{slugError}</p>}
      </div>

      {/* Meta Title */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-title" className="text-xs font-medium tracking-[0.06em] text-[#1C1D1F]">
            Meta Başlık (Meta Title)
          </label>
          <button
            type="button"
            onClick={() => onChange({ ...seo, metaTitle: suggestedTitle })}
            className="text-[11px] tracking-[0.06em] text-[#8E6F3A] underline-offset-4 hover:underline"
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
          className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
        <p className="mt-1.5 text-[11px] text-[#1C1D1F]/50">
          Önerilen format: <span className="text-[#1C1D1F]/75">{suggestedTitle}</span>
        </p>
      </div>

      {/* Meta Description */}
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="seo-meta-desc" className="text-xs font-medium tracking-[0.06em] text-[#1C1D1F]">
            Meta Açıklama (Meta Description)
          </label>
          <span className="tabular-nums text-[11px] text-[#1C1D1F]/50">
            {seo.metaDescription.length} / 160
          </span>
        </div>
        <textarea
          id="seo-meta-desc"
          rows={3}
          value={seo.metaDescription}
          onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })}
          placeholder="Samsun İlkadım showroomumuzda sergilenen..."
          className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
      </div>

      {/* Image Alt Text */}
      <div>
        <label htmlFor="seo-image-alt" className="mb-1.5 block text-xs font-medium tracking-[0.06em] text-[#1C1D1F]">
          Görsel Alt Metni (Image Alt Text)
        </label>
        <input
          id="seo-image-alt"
          type="text"
          value={seo.imageAlt}
          onChange={(e) => onChange({ ...seo, imageAlt: e.target.value })}
          placeholder={`${sourceNameTr || 'Ürün'} — Demirtaş Aydınlatma`}
          className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
        />
      </div>

      {/* Minimal Search Snippet Preview */}
      <div className="border border-[#E5E5E2] bg-[#F4F4F2] p-4">
        <p className="mb-1 text-[10px] tracking-[0.14em] text-[#1C1D1F]/45">
          ARAMA SONUCU ÖNİZLEMESİ
        </p>
        <p className="truncate text-sm font-medium text-[#1C1D1F]">
          {seo.metaTitle.trim() || suggestedTitle}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-[#8E6F3A]">
          demirtasaydinlatma.com/{seo.slug || slugify(sourceNameTr) || 'ornek'}
        </p>
        <p className="mt-1 line-clamp-2 text-xs text-[#1C1D1F]/65">
          {seo.metaDescription.trim() ||
            'Demirtaş Aydınlatma — Pazar, 55070 İlkadım / Samsun mimari aydınlatma showroom ve kataloğu.'}
        </p>
      </div>
    </div>
  );
};

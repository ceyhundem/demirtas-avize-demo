import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3 } from 'lucide-react';
import { Category, Product } from '../../types/catalog';
import { buildSeoAuditItems } from '../../utils/catalogLogic';

interface SeoCenterViewProps {
  categories: Category[];
  products: Product[];
  onEditProductSeo: (product: Product) => void;
  onEditCategorySeo: (category: Category) => void;
}

type SeoFilter = 'all' | 'missing' | 'complete';

export const SeoCenterView: React.FC<SeoCenterViewProps> = ({
  categories,
  products,
  onEditProductSeo,
  onEditCategorySeo,
}) => {
  const [filter, setFilter] = useState<SeoFilter>('all');

  const auditItems = useMemo(
    () => buildSeoAuditItems(categories, products),
    [categories, products]
  );

  const summary = useMemo(() => {
    const complete = auditItems.filter((i) => i.complete).length;
    const missingTitle = auditItems.filter((i) => !i.hasMetaTitle).length;
    const missingDesc = auditItems.filter((i) => !i.hasMetaDescription).length;
    const missingAlt = auditItems.filter((i) => !i.hasImageAlt).length;
    return { complete, missingTitle, missingDesc, missingAlt };
  }, [auditItems]);

  const filtered = useMemo(() => {
    if (filter === 'missing') return auditItems.filter((i) => !i.complete);
    if (filter === 'complete') return auditItems.filter((i) => i.complete);
    return auditItems;
  }, [auditItems, filter]);

  const handleEdit = (item: (typeof auditItems)[number]) => {
    if (item.kind === 'product') {
      const target = products.find((p) => p.id === item.id);
      if (target) onEditProductSeo(target);
    } else {
      const target = categories.find((c) => c.id === item.id);
      if (target) onEditCategorySeo(target);
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="border border-[#E5E5E2] bg-white p-5">
          <p className="text-xs text-[#1C1D1F]/60">Tamamlanan</p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.complete} / {auditItems.length}
          </p>
        </div>
        <div className="border border-[#E5E5E2] bg-white p-5">
          <p className="text-xs text-[#1C1D1F]/60">Eksik Meta Başlık</p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingTitle}
          </p>
        </div>
        <div className="border border-[#E5E5E2] bg-white p-5">
          <p className="text-xs text-[#1C1D1F]/60">Eksik Meta Açıklama</p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingDesc}
          </p>
        </div>
        <div className="border border-[#E5E5E2] bg-white p-5">
          <p className="text-xs text-[#1C1D1F]/60">Eksik Görsel Alt Metni</p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingAlt}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E2] bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'all', label: `Tümü (${auditItems.length})` },
              {
                id: 'missing',
                label: `Eksik Alanı Olan (${auditItems.length - summary.complete})`,
              },
              { id: 'complete', label: `Tamamlanan (${summary.complete})` },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id)}
              className={`px-3 py-1.5 text-xs transition-colors ${
                filter === btn.id
                  ? 'bg-[#161616] text-[#EDEBE6]'
                  : 'bg-[#F4F4F2] text-[#1C1D1F]/70 hover:text-[#1C1D1F]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#1C1D1F]/50">
          Düzenle butonuna tıklayarak ilgili kaydın SEO Ayarları sekmesine doğrudan geçebilirsiniz.
        </p>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto border border-[#E5E5E2] bg-white">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E5E2] bg-[#F4F4F2]/70 text-[11px] font-medium tracking-[0.08em] text-[#1C1D1F]/60">
              <th className="px-5 py-3.5">Kayıt Adı</th>
              <th className="px-4 py-3.5">Tür</th>
              <th className="px-4 py-3.5">URL Slug</th>
              <th className="px-4 py-3.5 text-center">Meta Başlık</th>
              <th className="px-4 py-3.5 text-center">Meta Açıklama</th>
              <th className="px-4 py-3.5 text-center">Alt Metin</th>
              <th className="px-5 py-3.5 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E2] text-sm">
            {filtered.map((item) => (
              <tr key={`${item.kind}-${item.id}`} className="hover:bg-[#F4F4F2]/45">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#1C1D1F]">{item.nameTr}</p>
                  {item.sku && (
                    <p className="tabular-nums text-[11px] text-[#1C1D1F]/50">{item.sku}</p>
                  )}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#1C1D1F]/65">
                  {item.kind === 'product' ? 'Ürün' : 'Kategori'}
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-[#1C1D1F]/65">
                  /{item.slug}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaTitle ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#1C1D1F]/80">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8E6F3A]" strokeWidth={1.5} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#9B2C2C]">
                      <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaDescription ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#1C1D1F]/80">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8E6F3A]" strokeWidth={1.5} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#9B2C2C]">
                      <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasImageAlt ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[#1C1D1F]/80">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8E6F3A]" strokeWidth={1.5} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-[#9B2C2C]">
                      <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex h-8 items-center gap-1.5 border border-[#E5E5E2] bg-white px-3 text-xs text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                  >
                    <Edit3 className="h-3 w-3" strokeWidth={1.35} />
                    <span>SEO Düzenle</span>
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-[#1C1D1F]/55">
                  Bu filtreye uygun kayıt bulunamadı.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

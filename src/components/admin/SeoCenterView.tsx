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
        <div className="rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/55">
            Tamamlanan
          </p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#2E543F]">
            {summary.complete}
            <span className="ml-1 text-base font-normal text-[#1C1D1F]/40">
              / {auditItems.length}
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/55">
            Eksik Meta Başlık
          </p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingTitle}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/55">
            Eksik Meta Açıklama
          </p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingDesc}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/55">
            Eksik Görsel Alt Metni
          </p>
          <p className="mt-2 text-2xl font-medium tabular-nums text-[#1C1D1F]">
            {summary.missingAlt}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] px-5 py-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[#E4DFD6] bg-[#F5F3EF] p-1">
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
              className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === btn.id
                  ? 'bg-[#161616] text-[#EDEBE6]'
                  : 'text-[#1C1D1F]/68 hover:text-[#1C1D1F]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#1C1D1F]/52">
          Düzenle butonuna tıklayarak ilgili kaydın SEO Ayarları sekmesine doğrudan geçebilirsiniz.
        </p>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-lg border border-[#E4DFD6] bg-[#FCFBFA]">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E4DFD6] bg-[#F5F3EF]/85 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1C1D1F]/58">
              <th className="px-5 py-3.5">Kayıt Adı</th>
              <th className="px-4 py-3.5">Tür</th>
              <th className="px-4 py-3.5">URL Slug</th>
              <th className="px-4 py-3.5 text-center">Meta Başlık</th>
              <th className="px-4 py-3.5 text-center">Meta Açıklama</th>
              <th className="px-4 py-3.5 text-center">Alt Metin</th>
              <th className="px-5 py-3.5 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE8E0] text-sm">
            {filtered.map((item) => (
              <tr key={`${item.kind}-${item.id}`} className="transition-colors hover:bg-[#F5F3EF]/60">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#1C1D1F]">{item.nameTr}</p>
                  {item.sku && (
                    <p className="font-mono tabular-nums text-[11px] text-[#1C1D1F]/48">{item.sku}</p>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 text-[10px] font-medium text-[#1C1D1F]/72">
                    {item.kind === 'product' ? 'Ürün' : 'Kategori'}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-[#1C1D1F]/62">
                  /{item.slug}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaTitle ? (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#3E6B52]/25 bg-[#3E6B52]/10 px-2 py-0.5 text-[10px] font-medium text-[#2E543F]">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#8B3A3A]/25 bg-[#8B3A3A]/10 px-2 py-0.5 text-[10px] font-medium text-[#8B3A3A]">
                      <AlertCircle className="h-3 w-3" strokeWidth={1.75} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaDescription ? (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#3E6B52]/25 bg-[#3E6B52]/10 px-2 py-0.5 text-[10px] font-medium text-[#2E543F]">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#8B3A3A]/25 bg-[#8B3A3A]/10 px-2 py-0.5 text-[10px] font-medium text-[#8B3A3A]">
                      <AlertCircle className="h-3 w-3" strokeWidth={1.75} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasImageAlt ? (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#3E6B52]/25 bg-[#3E6B52]/10 px-2 py-0.5 text-[10px] font-medium text-[#2E543F]">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={1.75} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-sm border border-[#8B3A3A]/25 bg-[#8B3A3A]/10 px-2 py-0.5 text-[10px] font-medium text-[#8B3A3A]">
                      <AlertCircle className="h-3 w-3" strokeWidth={1.75} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-white px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E] hover:text-[#1C1D1F]"
                  >
                    <Edit3 className="h-3 w-3" strokeWidth={1.6} />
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

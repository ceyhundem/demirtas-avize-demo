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
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Tamamlanan</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-emerald-700">
            {summary.complete}
            <span className="ml-1 text-base font-normal text-slate-400">
              / {auditItems.length}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Eksik Meta Başlık</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {summary.missingTitle}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Eksik Meta Açıklama</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {summary.missingDesc}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Eksik Görsel Alt Metni</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
            {summary.missingAlt}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-3 shadow-sm">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F1F3F5] p-1">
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
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                filter === btn.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          Düzenle butonuna tıklayarak ilgili kaydın SEO Ayarları sekmesine doğrudan geçebilirsiniz.
        </p>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <table className="w-full min-w-[740px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
              <th className="px-5 py-3.5">Kayıt Adı</th>
              <th className="px-4 py-3.5">Tür</th>
              <th className="px-4 py-3.5">URL Slug</th>
              <th className="px-4 py-3.5 text-center">Meta Başlık</th>
              <th className="px-4 py-3.5 text-center">Meta Açıklama</th>
              <th className="px-4 py-3.5 text-center">Alt Metin</th>
              <th className="px-5 py-3.5 text-right">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F5] text-sm">
            {filtered.map((item) => (
              <tr key={`${item.kind}-${item.id}`} className="transition-colors hover:bg-[#F8F9FA]">
                <td className="px-5 py-3.5">
                  <p className="font-medium text-slate-900">{item.nameTr}</p>
                  {item.sku && (
                    <p className="font-mono tabular-nums text-[11px] text-slate-400">{item.sku}</p>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.kind === 'product' ? 'Ürün' : 'Kategori'}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                  /{item.slug}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaTitle ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
                      <AlertCircle className="h-3 w-3" strokeWidth={2} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasMetaDescription ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
                      <AlertCircle className="h-3 w-3" strokeWidth={2} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {item.hasImageAlt ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
                      <span>Tamam</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
                      <AlertCircle className="h-3 w-3" strokeWidth={2} />
                      <span>Eksik</span>
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50/70 hover:text-slate-900"
                  >
                    <Edit3 className="h-3 w-3" strokeWidth={1.75} />
                    <span>SEO Düzenle</span>
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-500">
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

import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  FolderTree,
  Image as ImageIcon,
  Lamp,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  ActivityLogEntry,
  Category,
  Product,
} from '../../types/catalog';
import {
  calculateCatalogMetrics,
  findCategoryById,
} from '../../utils/catalogLogic';
import { SafeImage } from '../SafeImage';

interface AdminOverviewProps {
  categories: Category[];
  products: Product[];
  activityLog: ActivityLogEntry[];
  canManageProducts: boolean;
  canManageSeo: boolean;
  onGoToProducts: () => void;
  onEditProduct: (product: Product) => void;
  onGoToSeo: () => void;
}

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function getActivityMeta(action: ActivityLogEntry['action']) {
  switch (action) {
    case 'product_added':
    case 'category_added':
      return {
        icon: <Plus className="h-3.5 w-3.5 text-amber-600" strokeWidth={2} />,
        bg: 'bg-amber-50',
      };
    case 'product_deleted':
    case 'category_deleted':
      return {
        icon: <Trash2 className="h-3.5 w-3.5 text-rose-600" strokeWidth={1.75} />,
        bg: 'bg-rose-50',
      };
    case 'catalog_reset':
      return {
        icon: <RefreshCw className="h-3.5 w-3.5 text-slate-600" strokeWidth={1.75} />,
        bg: 'bg-slate-100',
      };
    default:
      return {
        icon: <Edit3 className="h-3.5 w-3.5 text-blue-600" strokeWidth={1.75} />,
        bg: 'bg-blue-50',
      };
  }
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  categories,
  products,
  activityLog,
  canManageProducts,
  canManageSeo,
  onGoToProducts,
  onEditProduct,
  onGoToSeo,
}) => {
  const metrics = calculateCatalogMetrics(categories, products);

  const recentProducts = [...products]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const isSeoComplete = (() => {
    const parts = metrics.seoCompletionRatio.split('/').map((s) => Number(s.trim()));
    return parts.length === 2 && parts[1] > 0 && parts[0] === parts[1];
  })();

  const kpiCards = [
    {
      label: 'Toplam Ürün',
      value: metrics.totalProducts,
      badge: 'Aktif',
      badgeClass: 'bg-amber-50 text-amber-700 ring-amber-200/70',
      iconBg: 'bg-amber-50 text-amber-600',
      hint: 'Katalogdaki sergilenen modeller',
      icon: Lamp,
      onClick: onGoToProducts,
    },
    {
      label: 'Aktif Kategori',
      value: metrics.activeCategories,
      badge: 'Vitrin',
      badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200/80',
      iconBg: 'bg-slate-100 text-slate-700',
      hint: 'Koleksiyon grupları',
      icon: FolderTree,
      onClick: undefined,
    },
    {
      label: 'SEO Tamamlanan',
      value: metrics.seoCompletionRatio,
      badge: isSeoComplete ? 'Tam' : 'İzleniyor',
      badgeClass: isSeoComplete
        ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/70'
        : 'bg-amber-50 text-amber-700 ring-amber-200/70',
      iconBg: 'bg-emerald-50 text-emerald-600',
      hint: 'Meta başlık ve açıklama oranı',
      icon: CheckCircle2,
      onClick: canManageSeo ? onGoToSeo : undefined,
    },
    {
      label: 'Toplam Görsel',
      value: metrics.totalImages,
      badge: 'Medya',
      badgeClass: 'bg-blue-50 text-blue-700 ring-blue-200/70',
      iconBg: 'bg-blue-50 text-blue-600',
      hint: 'Kapak ve galeri görseli',
      icon: ImageIcon,
      onClick: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner — Matte Slate-Black with luminous ambient glow */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0F1115] px-7 py-8 text-white shadow-sm md:px-10 md:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(245,158,11,0.38) 0%, rgba(15,17,21,0) 68%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(99,102,241,0.35) 0%, rgba(15,17,21,0) 70%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Operasyon Merkezi
            </span>
            <h2 className="mt-4 text-[clamp(1.6rem,2.6vw,2.15rem)] font-semibold tracking-tight text-white leading-tight">
              Katalog Yönetimine Hoş Geldiniz
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Yetkiniz dahilindeki ürün, kategori ve SEO işlemlerini tek bir modern kontrol merkezinden yönetin.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToProducts}
            className="group inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-medium text-[#0F1115] shadow-sm transition-all hover:bg-amber-400 whitespace-nowrap"
          >
            <span>Ürünleri Yönet</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </button>
        </div>
      </section>

      {/* 4 KPI Stat Cards Row */}
      <section aria-label="Katalog İstatistikleri" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const clickable = Boolean(card.onClick);
          const content = (
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}>
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset ${card.badgeClass}`}>
                  {card.badge}
                </span>
              </div>
              <div className="mt-5">
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-slate-900">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-400">{card.hint}</p>
              </div>
            </div>
          );

          if (clickable && card.onClick) {
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="w-full rounded-2xl border border-[#E5E7EB] bg-white p-5 text-left shadow-sm transition-all hover:border-amber-300 hover:shadow-md"
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm"
            >
              {content}
            </div>
          );
        })}
      </section>

      {/* Two-Column Bottom Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Son Eklenen Ürünler */}
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Son Eklenen Ürünler</h3>
            <button
              type="button"
              onClick={onGoToProducts}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50 hover:text-amber-800"
            >
              <span>Tümünü Gör</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-[#F1F3F5]">
            {recentProducts.map((product) => {
              const cat = findCategoryById(categories, product.categoryId);
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-[#F8F9FA]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-slate-50">
                      <SafeImage
                        src={product.coverImage}
                        alt={product.name.tr}
                        tone="light"
                        compact
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {product.name.tr}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          {product.sku}
                        </span>
                        {cat && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                            {cat.name.tr}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {canManageProducts && (
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-amber-300 hover:bg-amber-50/60 hover:text-slate-900"
                    >
                      <Edit3 className="h-3 w-3" strokeWidth={1.75} />
                      <span>Düzenle</span>
                    </button>
                  )}
                </div>
              );
            })}
            {recentProducts.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-slate-500">
                Henüz eklenmiş ürün bulunmuyor.
              </p>
            )}
          </div>
        </div>

        {/* Right: Son İşlemler */}
        <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
            <h3 className="text-sm font-semibold text-slate-900">Son İşlemler</h3>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 tabular-nums text-[11px] font-medium text-slate-600">
              {activityLog.length} kayıt
            </span>
          </div>

          <ul className="divide-y divide-[#F1F3F5]">
            {activityLog.slice(0, 7).map((entry) => {
              const meta = getActivityMeta(entry.action);
              return (
                <li key={entry.id} className="flex items-start gap-3.5 px-6 py-3.5 transition-colors hover:bg-[#F8F9FA]">
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.bg}`}>
                    {meta.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-slate-900">
                      {entry.label}
                    </p>
                    {entry.detail && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {entry.detail}
                      </p>
                    )}
                    <p className="mt-1 tabular-nums text-[11px] text-slate-400">
                      {formatRelativeTime(entry.timestamp)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
};

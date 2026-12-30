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
        icon: <Plus className="h-3.5 w-3.5 text-[#8E6F3A]" strokeWidth={1.75} />,
        bg: 'bg-[#C9A25E]/14',
      };
    case 'product_deleted':
    case 'category_deleted':
      return {
        icon: <Trash2 className="h-3.5 w-3.5 text-[#8B3A3A]" strokeWidth={1.6} />,
        bg: 'bg-[#8B3A3A]/10',
      };
    case 'catalog_reset':
      return {
        icon: <RefreshCw className="h-3.5 w-3.5 text-[#1C1D1F]/70" strokeWidth={1.6} />,
        bg: 'bg-[#EFECE6]',
      };
    default:
      return {
        icon: <Edit3 className="h-3.5 w-3.5 text-[#1C1D1F]/75" strokeWidth={1.6} />,
        bg: 'bg-[#EFECE6]',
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
      badgeClass: 'border-[#C9A25E]/35 bg-[#C9A25E]/10 text-[#8E6F3A]',
      iconBg: 'bg-[#F3EFE8] text-[#8E6F3A]',
      hint: 'Katalogdaki sergilenen modeller',
      icon: Lamp,
      onClick: onGoToProducts,
    },
    {
      label: 'Aktif Kategori',
      value: metrics.activeCategories,
      badge: 'Vitrin',
      badgeClass: 'border-[#E4DFD6] bg-[#F5F3EF] text-[#1C1D1F]/70',
      iconBg: 'bg-[#F3EFE8] text-[#1C1D1F]/75',
      hint: 'Koleksiyon grupları',
      icon: FolderTree,
      onClick: undefined,
    },
    {
      label: 'SEO Tamamlanan',
      value: metrics.seoCompletionRatio,
      badge: isSeoComplete ? 'Tam' : 'İzleniyor',
      badgeClass: isSeoComplete
        ? 'border-[#3E6B52]/25 bg-[#3E6B52]/10 text-[#2E543F]'
        : 'border-[#C9A25E]/35 bg-[#C9A25E]/10 text-[#8E6F3A]',
      iconBg: isSeoComplete ? 'bg-[#3E6B52]/10 text-[#2E543F]' : 'bg-[#F3EFE8] text-[#8E6F3A]',
      hint: 'Meta başlık ve açıklama oranı',
      icon: CheckCircle2,
      onClick: canManageSeo ? onGoToSeo : undefined,
    },
    {
      label: 'Toplam Görsel',
      value: metrics.totalImages,
      badge: 'Medya',
      badgeClass: 'border-[#E4DFD6] bg-[#F5F3EF] text-[#1C1D1F]/70',
      iconBg: 'bg-[#F3EFE8] text-[#1C1D1F]/75',
      hint: 'Kapak ve galeri görseli',
      icon: ImageIcon,
      onClick: undefined,
    },
  ];

  return (
    <div className="space-y-7">
      {/* Welcome Banner — Deep Matte Anthracite with subtle warm brass glow */}
      <section className="relative overflow-hidden rounded-lg border border-[#161616]/15 bg-[#161616] px-7 py-9 text-[#EDEBE6] md:px-10 md:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-24 h-80 w-80 rounded-full opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(201,162,94,0.45) 0%, rgba(22,22,22,0) 70%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C9A25E]">
              <span className="h-px w-5 bg-[#C9A25E]" />
              Operasyon Merkezi
            </span>
            <h2 className="admin-serif mt-3 text-[clamp(1.9rem,3vw,2.55rem)] font-normal leading-tight text-[#EDEBE6]">
              Katalog Yönetimine Hoş Geldiniz
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#EDEBE6]/68">
              Yetkiniz dahilindeki ürün, kategori ve SEO işlemlerini tek bir zarif yönetim merkezinden düzenleyin.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToProducts}
            className="group inline-flex min-h-[42px] shrink-0 items-center gap-2.5 rounded-md border border-[#C9A25E] bg-[#C9A25E] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#161616] transition-colors hover:bg-transparent hover:text-[#EDEBE6] whitespace-nowrap"
          >
            <span>Ürünleri Yönet</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.6}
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
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${card.iconBg}`}>
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.5} />
                </span>
                <span className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] ${card.badgeClass}`}>
                  {card.badge}
                </span>
              </div>
              <div className="mt-5">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#1C1D1F]/55">
                  {card.label}
                </p>
                <p className="mt-1.5 text-3xl font-medium tabular-nums tracking-tight text-[#1C1D1F]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#1C1D1F]/48">{card.hint}</p>
              </div>
            </div>
          );

          if (clickable && card.onClick) {
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="w-full rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5 text-left transition-colors hover:border-[#C9A25E]"
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={card.label}
              className="rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] p-5"
            >
              {content}
            </div>
          );
        })}
      </section>

      {/* Two-Column Bottom Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Son Eklenen Ürünler */}
        <div className="overflow-hidden rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4DFD6] px-6 py-4">
            <h3 className="admin-serif text-xl font-normal text-[#1C1D1F]">Son Eklenen Ürünler</h3>
            <button
              type="button"
              onClick={onGoToProducts}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E6F3A] transition-colors hover:text-[#1C1D1F]"
            >
              <span>Tümünü Gör</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="divide-y divide-[#ECE8E0]">
            {recentProducts.map((product) => {
              const cat = findCategoryById(categories, product.categoryId);
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-[#F5F3EF]/65"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="aspect-[4/3] w-14 shrink-0 overflow-hidden rounded-md border border-[#E4DFD6] bg-[#F5F3EF]">
                      <SafeImage
                        src={product.coverImage}
                        alt={product.name.tr}
                        tone="light"
                        compact
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#1C1D1F]">
                        {product.name.tr}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#1C1D1F]/55">
                        <span className="font-mono text-[11px] tabular-nums">{product.sku}</span>
                        {cat && (
                          <span className="inline-flex items-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 text-[10px] font-medium text-[#1C1D1F]/72">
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
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-white px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E] hover:text-[#1C1D1F]"
                    >
                      <Edit3 className="h-3 w-3" strokeWidth={1.6} />
                      <span>Düzenle</span>
                    </button>
                  )}
                </div>
              );
            })}
            {recentProducts.length === 0 && (
              <p className="px-6 py-10 text-center text-sm text-[#1C1D1F]/55">
                Henüz eklenmiş ürün bulunmuyor.
              </p>
            )}
          </div>
        </div>

        {/* Right: Son İşlemler */}
        <div className="overflow-hidden rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E4DFD6] px-6 py-4">
            <h3 className="admin-serif text-xl font-normal text-[#1C1D1F]">Son İşlemler</h3>
            <span className="rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 tabular-nums text-[10px] font-medium text-[#1C1D1F]/65">
              {activityLog.length} kayıt
            </span>
          </div>

          <ul className="divide-y divide-[#ECE8E0]">
            {activityLog.slice(0, 7).map((entry) => {
              const meta = getActivityMeta(entry.action);
              return (
                <li key={entry.id} className="flex items-start gap-3.5 px-6 py-3.5 transition-colors hover:bg-[#F5F3EF]/55">
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${meta.bg}`}>
                    {meta.icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium text-[#1C1D1F]">
                      {entry.label}
                    </p>
                    {entry.detail && (
                      <p className="mt-0.5 truncate text-xs text-[#1C1D1F]/55">
                        {entry.detail}
                      </p>
                    )}
                    <p className="mt-1 tabular-nums text-[11px] text-[#1C1D1F]/42">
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

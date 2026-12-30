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

function getActivityIcon(action: ActivityLogEntry['action']) {
  switch (action) {
    case 'product_added':
    case 'category_added':
      return <Plus className="h-3.5 w-3.5 text-[#8E6F3A]" strokeWidth={1.5} />;
    case 'product_deleted':
    case 'category_deleted':
      return <Trash2 className="h-3.5 w-3.5 text-[#9B2C2C]" strokeWidth={1.5} />;
    case 'catalog_reset':
      return <RefreshCw className="h-3.5 w-3.5 text-[#1C1D1F]/70" strokeWidth={1.5} />;
    default:
      return <Edit3 className="h-3.5 w-3.5 text-[#1C1D1F]/70" strokeWidth={1.5} />;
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

  const kpiCards = [
    {
      label: 'Toplam Ürün',
      value: metrics.totalProducts,
      hint: 'Katalogdaki aktif modeller',
      icon: Lamp,
      onClick: onGoToProducts,
    },
    {
      label: 'Aktif Kategori',
      value: metrics.activeCategories,
      hint: 'Vitrin koleksiyon grupları',
      icon: FolderTree,
      onClick: undefined,
    },
    {
      label: 'SEO Tamamlanan',
      value: metrics.seoCompletionRatio,
      hint: 'Meta başlık ve açıklama oranı',
      icon: CheckCircle2,
      onClick: canManageSeo ? onGoToSeo : undefined,
    },
    {
      label: 'Toplam Görsel',
      value: metrics.totalImages,
      hint: 'Kapak ve teknik galeri görseli',
      icon: ImageIcon,
      onClick: undefined,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner — Dark Anthracite with subtle warm daylight glow */}
      <section className="relative overflow-hidden border border-[#1C1D1F]/15 bg-[#161616] px-7 py-9 text-[#EDEBE6] md:px-10 md:py-11">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 h-80 w-80 rounded-full opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(201,162,94,0.45) 0%, rgba(22,22,22,0) 70%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="mb-2 text-[11px] font-medium tracking-[0.16em] text-[#C9A25E]">
              OPERASYON MERKEZİ
            </p>
            <h2 className="font-serif text-[clamp(1.8rem,3vw,2.5rem)] font-normal leading-tight text-[#EDEBE6]">
              Katalog Yönetimine Hoş Geldiniz
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#EDEBE6]/72">
              Yetkiniz dahilindeki ürün, kategori ve SEO işlemlerini tek bir merkezden yönetin.
            </p>
          </div>

          <button
            type="button"
            onClick={onGoToProducts}
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2.5 border border-[#C9A25E] bg-[#C9A25E] px-6 py-2.5 text-xs font-medium tracking-[0.1em] text-[#161616] transition-colors hover:bg-transparent hover:text-[#EDEBE6] whitespace-nowrap"
          >
            <span>Ürünleri Yönet</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              strokeWidth={1.35}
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
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs font-medium tracking-[0.06em] text-[#1C1D1F]/62">
                  {card.label}
                </p>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#F4F4F2] text-[#8E6F3A]">
                  <Icon className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </div>
              <div className="mt-4">
                <p className="font-sans text-3xl font-medium tabular-nums tracking-tight text-[#1C1D1F]">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#1C1D1F]/50">{card.hint}</p>
              </div>
            </div>
          );

          if (clickable && card.onClick) {
            return (
              <button
                key={card.label}
                type="button"
                onClick={card.onClick}
                className="w-full border border-[#E5E5E2] bg-white p-5 text-left transition-colors hover:border-[#C9A25E]"
              >
                {content}
              </button>
            );
          }

          return (
            <div
              key={card.label}
              className="border border-[#E5E5E2] bg-white p-5"
            >
              {content}
            </div>
          );
        })}
      </section>

      {/* Two-Column Bottom Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Son Eklenen Ürünler */}
        <div className="border border-[#E5E5E2] bg-white xl:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-4">
            <h3 className="text-sm font-medium text-[#1C1D1F]">Son Eklenen Ürünler</h3>
            <button
              type="button"
              onClick={onGoToProducts}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8E6F3A] transition-colors hover:text-[#1C1D1F]"
            >
              <span>Tümünü Gör</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.35} />
            </button>
          </div>

          <div className="divide-y divide-[#E5E5E2]">
            {recentProducts.map((product) => {
              const cat = findCategoryById(categories, product.categoryId);
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-[#F4F4F2]/55"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="aspect-[4/3] w-14 shrink-0 overflow-hidden border border-[#E5E5E2] bg-[#F4F4F2]">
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
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#1C1D1F]/55">
                        <span className="tabular-nums">{product.sku}</span>
                        {cat && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-block bg-[#F4F4F2] px-2 py-0.5 text-[11px] text-[#1C1D1F]/72">
                              {cat.name.tr}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {canManageProducts && (
                    <button
                      type="button"
                      onClick={() => onEditProduct(product)}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 border border-[#E5E5E2] bg-white px-3 text-xs text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E] hover:text-[#1C1D1F]"
                    >
                      <Edit3 className="h-3 w-3" strokeWidth={1.35} />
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
        <div className="border border-[#E5E5E2] bg-white xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-4">
            <h3 className="text-sm font-medium text-[#1C1D1F]">Son İşlemler</h3>
            <span className="tabular-nums text-[11px] text-[#1C1D1F]/48">
              {activityLog.length} kayıt
            </span>
          </div>

          <ul className="divide-y divide-[#E5E5E2]">
            {activityLog.slice(0, 7).map((entry) => (
              <li key={entry.id} className="flex items-start gap-3.5 px-6 py-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-[#F4F4F2]">
                  {getActivityIcon(entry.action)}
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
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

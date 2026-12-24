import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, MessageSquare } from 'lucide-react';
import { Category, Locale, Product } from '../types/catalog';
import { UI_COPY } from '../data/seedData';
import { buildWhatsAppUrl, findCategoryById } from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';
import { parseBlueprintVariant } from './TechnicalDrawing';

interface ProductDetailPageProps {
  product: Product | undefined;
  categories: Category[];
  allProducts: Product[];
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  categories,
  allProducts,
  locale,
  onNavigate,
}) => {
  const copy = UI_COPY[locale].detail;
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setSelectedIndex(0);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#F5F3EF] px-6 py-24 text-center text-[#1C1D1F]">
        <h1 className="font-serif text-3xl font-normal">{copy.notFoundTitle}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#1C1D1F]/65">
          {copy.notFoundBody}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/koleksiyon')}
          className="mt-8 inline-flex min-h-[44px] items-center gap-2 border border-[#1C1D1F] px-7 py-2.5 text-xs tracking-[0.12em] text-[#1C1D1F] transition-colors hover:bg-[#1C1D1F] hover:text-[#EDEBE6]"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
          <span>{copy.backToCollection}</span>
        </button>
      </div>
    );
  }

  const name = product.name[locale];
  const category = findCategoryById(categories, product.categoryId);
  const mediaList = [product.coverImage, ...product.galleryImages.filter(Boolean)];
  const activeMedia = mediaList[selectedIndex] ?? product.coverImage;
  const whatsappUrl = buildWhatsAppUrl(name, product.sku, locale);

  const relatedProducts = allProducts
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.featured))
    .slice(0, 3);

  const specsRows = [
    { label: copy.skuLabel, value: product.sku, tabular: true },
    ...(category ? [{ label: copy.categoryLabel, value: category.name[locale], tabular: false }] : []),
    { label: copy.dimensionsLabel, value: product.specs.dimensions, tabular: true },
    { label: copy.materialLabel, value: product.specs.material[locale], tabular: false },
    { label: copy.kelvinLabel, value: product.specs.colorTemperature, tabular: true },
    { label: copy.socketLabel, value: product.specs.socketOrLed, tabular: false },
    ...(product.specs.mounting
      ? [{ label: copy.mountingLabel, value: product.specs.mounting[locale], tabular: false }]
      : []),
    ...(product.specs.ipRating
      ? [{ label: copy.ipLabel, value: product.specs.ipRating, tabular: true }]
      : []),
  ];

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="bg-[#F5F3EF] text-[#1C1D1F]">
      {/* Breadcrumb bar */}
      <div className="mx-auto max-w-[1380px] px-6 pt-10 lg:px-10 lg:pt-12">
        <div className="flex flex-wrap items-center gap-3 text-xs tracking-[0.08em] text-[#1C1D1F]/55">
          <a
            href="/koleksiyon"
            onClick={(e) => handleLink(e, '/koleksiyon')}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#1C1D1F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
            <span>{copy.backToCollection}</span>
          </a>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <a
                href={`/koleksiyon/${category.seo.slug}`}
                onClick={(e) => handleLink(e, `/koleksiyon/${category.seo.slug}`)}
                className="transition-colors hover:text-[#1C1D1F]"
              >
                {category.name[locale]}
              </a>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#1C1D1F]/85">{name}</span>
        </div>
      </div>

      {/* Main Split Gallery & Specifications */}
      <section className="mx-auto max-w-[1380px] px-6 pb-20 pt-8 lg:px-10 lg:pb-28 lg:pt-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Left: Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#1C1D1F]/10 bg-[#ECE9E2]">
              <SafeImage
                src={activeMedia}
                alt={product.seo.imageAlt || name}
                tone="light"
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>

            {mediaList.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {mediaList.map((src, idx) => {
                  const isActive = idx === selectedIndex;
                  const isBlueprint = Boolean(parseBlueprintVariant(src));
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      aria-label={`${isBlueprint ? copy.drawingCaption : copy.photoCaption} ${idx + 1}`}
                      aria-pressed={isActive}
                      className={`group relative aspect-[4/3] w-24 overflow-hidden border transition-colors ${
                        isActive
                          ? 'border-[#C9A25E]'
                          : 'border-[#1C1D1F]/15 hover:border-[#1C1D1F]/45'
                      }`}
                    >
                      <SafeImage
                        src={src}
                        alt={`${name} ${idx + 1}`}
                        tone="light"
                        compact
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Editorial Details, Specs Table & WhatsApp Inquiry CTA */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            {category && (
              <p className="mb-2 text-xs tracking-[0.16em] text-[#A68449]">
                {category.name[locale]}
              </p>
            )}
            <h1 className="font-serif text-[clamp(2.2rem,3.6vw,3.15rem)] font-normal leading-[1.08] text-[#1C1D1F]">
              {name}
            </h1>
            <p className="mt-3 font-sans text-xs tabular-nums tracking-[0.16em] text-[#1C1D1F]/58">
              {product.sku}
            </p>

            <p className="mt-6 text-[15px] leading-[1.75] text-[#1C1D1F]/78">
              {product.shortDescription[locale]}
            </p>

            {/* Primary Inquiry Action — Deep Anthracite with Warm Brass Hover */}
            <div className="mt-9">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-inquiry-btn"
                className="group flex min-h-[54px] w-full items-center justify-center gap-3 border border-[#1C1D1F] bg-[#1C1D1F] px-7 py-3.5 text-[13px] tracking-[0.1em] text-[#EDEBE6] transition-colors duration-200 hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.25} />
                <span>{copy.whatsappCta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.25} />
              </a>
              <p className="mt-3.5 text-[12px] leading-relaxed text-[#1C1D1F]/58">
                {copy.showroomNote}
              </p>
            </div>

            {/* Clean Hairline Technical Specifications Table */}
            <div className="mt-12 border-t border-[#1C1D1F]/15 pt-8">
              <h2 className="mb-5 font-sans text-xs font-medium tracking-[0.16em] text-[#1C1D1F]">
                {copy.specsTitle}
              </h2>
              <dl className="divide-y divide-[#1C1D1F]/12 border-y border-[#1C1D1F]/12">
                {specsRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4"
                  >
                    <dt className="text-[12px] tracking-[0.04em] text-[#1C1D1F]/55 sm:col-span-5">
                      {row.label}
                    </dt>
                    <dd
                      className={`text-[13px] text-[#1C1D1F]/90 sm:col-span-7 sm:text-right ${
                        row.tabular ? 'tabular-nums' : ''
                      }`}
                    >
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Related Pieces */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#1C1D1F]/12 bg-[#EFECE6]/55">
          <div className="mx-auto max-w-[1380px] px-6 py-16 lg:px-10 lg:py-24">
            <h2 className="mb-10 font-serif text-3xl font-normal text-[#1C1D1F]">
              {copy.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {relatedProducts.map((item) => (
                <a
                  key={item.id}
                  href={`/urun/${item.seo.slug}`}
                  onClick={(e) => handleLink(e, `/urun/${item.seo.slug}`)}
                  className="group block"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#1C1D1F]/10 bg-[#ECE9E2] transition-colors group-hover:border-[#C9A25E]">
                    <SafeImage
                      src={item.coverImage}
                      alt={item.seo.imageAlt || item.name[locale]}
                      tone="light"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-[#1C1D1F]/12 pb-3">
                    <h3 className="font-serif text-xl font-normal text-[#1C1D1F] group-hover:text-[#8E6F3A]">
                      {item.name[locale]}
                    </h3>
                    <span className="tabular-nums text-[11px] tracking-[0.12em] text-[#1C1D1F]/55">
                      {item.sku}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

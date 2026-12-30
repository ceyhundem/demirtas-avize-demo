import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight, MessageSquare } from 'lucide-react';
import { Category, Locale, Product } from '../types/catalog';
import { UI_COPY } from '../data/seedData';
import { buildWhatsAppUrl, findCategoryById, isBlueprintMedia, resolveProductHoverImage } from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';
import { ProductCard } from './ProductCard';
import { WallLightSwitch } from './WallLightSwitch';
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
  const [isLightOn, setIsLightOn] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
    setIsLightOn(false);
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
  const hoverImage = resolveProductHoverImage(product);
  const mediaList = Array.from(
    new Set([
      product.coverImage,
      ...(hoverImage ? [hoverImage] : []),
      ...product.galleryImages.filter(Boolean),
    ])
  );
  const activeMedia = mediaList[selectedIndex] ?? product.coverImage;
  const isBlueprintActive = isBlueprintMedia(activeMedia);
  const showInteractiveLightStage =
    !isBlueprintActive &&
    (activeMedia === product.coverImage || (hoverImage && activeMedia === hoverImage));
  const whatsappUrl = buildWhatsAppUrl(name, product.sku, locale);

  const handleToggleLight = (nextOn: boolean) => {
    setIsLightOn(nextOn);
    if (isBlueprintActive) {
      setSelectedIndex(0);
    } else if (hoverImage) {
      const hoverIdx = mediaList.indexOf(hoverImage);
      if (nextOn && hoverIdx !== -1) {
        setSelectedIndex(hoverIdx);
      } else if (!nextOn) {
        setSelectedIndex(0);
      }
    }
  };

  const handleSelectThumb = (idx: number) => {
    const src = mediaList[idx];
    setSelectedIndex(idx);
    if (hoverImage && src === hoverImage) {
      setIsLightOn(true);
    } else if (src === product.coverImage) {
      setIsLightOn(false);
    } else if (isBlueprintMedia(src)) {
      setIsLightOn(false);
    }
  };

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
          {/* Left: Gallery + Tactile Single Wall Switch */}
          <div className="space-y-4 lg:col-span-7">
            <div
              data-testid="detail-light-stage"
              data-light-on={isLightOn ? 'true' : 'false'}
              className={`relative aspect-[4/3] w-full overflow-hidden border bg-[#ECE9E2] transition-colors duration-700 ease-in-out ${
                isLightOn && !isBlueprintActive ? 'border-[#C9A25E]' : 'border-[#1C1D1F]/10'
              }`}
            >
              {showInteractiveLightStage ? (
                <>
                  {/* Base OFF image */}
                  <div
                    className={`h-full w-full transition-[transform,filter] duration-700 ease-in-out ${
                      isLightOn && !hoverImage ? 'brightness-[1.09] contrast-[1.02] scale-[1.01]' : ''
                    }`}
                  >
                    <SafeImage
                      src={product.coverImage}
                      alt={product.seo.imageAlt || name}
                      tone="light"
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Secondary ON image cross-fade */}
                  {hoverImage ? (
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${
                        isLightOn ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <SafeImage
                        src={hoverImage}
                        alt={`${name} — ${locale === 'tr' ? 'ışık açık görünüm' : 'illuminated view'}`}
                        tone="light"
                        loading="eager"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    /* Warm ambient amber glow fallback overlay */
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${
                        isLightOn ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <div className="h-full w-full bg-[radial-gradient(ellipse_74%_64%_at_50%_42%,rgba(255,224,158,0.36)_0%,rgba(201,162,94,0.16)_48%,rgba(201,162,94,0)_78%)] mix-blend-soft-light shadow-[inset_0_0_54px_rgba(201,162,94,0.22)]" />
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,232,178,0.20)_0%,rgba(201,162,94,0.06)_44%,rgba(201,162,94,0)_74%)]" />
                    </div>
                  )}
                </>
              ) : (
                <SafeImage
                  src={activeMedia}
                  alt={product.seo.imageAlt || name}
                  tone="light"
                  loading="eager"
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              {mediaList.length > 1 ? (
                <div className="flex flex-wrap gap-3">
                  {mediaList.map((src, idx) => {
                    const isActive = idx === selectedIndex;
                    const isBlueprint = Boolean(parseBlueprintVariant(src));
                    return (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => handleSelectThumb(idx)}
                        aria-label={`${isBlueprint ? copy.drawingCaption : copy.photoCaption} ${idx + 1}`}
                        aria-pressed={isActive}
                        className={`group relative aspect-[4/3] w-20 overflow-hidden border transition-colors sm:w-24 ${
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
              ) : (
                <div />
              )}

              <WallLightSwitch
                isOn={isLightOn}
                onToggle={handleToggleLight}
                locale={locale}
                className="sm:w-[292px] shrink-0"
              />
            </div>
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
                <ProductCard
                  key={item.id}
                  product={item}
                  locale={locale}
                  onNavigate={onNavigate}
                  variant="related"
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

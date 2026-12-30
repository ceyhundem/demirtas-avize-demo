import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Category, Locale, Product } from '../types/catalog';
import { isBlueprintMedia, resolveProductHoverImage } from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';
import { WallLightSwitch } from './WallLightSwitch';

interface ProductCardProps {
  product: Product;
  category?: Category;
  locale: Locale;
  onNavigate: (path: string) => void;
  variant?: 'gallery' | 'related';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  category,
  locale,
  onNavigate,
  variant = 'gallery',
}) => {
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const [isLitMobile, setIsLitMobile] = useState(false);
  const [manualLight, setManualLight] = useState<boolean | null>(null);

  const name = product.name[locale];
  const hoverImage = resolveProductHoverImage(product);
  const isBlueprintCover = isBlueprintMedia(product.coverImage);
  const detailPath = `/urun/${product.seo.slug}`;

  const isForcedOn = manualLight === true;
  const isForcedOff = manualLight === false;
  const isLitActive = manualLight !== null ? manualLight : isLitMobile;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(hover: none), (max-width: 767px)');
    let observer: IntersectionObserver | null = null;

    const cleanupObserver = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    };

    const setupObserver = () => {
      cleanupObserver();
      if (!mediaQuery.matches || !cardRef.current) {
        setIsLitMobile(false);
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setIsLitMobile(entry.isIntersecting && entry.intersectionRatio >= 0.2);
        },
        {
          // Activate the light-on state smoothly as the card enters the middle band of the screen
          rootMargin: '-24% 0px -24% 0px',
          threshold: [0, 0.2, 0.5, 0.75],
        }
      );

      observer.observe(cardRef.current);
    };

    setupObserver();

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', setupObserver);
      return () => {
        mediaQuery.removeEventListener('change', setupObserver);
        cleanupObserver();
      };
    }

    return () => {
      cleanupObserver();
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate(detailPath);
  };

  const frameBorderClass = isLitActive
    ? 'border-[#C9A25E]'
    : isForcedOff
      ? 'border-[#1C1D1F]/8'
      : 'border-[#1C1D1F]/8 group-hover:border-[#C9A25E]';

  const footerBorderClass = isLitActive
    ? 'border-[#C9A25E]'
    : isForcedOff
      ? 'border-[#1C1D1F]/12'
      : 'border-[#1C1D1F]/12 group-hover:border-[#C9A25E]';

  const titleColorClass = isLitActive
    ? 'text-[#8E6F3A]'
    : isForcedOff
      ? 'text-[#1C1D1F]'
      : 'text-[#1C1D1F] group-hover:text-[#8E6F3A]';

  const arrowMotionClass = isLitActive
    ? 'translate-x-0.5 -translate-y-0.5 text-[#C9A25E]'
    : isForcedOff
      ? 'text-[#1C1D1F]/40'
      : 'text-[#1C1D1F]/40 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C9A25E]';

  const overlayOpacityClass = isForcedOn
    ? 'opacity-100'
    : isForcedOff
      ? 'opacity-0'
      : isLitMobile
        ? 'opacity-100'
        : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100';

  const baseFilterClass = hoverImage
    ? isForcedOn || (!isForcedOff && isLitMobile)
      ? 'scale-[1.015]'
      : isForcedOff
        ? ''
        : 'group-hover:scale-[1.015]'
    : isForcedOn || (!isForcedOff && isLitMobile)
      ? 'scale-[1.015] brightness-[1.08] contrast-[1.02]'
      : isForcedOff
        ? ''
        : 'group-hover:scale-[1.015] group-hover:brightness-[1.08] group-hover:contrast-[1.02]';

  return (
    <a
      ref={cardRef}
      href={detailPath}
      onClick={handleClick}
      data-testid="product-card"
      data-light-mode={hoverImage ? 'crossfade' : 'glow'}
      data-lit={isLitActive ? 'true' : 'false'}
      className="group flex h-full flex-col focus-visible:outline-none"
    >
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden border bg-[#ECE9E2] transition-colors duration-700 ease-in-out group-focus-visible:border-[#C9A25E] ${frameBorderClass}`}
      >
        {/* Default State (Light Off) */}
        <div
          className={`h-full w-full transition-[transform,filter] duration-700 ease-in-out ${baseFilterClass}`}
        >
          <SafeImage
            src={product.coverImage}
            alt={product.seo.imageAlt || name}
            tone="light"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Light-On Secondary Image Cross-Fade */}
        {hoverImage ? (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${overlayOpacityClass}`}
          >
            <SafeImage
              src={hoverImage}
              alt={`${name} — ${locale === 'tr' ? 'ışık açık görünüm' : 'illuminated view'}`}
              tone="light"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          /* Fallback Warm Daylight Glow Overlay when only 1 image exists */
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${overlayOpacityClass}`}
          >
            <div
              className={`h-full w-full ${
                isBlueprintCover
                  ? 'bg-[radial-gradient(ellipse_78%_68%_at_50%_46%,rgba(201,162,94,0.22)_0%,rgba(201,162,94,0.08)_50%,rgba(201,162,94,0)_80%)] shadow-[inset_0_0_40px_rgba(201,162,94,0.16)]'
                  : 'bg-[radial-gradient(ellipse_76%_66%_at_50%_42%,rgba(255,224,158,0.34)_0%,rgba(201,162,94,0.14)_46%,rgba(201,162,94,0)_78%)] mix-blend-soft-light shadow-[inset_0_0_48px_rgba(201,162,94,0.20)]'
              }`}
            />
            {!isBlueprintCover && (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,232,178,0.18)_0%,rgba(201,162,94,0.05)_42%,rgba(201,162,94,0)_72%)]" />
            )}
          </div>
        )}

        {/* Discreet Tactile Single Wall Switch in corner */}
        <div className="absolute bottom-3 right-3 z-10">
          <WallLightSwitch
            size="compact"
            isOn={isLitActive}
            onToggle={(nextOn) => setManualLight(nextOn)}
            locale={locale}
          />
        </div>
      </div>

      {variant === 'related' ? (
        <div
          className={`mt-4 flex items-baseline justify-between gap-4 border-b pb-3 transition-colors duration-700 ease-in-out ${footerBorderClass}`}
        >
          <h3 className={`font-serif text-xl font-normal transition-colors duration-500 ${titleColorClass}`}>
            {name}
          </h3>
          <span className="tabular-nums text-[11px] tracking-[0.12em] text-[#1C1D1F]/55">
            {product.sku}
          </span>
        </div>
      ) : (
        <div
          className={`flex flex-1 flex-col justify-between border-b pb-5 pt-5 transition-colors duration-700 ease-in-out ${footerBorderClass}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              {category && (
                <p className="mb-1 text-[11px] tracking-[0.12em] text-[#1C1D1F]/48">
                  {category.name[locale]}
                </p>
              )}
              <h2
                className={`font-serif text-[23px] font-normal leading-snug transition-colors duration-500 ${titleColorClass}`}
              >
                {name}
              </h2>
            </div>
            <ArrowUpRight
              className={`mt-1 h-4 w-4 shrink-0 transition-all duration-500 ${arrowMotionClass}`}
              strokeWidth={1.25}
            />
          </div>
          <p className="mt-3 font-sans text-xs tabular-nums tracking-[0.14em] text-[#1C1D1F]/58">
            {product.sku}
          </p>
        </div>
      )}
    </a>
  );
};

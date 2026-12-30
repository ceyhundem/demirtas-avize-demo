import React from 'react';
import { Category, Locale, Product } from '../types/catalog';
import { UI_COPY } from '../data/seedData';
import { filterProductsByCategory, findCategoryById, sortCategories } from '../utils/catalogLogic';
import { ProductCard } from './ProductCard';

interface CollectionPageProps {
  categories: Category[];
  products: Product[];
  activeCategorySlug: string | null;
  locale: Locale;
  onNavigate: (path: string) => void;
}

export const CollectionPage: React.FC<CollectionPageProps> = ({
  categories,
  products,
  activeCategorySlug,
  locale,
  onNavigate,
}) => {
  const copy = UI_COPY[locale].collection;
  const sortedCategories = sortCategories(categories);
  const filteredProducts = filterProductsByCategory(
    products,
    sortedCategories,
    activeCategorySlug
  );

  const activeCategory =
    activeCategorySlug && activeCategorySlug !== 'all'
      ? sortedCategories.find((c) => c.seo.slug === activeCategorySlug)
      : undefined;

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="min-h-[75vh] bg-[#F5F3EF] text-[#1C1D1F]">
      {/* Page Editorial Header */}
      <section className="mx-auto max-w-[1380px] px-6 pb-10 pt-14 md:pb-12 md:pt-20 lg:px-10">
        <p className="mb-3 text-xs tracking-[0.18em] text-[#A68449]">
          {copy.kicker}
        </p>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <h1 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-normal leading-tight text-[#1C1D1F]">
              {activeCategory ? activeCategory.name[locale] : copy.title}
            </h1>
            {activeCategory?.description[locale] && (
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#1C1D1F]/70">
                {activeCategory.description[locale]}
              </p>
            )}
          </div>
          <p className="tabular-nums text-xs tracking-[0.12em] text-[#1C1D1F]/55">
            {filteredProducts.length} {copy.productCountSuffix}
          </p>
        </div>

        {/* Horizontal Hairline Underline Filter Bar */}
        <div
          role="tablist"
          aria-label={locale === 'tr' ? 'Kategori filtreleri' : 'Category filters'}
          className="mt-12 flex items-center gap-7 overflow-x-auto border-b border-[#1C1D1F]/12 pb-px"
        >
          <a
            role="tab"
            aria-selected={!activeCategorySlug || activeCategorySlug === 'all'}
            href="/koleksiyon"
            onClick={(e) => handleLink(e, '/koleksiyon')}
            className={`relative shrink-0 pb-4 text-[13px] tracking-[0.06em] transition-colors whitespace-nowrap ${
              !activeCategorySlug || activeCategorySlug === 'all'
                ? 'text-[#1C1D1F] font-medium'
                : 'text-[#1C1D1F]/55 hover:text-[#1C1D1F]'
            }`}
          >
            {copy.allLabel}
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E] transition-transform duration-200 origin-left ${
                !activeCategorySlug || activeCategorySlug === 'all'
                  ? 'scale-x-100'
                  : 'scale-x-0'
              }`}
            />
          </a>

          {sortedCategories.map((category) => {
            const isSelected = activeCategorySlug === category.seo.slug;
            const path = `/koleksiyon/${category.seo.slug}`;
            return (
              <a
                key={category.id}
                role="tab"
                aria-selected={isSelected}
                href={path}
                onClick={(e) => handleLink(e, path)}
                className={`relative shrink-0 pb-4 text-[13px] tracking-[0.06em] transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'text-[#1C1D1F] font-medium'
                    : 'text-[#1C1D1F]/55 hover:text-[#1C1D1F]'
                }`}
              >
                {category.name[locale]}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E] transition-transform duration-200 origin-left ${
                    isSelected ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </div>
      </section>

      {/* Airy 3-Column Product Gallery Grid — NO prices, only Name & SKU */}
      <section className="mx-auto max-w-[1380px] px-6 pb-24 lg:px-10 lg:pb-32">
        {filteredProducts.length === 0 ? (
          <div className="border border-[#1C1D1F]/12 bg-[#EFECE6]/60 px-8 py-20 text-center">
            <h2 className="font-serif text-2xl font-normal text-[#1C1D1F]">
              {copy.emptyTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#1C1D1F]/65">
              {copy.emptyBody}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/koleksiyon')}
              className="mt-8 inline-flex min-h-[44px] items-center border border-[#1C1D1F] px-7 py-2.5 text-xs tracking-[0.12em] text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:bg-[#1C1D1F] hover:text-[#EDEBE6]"
            >
              {copy.resetFilter}
            </button>
          </div>
        ) : (
          <div
            data-testid="product-grid"
            className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredProducts.map((product) => {
              const category = findCategoryById(sortedCategories, product.categoryId);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={category}
                  locale={locale}
                  onNavigate={onNavigate}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

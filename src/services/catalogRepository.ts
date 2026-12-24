import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/seedData';
import { CatalogState, Locale } from '../types/catalog';

const STORAGE_KEY = 'demirtas_avize_catalog_v1';
const LOCALE_KEY = 'demirtas_avize_locale_v1';

/**
 * Clean repository interface structured so the localStorage adapter can be
 * swapped directly for Supabase queries (`supabase.from('categories')` /
 * `supabase.from('products')`) without changing UI components.
 */
export interface CatalogRepository {
  load(): CatalogState;
  save(state: CatalogState): void;
  reset(): CatalogState;
  loadLocale(): Locale;
  saveLocale(locale: Locale): void;
}

function getDefaultState(): CatalogState {
  return {
    categories: INITIAL_CATEGORIES.map((c) => ({ ...c, name: { ...c.name }, description: { ...c.description }, seo: { ...c.seo } })),
    products: INITIAL_PRODUCTS.map((p) => ({
      ...p,
      name: { ...p.name },
      shortDescription: { ...p.shortDescription },
      galleryImages: [...p.galleryImages],
      specs: {
        ...p.specs,
        material: { ...p.specs.material },
        mounting: p.specs.mounting ? { ...p.specs.mounting } : undefined,
      },
      seo: { ...p.seo },
    })),
  };
}

export const catalogRepository: CatalogRepository = {
  load(): CatalogState {
    if (typeof window === 'undefined') {
      return getDefaultState();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultState();
      const parsed = JSON.parse(raw) as Partial<CatalogState>;
      if (!Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
        return getDefaultState();
      }
      return {
        categories: parsed.categories,
        products: parsed.products,
      };
    } catch {
      return getDefaultState();
    }
  },

  save(state: CatalogState): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., very large base64 uploads)
    }
  },

  reset(): CatalogState {
    const fresh = getDefaultState();
    this.save(fresh);
    return fresh;
  },

  loadLocale(): Locale {
    if (typeof window === 'undefined') return 'tr';
    try {
      const saved = window.localStorage.getItem(LOCALE_KEY);
      return saved === 'en' ? 'en' : 'tr';
    } catch {
      return 'tr';
    }
  },

  saveLocale(locale: Locale): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      // Ignore storage access errors
    }
  },
};

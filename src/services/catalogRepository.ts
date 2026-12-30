import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/seedData';
import { ActivityLogEntry, CatalogState, Locale } from '../types/catalog';

const STORAGE_KEY = 'demirtas_aydinlatma_catalog_v2';
const LOCALE_KEY = 'demirtas_aydinlatma_locale_v2';
const ACTIVITY_KEY = 'demirtas_aydinlatma_activity_v1';

export const INITIAL_ACTIVITY_LOG: ActivityLogEntry[] = [
  {
    id: 'act-1',
    action: 'product_added',
    label: 'Ombra Trimless Dark-Light Spot eklendi',
    detail: 'DA-TEK-604 · Teknik Aydınlatma',
    timestamp: '2026-03-22T14:30:00.000Z',
  },
  {
    id: 'act-2',
    action: 'product_added',
    label: 'Linea 48V Manyetik Ray Sistemi eklendi',
    detail: 'DA-TEK-601 · Teknik Aydınlatma',
    timestamp: '2026-03-19T11:15:00.000Z',
  },
  {
    id: 'act-3',
    action: 'product_updated',
    label: 'Pietra Traverten Abajur güncellendi',
    detail: 'SEO meta başlık ve teknik ölçüler düzenlendi',
    timestamp: '2026-03-15T16:45:00.000Z',
  },
  {
    id: 'act-4',
    action: 'category_updated',
    label: 'Galeri Boşluğu kategorisi düzenlendi',
    detail: 'Kapak görseli ve açıklama güncellendi',
    timestamp: '2026-03-08T10:20:00.000Z',
  },
];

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
  loadActivity(): ActivityLogEntry[];
  saveActivity(entries: ActivityLogEntry[]): void;
}

function getDefaultState(): CatalogState {
  return {
    categories: INITIAL_CATEGORIES.map((c) => ({
      ...c,
      name: { ...c.name },
      description: { ...c.description },
      seo: { ...c.seo },
    })),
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

  loadActivity(): ActivityLogEntry[] {
    if (typeof window === 'undefined') return INITIAL_ACTIVITY_LOG;
    try {
      const raw = window.localStorage.getItem(ACTIVITY_KEY);
      if (!raw) return INITIAL_ACTIVITY_LOG;
      const parsed = JSON.parse(raw) as ActivityLogEntry[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ACTIVITY_LOG;
    } catch {
      return INITIAL_ACTIVITY_LOG;
    }
  },

  saveActivity(entries: ActivityLogEntry[]): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(entries.slice(0, 25)));
    } catch {
      // Ignore storage quota errors
    }
  },
};

export type Locale = 'tr' | 'en';

export interface LocalizedText {
  tr: string;
  en: string;
}

export interface SeoMetadata {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
}

export interface Category {
  id: string;
  order: number;
  name: LocalizedText;
  description: LocalizedText;
  coverImage: string;
  seo: SeoMetadata;
  /** Layout hint for the asymmetric editorial showcase on the homepage */
  editorialSpan?: 'wide' | 'tall' | 'standard';
}

export interface ProductSpecs {
  dimensions: string;
  material: LocalizedText;
  colorTemperature: string;
  socketOrLed: string;
  mounting?: LocalizedText;
  ipRating?: string;
}

export interface Product {
  id: string;
  sku: string;
  categoryId: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  coverImage: string;
  hoverImage?: string;
  galleryImages: string[];
  specs: ProductSpecs;
  seo: SeoMetadata;
  featured?: boolean;
  createdAt: string;
}

export interface ProjectHighlight {
  id: string;
  title: LocalizedText;
  location: LocalizedText;
  category: LocalizedText;
  year: string;
  description: LocalizedText;
  image: string;
}

export interface CatalogState {
  categories: Category[];
  products: Product[];
}

export interface ActivityLogEntry {
  id: string;
  action: 'product_added' | 'product_updated' | 'product_deleted' | 'category_added' | 'category_updated' | 'category_deleted' | 'category_reordered' | 'catalog_reset';
  label: string;
  detail?: string;
  timestamp: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export const BRAND_CONTACT = {
  brandName: 'Demirtaş Aydınlatma',
  wordmark: 'DEMİRTAŞ AYDINLATMA',
  address: 'Pazar, 55070 İlkadım / Samsun, Türkiye',
  shortAddress: 'Pazar, 55070 İlkadım/Samsun',
  phoneDisplay: '+90 543 212 82 38',
  phoneCompact: '0543 212 82 38',
  whatsappNumber: '905432128238',
  hoursTr: 'Her gün / Hafta içi & Cumartesi — Kapanış 19:00',
  hoursEn: 'Daily / Weekdays & Saturday — Closes 19:00',
  hoursShortTr: 'Kapanış: 19:00',
  hoursShortEn: 'Closes: 19:00',
  email: 'info@demirtasaydinlatma.com',
} as const;

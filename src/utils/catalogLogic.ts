import { BRAND_CONTACT, Category, Locale, Product, ValidationResult } from '../types/catalog';

const TURKISH_CHAR_MAP: Record<string, string> = {
  ç: 'c',
  Ç: 'c',
  ğ: 'g',
  Ğ: 'g',
  ı: 'i',
  I: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ş: 's',
  Ş: 's',
  ü: 'u',
  Ü: 'u',
};

export function slugify(input: string): string {
  const mapped = input
    .split('')
    .map((char) => TURKISH_CHAR_MAP[char] ?? char)
    .join('');

  return mapped
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function suggestMetaTitle(itemName: string): string {
  const trimmed = itemName.trim();
  if (!trimmed) {
    return `${BRAND_CONTACT.brandName} Samsun`;
  }
  return `${trimmed} | ${BRAND_CONTACT.brandName} Samsun`;
}

export function buildWhatsAppUrl(
  productName: string,
  sku: string,
  locale: Locale
): string {
  const cleanName = productName.trim();
  const cleanSku = sku.trim();

  const message =
    locale === 'tr'
      ? `Merhaba Demirtaş Aydınlatma, "${cleanName}" (${cleanSku}) modeli hakkında teklif ve detaylı bilgi almak istiyorum.`
      : `Hello Demirtaş Aydınlatma, I would like to request a quote and further information regarding "${cleanName}" (${cleanSku}).`;

  return `https://wa.me/${BRAND_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralWhatsAppUrl(locale: Locale): string {
  const message =
    locale === 'tr'
      ? 'Merhaba Demirtaş Aydınlatma, mimari aydınlatma koleksiyonunuz ve proje çözümleriniz hakkında bilgi almak istiyorum.'
      : 'Hello Demirtaş Aydınlatma, I would like to inquire about your architectural lighting collection and project solutions.';
  return `https://wa.me/${BRAND_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

export function reorderCategories(
  categories: Category[],
  categoryId: string,
  direction: 'up' | 'down'
): Category[] {
  const sorted = sortCategories(categories);
  const index = sorted.findIndex((item) => item.id === categoryId);
  if (index === -1) return sorted;

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= sorted.length) return sorted;

  const next = [...sorted];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);

  return next.map((cat, idx) => ({
    ...cat,
    order: idx + 1,
  }));
}

export function filterProductsByCategory(
  products: Product[],
  categories: Category[],
  categorySlug: string | null
): Product[] {
  if (!categorySlug || categorySlug === 'all') {
    return products;
  }
  const matched = categories.find((cat) => cat.seo.slug === categorySlug);
  if (!matched) {
    return [];
  }
  return products.filter((product) => product.categoryId === matched.id);
}

export function findCategoryById(
  categories: Category[],
  categoryId: string
): Category | undefined {
  return categories.find((cat) => cat.id === categoryId);
}

export function validateCategoryInput(
  input: {
    nameTr: string;
    nameEn: string;
    slug: string;
    coverImage: string;
  },
  existingCategories: Category[],
  editingId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.nameTr.trim()) {
    errors.nameTr = 'Türkçe kategori adı zorunludur.';
  }
  if (!input.nameEn.trim()) {
    errors.nameEn = 'İngilizce kategori adı zorunludur.';
  }

  const normalizedSlug = slugify(input.slug || input.nameTr);
  if (!normalizedSlug) {
    errors.slug = 'Geçerli bir URL slug girilmelidir.';
  } else {
    const duplicate = existingCategories.find(
      (cat) => cat.seo.slug === normalizedSlug && cat.id !== editingId
    );
    if (duplicate) {
      errors.slug = 'Bu URL slug başka bir kategoride kullanılıyor.';
    }
  }

  if (!input.coverImage.trim()) {
    errors.coverImage = 'Kapak görseli seçilmelidir.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProductInput(
  input: {
    nameTr: string;
    nameEn: string;
    sku: string;
    categoryId: string;
    slug: string;
    coverImage: string;
  },
  existingProducts: Product[],
  editingId?: string
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.nameTr.trim()) {
    errors.nameTr = 'Türkçe ürün adı zorunludur.';
  }
  if (!input.nameEn.trim()) {
    errors.nameEn = 'İngilizce ürün adı zorunludur.';
  }
  if (!input.sku.trim()) {
    errors.sku = 'Ürün kodu (SKU) zorunludur.';
  } else {
    const duplicateSku = existingProducts.find(
      (p) => p.sku.toLowerCase() === input.sku.trim().toLowerCase() && p.id !== editingId
    );
    if (duplicateSku) {
      errors.sku = 'Bu ürün kodu (SKU) zaten kayıtlı.';
    }
  }

  if (!input.categoryId.trim()) {
    errors.categoryId = 'Kategori seçilmelidir.';
  }

  const normalizedSlug = slugify(input.slug || input.nameTr);
  if (!normalizedSlug) {
    errors.slug = 'Geçerli bir URL slug girilmelidir.';
  } else {
    const duplicateSlug = existingProducts.find(
      (p) => p.seo.slug === normalizedSlug && p.id !== editingId
    );
    if (duplicateSlug) {
      errors.slug = 'Bu URL slug başka bir üründe kullanılıyor.';
    }
  }

  if (!input.coverImage.trim()) {
    errors.coverImage = 'Kapak görseli gereklidir.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function getEffectiveMetaTitle(
  seoTitle: string,
  fallbackName: string
): string {
  const cleaned = seoTitle.trim();
  return cleaned || suggestMetaTitle(fallbackName);
}

export function getEffectiveImageAlt(
  imageAlt: string,
  fallbackName: string
): string {
  const cleaned = imageAlt.trim();
  return cleaned || `${fallbackName} — ${BRAND_CONTACT.brandName}`;
}

export function isBlueprintMedia(src?: string | null): boolean {
  if (!src) return false;
  return src.trim().startsWith('blueprint:');
}

export function resolveProductHoverImage(
  product: Pick<Product, 'coverImage' | 'hoverImage'>
): string | null {
  const hover = product.hoverImage?.trim();
  if (!hover) return null;
  if (hover === product.coverImage.trim()) return null;
  if (isBlueprintMedia(hover)) return null;
  return hover;
}

export interface CatalogMetrics {
  totalProducts: number;
  activeCategories: number;
  seoCompletedProducts: number;
  totalImages: number;
  seoCompletionRatio: string;
}

export function calculateCatalogMetrics(
  categories: Category[],
  products: Product[]
): CatalogMetrics {
  const totalProducts = products.length;
  const activeCategories = categories.length;
  const seoCompletedProducts = products.filter(
    (p) => Boolean(p.seo.metaTitle.trim()) && Boolean(p.seo.metaDescription.trim())
  ).length;
  const totalImages = products.reduce(
    (sum, p) =>
      sum +
      (p.coverImage ? 1 : 0) +
      (p.hoverImage?.trim() ? 1 : 0) +
      p.galleryImages.filter(Boolean).length,
    0
  );

  return {
    totalProducts,
    activeCategories,
    seoCompletedProducts,
    totalImages,
    seoCompletionRatio: `${seoCompletedProducts} / ${totalProducts}`,
  };
}

export interface SeoAuditItem {
  id: string;
  kind: 'product' | 'category';
  nameTr: string;
  slug: string;
  sku?: string;
  hasMetaTitle: boolean;
  hasMetaDescription: boolean;
  hasImageAlt: boolean;
  complete: boolean;
}

export function buildSeoAuditItems(
  categories: Category[],
  products: Product[]
): SeoAuditItem[] {
  const productItems: SeoAuditItem[] = products.map((p) => {
    const hasMetaTitle = Boolean(p.seo.metaTitle.trim());
    const hasMetaDescription = Boolean(p.seo.metaDescription.trim());
    const hasImageAlt = Boolean(p.seo.imageAlt.trim());
    return {
      id: p.id,
      kind: 'product',
      nameTr: p.name.tr,
      slug: p.seo.slug,
      sku: p.sku,
      hasMetaTitle,
      hasMetaDescription,
      hasImageAlt,
      complete: hasMetaTitle && hasMetaDescription && hasImageAlt,
    };
  });

  const categoryItems: SeoAuditItem[] = sortCategories(categories).map((c) => {
    const hasMetaTitle = Boolean(c.seo.metaTitle.trim());
    const hasMetaDescription = Boolean(c.seo.metaDescription.trim());
    const hasImageAlt = Boolean(c.seo.imageAlt.trim());
    return {
      id: c.id,
      kind: 'category',
      nameTr: c.name.tr,
      slug: c.seo.slug,
      hasMetaTitle,
      hasMetaDescription,
      hasImageAlt,
      complete: hasMetaTitle && hasMetaDescription && hasImageAlt,
    };
  });

  return [...productItems, ...categoryItems];
}

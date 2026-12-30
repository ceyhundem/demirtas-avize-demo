import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSeoAuditItems,
  buildWhatsAppUrl,
  calculateCatalogMetrics,
  filterProductsByCategory,
  isBlueprintMedia,
  reorderCategories,
  resolveProductHoverImage,
  slugify,
  suggestMetaTitle,
  validateCategoryInput,
  validateProductInput,
} from './catalogLogic';
import type { Category, Product } from '../types/catalog';

const mockCategories: Category[] = [
  {
    id: 'c1',
    order: 1,
    name: { tr: 'Avize', en: 'Chandelier' },
    description: { tr: '', en: '' },
    coverImage: 'a.jpg',
    seo: { slug: 'avize', metaTitle: '', metaDescription: '', imageAlt: '' },
  },
  {
    id: 'c2',
    order: 2,
    name: { tr: 'Galeri Boşluğu', en: 'Double-Height Void' },
    description: { tr: '', en: '' },
    coverImage: 'b.jpg',
    seo: { slug: 'galeri-boslugu', metaTitle: '', metaDescription: '', imageAlt: '' },
  },
  {
    id: 'c3',
    order: 3,
    name: { tr: 'Teknik Aydınlatma', en: 'Technical Lighting' },
    description: { tr: '', en: '' },
    coverImage: 'c.jpg',
    seo: { slug: 'teknik-aydinlatma', metaTitle: '', metaDescription: '', imageAlt: '' },
  },
];

const mockProducts: Product[] = [
  {
    id: 'p1',
    sku: 'DA-AVZ-01',
    categoryId: 'c1',
    name: { tr: 'Aurelia Üçlü Halka', en: 'Aurelia Triple Ring' },
    shortDescription: { tr: '', en: '' },
    coverImage: 'p1.jpg',
    galleryImages: [],
    specs: {
      dimensions: 'Ø100 x 120 cm',
      material: { tr: 'Pirinç', en: 'Brass' },
      colorTemperature: '2700K',
      socketOrLed: 'Entegre LED',
    },
    seo: { slug: 'aurelia-uclu-halka', metaTitle: '', metaDescription: '', imageAlt: '' },
    createdAt: '2026-01-01',
  },
  {
    id: 'p2',
    sku: 'DA-TEK-01',
    categoryId: 'c3',
    name: { tr: 'Linear Track 48V', en: 'Linear Track 48V' },
    shortDescription: { tr: '', en: '' },
    coverImage: 'p2.jpg',
    galleryImages: [],
    specs: {
      dimensions: '100 x 2.5 cm',
      material: { tr: 'Alüminyum', en: 'Aluminum' },
      colorTemperature: '3000K',
      socketOrLed: 'Manyetik LED',
    },
    seo: { slug: 'linear-track-48v', metaTitle: '', metaDescription: '', imageAlt: '' },
    createdAt: '2026-01-02',
  },
];

test('slugify converts Turkish characters cleanly', () => {
  assert.equal(slugify('Galeri Boşluğu & Aydınlatma'), 'galeri-boslugu-aydinlatma');
  assert.equal(slugify('İLKADIM Işıklı Çubuk Örnek'), 'ilkadim-isikli-cubuk-ornek');
  assert.equal(slugify('  Şık — Sconce  '), 'sik-sconce');
});

test('suggestMetaTitle formats with brand suffix', () => {
  assert.equal(
    suggestMetaTitle('Aurelia Üçlü Halka'),
    'Aurelia Üçlü Halka | Demirtaş Aydınlatma Samsun'
  );
  assert.equal(suggestMetaTitle('   '), 'Demirtaş Aydınlatma Samsun');
});

test('buildWhatsAppUrl uses exact phone number and localized pre-filled message', () => {
  const trUrl = buildWhatsAppUrl('Aurelia Üçlü Halka', 'DA-AVZ-01', 'tr');
  assert.ok(trUrl.startsWith('https://wa.me/905432128238?text='));
  const decodedTr = decodeURIComponent(trUrl.split('text=')[1]);
  assert.ok(decodedTr.includes('Aurelia Üçlü Halka'));
  assert.ok(decodedTr.includes('DA-AVZ-01'));
  assert.ok(decodedTr.includes('teklif'));

  const enUrl = buildWhatsAppUrl('Aurelia Triple Ring', 'DA-AVZ-01', 'en');
  const decodedEn = decodeURIComponent(enUrl.split('text=')[1]);
  assert.ok(decodedEn.includes('Aurelia Triple Ring'));
  assert.ok(decodedEn.includes('quote'));
});

test('reorderCategories moves items up and down and normalizes order', () => {
  const movedUp = reorderCategories(mockCategories, 'c2', 'up');
  assert.deepEqual(
    movedUp.map((c) => c.id),
    ['c2', 'c1', 'c3']
  );
  assert.deepEqual(
    movedUp.map((c) => c.order),
    [1, 2, 3]
  );

  const movedDown = reorderCategories(mockCategories, 'c1', 'down');
  assert.deepEqual(
    movedDown.map((c) => c.id),
    ['c2', 'c1', 'c3']
  );

  const outOfBounds = reorderCategories(mockCategories, 'c1', 'up');
  assert.deepEqual(
    outOfBounds.map((c) => c.id),
    ['c1', 'c2', 'c3']
  );
});

test('filterProductsByCategory filters correctly by slug', () => {
  assert.equal(filterProductsByCategory(mockProducts, mockCategories, null).length, 2);
  assert.equal(filterProductsByCategory(mockProducts, mockCategories, 'all').length, 2);
  const avize = filterProductsByCategory(mockProducts, mockCategories, 'avize');
  assert.equal(avize.length, 1);
  assert.equal(avize[0].sku, 'DA-AVZ-01');
  assert.equal(filterProductsByCategory(mockProducts, mockCategories, 'nonexistent').length, 0);
});

test('validateCategoryInput enforces required fields and unique slug', () => {
  const empty = validateCategoryInput(
    { nameTr: '', nameEn: '', slug: '', coverImage: '' },
    mockCategories
  );
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.nameTr);
  assert.ok(empty.errors.slug);

  const dup = validateCategoryInput(
    { nameTr: 'Avize', nameEn: 'Chandelier', slug: 'avize', coverImage: 'x.jpg' },
    mockCategories
  );
  assert.equal(dup.valid, false);
  assert.ok(dup.errors.slug);

  const editingSame = validateCategoryInput(
    { nameTr: 'Avize', nameEn: 'Chandelier', slug: 'avize', coverImage: 'x.jpg' },
    mockCategories,
    'c1'
  );
  assert.equal(editingSame.valid, true);
});

test('validateProductInput enforces required fields and unique SKU and slug', () => {
  const dup = validateProductInput(
    {
      nameTr: 'Yeni',
      nameEn: 'New',
      sku: 'da-avz-01',
      categoryId: 'c1',
      slug: 'aurelia-uclu-halka',
      coverImage: 'img.jpg',
    },
    mockProducts
  );
  assert.equal(dup.valid, false);
  assert.ok(dup.errors.sku);
  assert.ok(dup.errors.slug);

  const valid = validateProductInput(
    {
      nameTr: 'Yeni Model',
      nameEn: 'New Model',
      sku: 'DA-AVZ-99',
      categoryId: 'c1',
      slug: 'yeni-model',
      coverImage: 'img.jpg',
    },
    mockProducts
  );
  assert.equal(valid.valid, true);
});

test('calculateCatalogMetrics computes product, category, SEO, and image totals accurately', () => {
  const withSeo: Product[] = [
    {
      ...mockProducts[0],
      galleryImages: ['g1.jpg', 'g2.jpg'],
      seo: { slug: 'a', metaTitle: 'Title', metaDescription: 'Desc', imageAlt: 'Alt' },
    },
    {
      ...mockProducts[1],
      galleryImages: [],
      seo: { slug: 'b', metaTitle: 'Title Only', metaDescription: '', imageAlt: '' },
    },
  ];
  const metrics = calculateCatalogMetrics(mockCategories, withSeo);
  assert.equal(metrics.totalProducts, 2);
  assert.equal(metrics.activeCategories, 3);
  assert.equal(metrics.seoCompletedProducts, 1);
  assert.equal(metrics.seoCompletionRatio, '1 / 2');
  assert.equal(metrics.totalImages, 4);
});

test('buildSeoAuditItems marks complete vs missing metadata across products and categories', () => {
  const items = buildSeoAuditItems(mockCategories, mockProducts);
  assert.equal(items.length, 5);
  assert.equal(items.every((item) => item.complete === false), true);
  assert.equal(items[0].kind, 'product');
  assert.equal(items[2].kind, 'category');
});

test('isBlueprintMedia and resolveProductHoverImage prevent blueprint wireframe swaps on cards', () => {
  assert.equal(isBlueprintMedia('blueprint:ring'), true);
  assert.equal(isBlueprintMedia('/src/assets/images/product_avize.jpg'), false);
  assert.equal(isBlueprintMedia(undefined), false);

  assert.equal(
    resolveProductHoverImage({ coverImage: 'off.jpg', hoverImage: 'on.jpg' }),
    'on.jpg'
  );
  assert.equal(
    resolveProductHoverImage({ coverImage: 'off.jpg', hoverImage: 'blueprint:ring' }),
    null
  );
  assert.equal(
    resolveProductHoverImage({ coverImage: 'off.jpg', hoverImage: 'off.jpg' }),
    null
  );
  assert.equal(
    resolveProductHoverImage({ coverImage: 'off.jpg', hoverImage: '   ' }),
    null
  );

  const metricsWithHover = calculateCatalogMetrics(mockCategories, [
    { ...mockProducts[0], hoverImage: 'on.jpg', galleryImages: ['blueprint:ring'] },
  ]);
  assert.equal(metricsWithHover.totalImages, 3);
});

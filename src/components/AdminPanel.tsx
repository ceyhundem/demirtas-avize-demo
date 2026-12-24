import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRAND_CONTACT,
  Category,
  Product,
  SeoMetadata,
} from '../types/catalog';
import { PRESET_MEDIA_OPTIONS } from '../data/seedData';
import {
  findCategoryById,
  reorderCategories,
  slugify,
  sortCategories,
  suggestMetaTitle,
  validateCategoryInput,
  validateProductInput,
} from '../utils/catalogLogic';
import { SafeImage } from './SafeImage';
import { MediaPicker } from './admin/MediaPicker';
import { SeoFieldsSection } from './admin/SeoFieldsSection';

interface AdminPanelProps {
  categories: Category[];
  products: Product[];
  onSaveCategories: (categories: Category[]) => void;
  onSaveProducts: (products: Product[]) => void;
  onResetDefaults: () => void;
  onNavigate: (path: string) => void;
}

type AdminSection = 'categories' | 'products';
type CategoryFormTab = 'general' | 'seo';
type ProductFormTab = 'general' | 'media' | 'specs' | 'seo';

interface CategoryDraft {
  id?: string;
  nameTr: string;
  nameEn: string;
  descriptionTr: string;
  descriptionEn: string;
  coverImage: string;
  seo: SeoMetadata;
}

interface ProductDraft {
  id?: string;
  nameTr: string;
  nameEn: string;
  sku: string;
  categoryId: string;
  shortDescriptionTr: string;
  shortDescriptionEn: string;
  coverImage: string;
  galleryImages: string[];
  dimensions: string;
  materialTr: string;
  materialEn: string;
  colorTemperature: string;
  socketOrLed: string;
  mountingTr: string;
  mountingEn: string;
  ipRating: string;
  seo: SeoMetadata;
}

function createEmptyCategoryDraft(): CategoryDraft {
  return {
    nameTr: '',
    nameEn: '',
    descriptionTr: '',
    descriptionEn: '',
    coverImage: PRESET_MEDIA_OPTIONS[1].value,
    seo: { slug: '', metaTitle: '', metaDescription: '', imageAlt: '' },
  };
}

function createEmptyProductDraft(defaultCategoryId: string): ProductDraft {
  return {
    nameTr: '',
    nameEn: '',
    sku: '',
    categoryId: defaultCategoryId,
    shortDescriptionTr: '',
    shortDescriptionEn: '',
    coverImage: PRESET_MEDIA_OPTIONS[1].value,
    galleryImages: [],
    dimensions: '',
    materialTr: '',
    materialEn: '',
    colorTemperature: '2700K',
    socketOrLed: '',
    mountingTr: '',
    mountingEn: '',
    ipRating: 'IP20',
    seo: { slug: '', metaTitle: '', metaDescription: '', imageAlt: '' },
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  categories,
  products,
  onSaveCategories,
  onSaveProducts,
  onResetDefaults,
  onNavigate,
}) => {
  const [section, setSection] = useState<AdminSection>('categories');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Category modal/form state
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);
  const [categoryTab, setCategoryTab] = useState<CategoryFormTab>('general');
  const [categoryErrors, setCategoryErrors] = useState<Record<string, string>>({});

  // Product modal/form state
  const [productDraft, setProductDraft] = useState<ProductDraft | null>(null);
  const [productTab, setProductTab] = useState<ProductFormTab>('general');
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');

  const sortedCategories = useMemo(() => sortCategories(categories), [categories]);

  const filteredAdminProducts = useMemo(() => {
    if (productCategoryFilter === 'all') return products;
    return products.filter((p) => p.categoryId === productCategoryFilter);
  }, [products, productCategoryFilter]);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 3200);
  };

  /* -------------------- CATEGORY HANDLERS -------------------- */
  const openNewCategory = () => {
    setCategoryDraft(createEmptyCategoryDraft());
    setCategoryTab('general');
    setCategoryErrors({});
  };

  const openEditCategory = (cat: Category) => {
    setCategoryDraft({
      id: cat.id,
      nameTr: cat.name.tr,
      nameEn: cat.name.en,
      descriptionTr: cat.description.tr,
      descriptionEn: cat.description.en,
      coverImage: cat.coverImage,
      seo: { ...cat.seo },
    });
    setCategoryTab('general');
    setCategoryErrors({});
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryDraft) return;

    const normalizedSlug = slugify(categoryDraft.seo.slug || categoryDraft.nameTr);
    const validation = validateCategoryInput(
      {
        nameTr: categoryDraft.nameTr,
        nameEn: categoryDraft.nameEn,
        slug: normalizedSlug,
        coverImage: categoryDraft.coverImage,
      },
      categories,
      categoryDraft.id
    );

    if (!validation.valid) {
      setCategoryErrors(validation.errors);
      if (validation.errors.slug && !validation.errors.nameTr && !validation.errors.nameEn) {
        setCategoryTab('seo');
      } else {
        setCategoryTab('general');
      }
      return;
    }

    const seo: SeoMetadata = {
      slug: normalizedSlug,
      metaTitle: categoryDraft.seo.metaTitle.trim() || suggestMetaTitle(categoryDraft.nameTr),
      metaDescription: categoryDraft.seo.metaDescription.trim(),
      imageAlt: categoryDraft.seo.imageAlt.trim() || `${categoryDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
    };

    if (categoryDraft.id) {
      const next = categories.map((c) =>
        c.id === categoryDraft.id
          ? {
              ...c,
              name: { tr: categoryDraft.nameTr.trim(), en: categoryDraft.nameEn.trim() },
              description: {
                tr: categoryDraft.descriptionTr.trim(),
                en: categoryDraft.descriptionEn.trim(),
              },
              coverImage: categoryDraft.coverImage.trim(),
              seo,
            }
          : c
      );
      onSaveCategories(next);
      showNotice('Kategori güncellendi.');
    } else {
      const created: Category = {
        id: `cat-${Date.now()}`,
        order: sortedCategories.length + 1,
        name: { tr: categoryDraft.nameTr.trim(), en: categoryDraft.nameEn.trim() },
        description: {
          tr: categoryDraft.descriptionTr.trim(),
          en: categoryDraft.descriptionEn.trim(),
        },
        coverImage: categoryDraft.coverImage.trim(),
        seo,
      };
      onSaveCategories([...sortedCategories, created]);
      showNotice('Yeni kategori eklendi.');
    }

    setCategoryDraft(null);
    setCategoryErrors({});
  };

  const handleMoveCategory = (id: string, direction: 'up' | 'down') => {
    onSaveCategories(reorderCategories(sortedCategories, id, direction));
  };

  const handleDeleteCategory = (id: string) => {
    const remaining = sortedCategories
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx + 1 }));
    onSaveCategories(remaining);
    setConfirmDeleteId(null);
    showNotice('Kategori silindi.');
  };

  /* -------------------- PRODUCT HANDLERS -------------------- */
  const openNewProduct = () => {
    const defaultCat = sortedCategories[0]?.id ?? '';
    setProductDraft(createEmptyProductDraft(defaultCat));
    setProductTab('general');
    setProductErrors({});
  };

  const openEditProduct = (prod: Product) => {
    setProductDraft({
      id: prod.id,
      nameTr: prod.name.tr,
      nameEn: prod.name.en,
      sku: prod.sku,
      categoryId: prod.categoryId,
      shortDescriptionTr: prod.shortDescription.tr,
      shortDescriptionEn: prod.shortDescription.en,
      coverImage: prod.coverImage,
      galleryImages: [...prod.galleryImages],
      dimensions: prod.specs.dimensions,
      materialTr: prod.specs.material.tr,
      materialEn: prod.specs.material.en,
      colorTemperature: prod.specs.colorTemperature,
      socketOrLed: prod.specs.socketOrLed,
      mountingTr: prod.specs.mounting?.tr ?? '',
      mountingEn: prod.specs.mounting?.en ?? '',
      ipRating: prod.specs.ipRating ?? '',
      seo: { ...prod.seo },
    });
    setProductTab('general');
    setProductErrors({});
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDraft) return;

    const normalizedSlug = slugify(productDraft.seo.slug || productDraft.nameTr);
    const validation = validateProductInput(
      {
        nameTr: productDraft.nameTr,
        nameEn: productDraft.nameEn,
        sku: productDraft.sku,
        categoryId: productDraft.categoryId,
        slug: normalizedSlug,
        coverImage: productDraft.coverImage,
      },
      products,
      productDraft.id
    );

    if (!validation.valid) {
      setProductErrors(validation.errors);
      if (validation.errors.coverImage) {
        setProductTab('media');
      } else if (
        validation.errors.slug &&
        !validation.errors.nameTr &&
        !validation.errors.nameEn &&
        !validation.errors.sku &&
        !validation.errors.categoryId
      ) {
        setProductTab('seo');
      } else {
        setProductTab('general');
      }
      return;
    }

    const seo: SeoMetadata = {
      slug: normalizedSlug,
      metaTitle: productDraft.seo.metaTitle.trim() || suggestMetaTitle(productDraft.nameTr),
      metaDescription: productDraft.seo.metaDescription.trim(),
      imageAlt:
        productDraft.seo.imageAlt.trim() ||
        `${productDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
    };

    const payload: Product = {
      id: productDraft.id ?? `prod-${Date.now()}`,
      sku: productDraft.sku.trim().toUpperCase(),
      categoryId: productDraft.categoryId,
      name: { tr: productDraft.nameTr.trim(), en: productDraft.nameEn.trim() },
      shortDescription: {
        tr: productDraft.shortDescriptionTr.trim(),
        en: productDraft.shortDescriptionEn.trim(),
      },
      coverImage: productDraft.coverImage.trim(),
      galleryImages: productDraft.galleryImages.map((g) => g.trim()).filter(Boolean),
      specs: {
        dimensions: productDraft.dimensions.trim() || 'Belirtilmedi',
        material: {
          tr: productDraft.materialTr.trim() || 'Pirinç / Cam',
          en: productDraft.materialEn.trim() || productDraft.materialTr.trim() || 'Brass / Glass',
        },
        colorTemperature: productDraft.colorTemperature.trim() || '2700K',
        socketOrLed: productDraft.socketOrLed.trim() || 'Entegre LED',
        mounting: productDraft.mountingTr.trim()
          ? {
              tr: productDraft.mountingTr.trim(),
              en: productDraft.mountingEn.trim() || productDraft.mountingTr.trim(),
            }
          : undefined,
        ipRating: productDraft.ipRating.trim() || undefined,
      },
      seo,
      createdAt: productDraft.id
        ? products.find((p) => p.id === productDraft.id)?.createdAt ?? new Date().toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    };

    if (productDraft.id) {
      onSaveProducts(products.map((p) => (p.id === productDraft.id ? payload : p)));
      showNotice('Ürün güncellendi.');
    } else {
      onSaveProducts([payload, ...products]);
      showNotice('Yeni ürün eklendi.');
    }

    setProductDraft(null);
    setProductErrors({});
  };

  const handleDeleteProduct = (id: string) => {
    onSaveProducts(products.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    showNotice('Ürün silindi.');
  };

  const handleAddGallerySlot = () => {
    if (!productDraft) return;
    setProductDraft({
      ...productDraft,
      galleryImages: [...productDraft.galleryImages, PRESET_MEDIA_OPTIONS[6].value],
    });
  };

  const handleUpdateGallerySlot = (idx: number, val: string) => {
    if (!productDraft) return;
    const next = [...productDraft.galleryImages];
    next[idx] = val;
    setProductDraft({ ...productDraft, galleryImages: next });
  };

  const handleRemoveGallerySlot = (idx: number) => {
    if (!productDraft) return;
    setProductDraft({
      ...productDraft,
      galleryImages: productDraft.galleryImages.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F3EF] text-[#1C1D1F]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-[#EDEBE6]/10 bg-[#161616] text-[#EDEBE6]">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-6 px-6 lg:px-10">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="font-serif text-lg tracking-[0.16em] text-[#EDEBE6] hover:text-[#C9A25E] whitespace-nowrap"
            >
              {BRAND_CONTACT.wordmark}
            </a>
            <span aria-hidden="true" className="text-[#EDEBE6]/25">
              /
            </span>
            <span className="text-xs tracking-[0.12em] text-[#C9A25E] whitespace-nowrap">
              Yönetim Paneli
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/koleksiyon')}
            className="inline-flex min-h-[38px] items-center gap-2 border border-[#EDEBE6]/25 px-4 py-1.5 text-xs tracking-[0.08em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:text-[#C9A25E] whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
            <span>Siteye Dön</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1380px] px-6 py-10 lg:px-10 lg:py-14">
        {/* Heading & Notice */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#1C1D1F]/12 pb-8 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-normal text-[#1C1D1F]">
              Katalog Yönetimi
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#1C1D1F]/62">
              Kategorileri sıralayın, ürünleri ve teknik özelliklerini güncelleyin, SEO meta alanlarını düzenleyin. Veriler yerel tarayıcı belleğinde saklanır.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {confirmReset ? (
              <div className="flex items-center gap-2 border border-[#9B2C2C]/40 bg-white px-3 py-1.5 text-xs">
                <span className="text-[#1C1D1F]/80">Örnek veriye dönülsün mü?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    showNotice('Varsayılan katalog verileri yüklendi.');
                  }}
                  className="font-medium text-[#9B2C2C] hover:underline"
                >
                  Evet
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[#1C1D1F]/55 hover:underline"
                >
                  Vazgeç
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[42px] items-center gap-2 border border-[#1C1D1F]/20 bg-white px-4 py-2 text-xs tracking-[0.06em] text-[#1C1D1F]/75 transition-colors hover:border-[#1C1D1F] hover:text-[#1C1D1F]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.25} />
                <span>Varsayılanlara Sıfırla</span>
              </button>
            )}

            <button
              type="button"
              onClick={section === 'categories' ? openNewCategory : openNewProduct}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#1C1D1F] bg-[#1C1D1F] px-5 py-2 text-xs tracking-[0.08em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
            >
              <Plus className="h-4 w-4" strokeWidth={1.25} />
              <span>{section === 'categories' ? 'Yeni Kategori' : 'Yeni Ürün'}</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-8 flex items-center justify-between gap-6 border-b border-[#1C1D1F]/12">
          <div role="tablist" aria-label="Yönetim Bölümleri" className="flex items-center gap-8">
            <button
              type="button"
              role="tab"
              aria-selected={section === 'categories'}
              onClick={() => {
                setSection('categories');
                setConfirmDeleteId(null);
              }}
              className={`relative pb-4 text-sm tracking-[0.06em] transition-colors whitespace-nowrap ${
                section === 'categories'
                  ? 'font-medium text-[#1C1D1F]'
                  : 'text-[#1C1D1F]/55 hover:text-[#1C1D1F]'
              }`}
            >
              Kategoriler ({sortedCategories.length})
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E] transition-transform origin-left ${
                  section === 'categories' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={section === 'products'}
              onClick={() => {
                setSection('products');
                setConfirmDeleteId(null);
              }}
              className={`relative pb-4 text-sm tracking-[0.06em] transition-colors whitespace-nowrap ${
                section === 'products'
                  ? 'font-medium text-[#1C1D1F]'
                  : 'text-[#1C1D1F]/55 hover:text-[#1C1D1F]'
              }`}
            >
              Ürünler ({products.length})
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E] transition-transform origin-left ${
                  section === 'products' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          </div>

          {statusNotice && (
            <p role="status" className="pb-3 text-xs font-medium text-[#8E6F3A]">
              {statusNotice}
            </p>
          )}
        </div>

        {/* -------------------- KATEGORİLER TABLOSU -------------------- */}
        {section === 'categories' && (
          <div className="mt-8 overflow-x-auto border border-[#1C1D1F]/12 bg-white">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#1C1D1F]/12 bg-[#EFECE6]/60 text-[11px] font-medium tracking-[0.12em] text-[#1C1D1F]/60">
                  <th className="px-4 py-3.5 w-20">Sıra</th>
                  <th className="px-4 py-3.5 w-28">Kapak</th>
                  <th className="px-4 py-3.5">Kategori (TR / EN)</th>
                  <th className="px-4 py-3.5">URL Slug</th>
                  <th className="px-4 py-3.5 text-center w-24">Ürün</th>
                  <th className="px-4 py-3.5 text-right w-48">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1D1F]/10 text-sm">
                {sortedCategories.map((cat, idx) => {
                  const count = products.filter((p) => p.categoryId === cat.id).length;
                  const isConfirming = confirmDeleteId === cat.id;

                  return (
                    <tr key={cat.id} className="hover:bg-[#F5F3EF]/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="w-5 tabular-nums text-xs text-[#1C1D1F]/55">
                            {idx + 1}
                          </span>
                          <div className="flex flex-col">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveCategory(cat.id, 'up')}
                              aria-label={`${cat.name.tr} kategorisini yukarı taşı`}
                              className="p-0.5 text-[#1C1D1F]/55 hover:text-[#1C1D1F] disabled:opacity-25"
                            >
                              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.25} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sortedCategories.length - 1}
                              onClick={() => handleMoveCategory(cat.id, 'down')}
                              aria-label={`${cat.name.tr} kategorisini aşağı taşı`}
                              className="p-0.5 text-[#1C1D1F]/55 hover:text-[#1C1D1F] disabled:opacity-25"
                            >
                              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.25} />
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="aspect-[4/3] w-20 overflow-hidden border border-[#1C1D1F]/10 bg-[#EFECE6]">
                          <SafeImage
                            src={cat.coverImage}
                            alt={cat.name.tr}
                            tone="light"
                            compact
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-serif text-xl font-normal text-[#1C1D1F]">
                          {cat.name.tr}
                        </p>
                        <p className="text-xs text-[#1C1D1F]/52">{cat.name.en}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#1C1D1F]/65">
                        /{cat.seo.slug}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums text-xs text-[#1C1D1F]/70">
                        {count}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="font-medium text-[#9B2C2C] hover:underline"
                            >
                              Silmeyi Onayla
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[#1C1D1F]/55 hover:underline"
                            >
                              İptal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditCategory(cat)}
                              aria-label={`${cat.name.tr} düzenle`}
                              className="inline-flex h-9 items-center gap-1.5 border border-[#1C1D1F]/15 px-3 text-xs text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                            >
                              <Edit3 className="h-3.5 w-3.5" strokeWidth={1.25} />
                              <span>Düzenle</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(cat.id)}
                              aria-label={`${cat.name.tr} sil`}
                              className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1D1F]/15 text-[#1C1D1F]/60 transition-colors hover:border-[#9B2C2C] hover:text-[#9B2C2C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* -------------------- ÜRÜNLER TABLOSU -------------------- */}
        {section === 'products' && (
          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="admin-cat-filter" className="text-xs tracking-[0.06em] text-[#1C1D1F]/60">
                Kategoriye göre filtrele:
              </label>
              <select
                id="admin-cat-filter"
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="border border-[#1C1D1F]/20 bg-white px-3.5 py-2 text-xs text-[#1C1D1F] focus:border-[#C9A25E] focus:outline-none"
              >
                <option value="all">Tüm Kategoriler ({products.length})</option>
                {sortedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.tr}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto border border-[#1C1D1F]/12 bg-white">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#1C1D1F]/12 bg-[#EFECE6]/60 text-[11px] font-medium tracking-[0.12em] text-[#1C1D1F]/60">
                    <th className="px-4 py-3.5 w-28">Görsel</th>
                    <th className="px-4 py-3.5">Ürün Adı (TR / EN)</th>
                    <th className="px-4 py-3.5">SKU</th>
                    <th className="px-4 py-3.5">Kategori</th>
                    <th className="px-4 py-3.5">Slug</th>
                    <th className="px-4 py-3.5 text-right w-48">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1D1F]/10 text-sm">
                  {filteredAdminProducts.map((prod) => {
                    const cat = findCategoryById(sortedCategories, prod.categoryId);
                    const isConfirming = confirmDeleteId === prod.id;

                    return (
                      <tr key={prod.id} className="hover:bg-[#F5F3EF]/60">
                        <td className="px-4 py-3">
                          <div className="aspect-[4/3] w-20 overflow-hidden border border-[#1C1D1F]/10 bg-[#EFECE6]">
                            <SafeImage
                              src={prod.coverImage}
                              alt={prod.name.tr}
                              tone="light"
                              compact
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-serif text-xl font-normal text-[#1C1D1F]">
                            {prod.name.tr}
                          </p>
                          <p className="text-xs text-[#1C1D1F]/52">{prod.name.en}</p>
                        </td>
                        <td className="px-4 py-3 tabular-nums text-xs tracking-[0.08em] text-[#1C1D1F]/80">
                          {prod.sku}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#1C1D1F]/70">
                          {cat?.name.tr ?? '—'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[#1C1D1F]/60">
                          /{prod.seo.slug}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {isConfirming ? (
                            <div className="inline-flex items-center gap-3 text-xs">
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.id)}
                                className="font-medium text-[#9B2C2C] hover:underline"
                              >
                                Silmeyi Onayla
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[#1C1D1F]/55 hover:underline"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(prod)}
                                aria-label={`${prod.name.tr} düzenle`}
                                className="inline-flex h-9 items-center gap-1.5 border border-[#1C1D1F]/15 px-3 text-xs text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                              >
                                <Edit3 className="h-3.5 w-3.5" strokeWidth={1.25} />
                                <span>Düzenle</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(prod.id)}
                                aria-label={`${prod.name.tr} sil`}
                                className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1D1F]/15 text-[#1C1D1F]/60 transition-colors hover:border-[#9B2C2C] hover:text-[#9B2C2C]"
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAdminProducts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#1C1D1F]/55">
                        Bu filtreye uygun ürün bulunamadı.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* -------------------- KATEGORİ DÜZENLEME MODALI -------------------- */}
      {categoryDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={categoryDraft.id ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/70 p-4"
        >
          <form
            onSubmit={handleSaveCategory}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col border border-[#1C1D1F]/20 bg-[#F5F3EF] text-[#1C1D1F]"
          >
            <div className="flex items-center justify-between border-b border-[#1C1D1F]/12 px-6 py-5">
              <h2 className="font-serif text-2xl font-normal">
                {categoryDraft.id ? 'Kategoriyi Düzenle' : 'Yeni Kategori'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                aria-label="Formu kapat"
                className="flex h-9 w-9 items-center justify-center text-[#1C1D1F]/60 hover:text-[#1C1D1F]"
              >
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            <div className="flex gap-6 border-b border-[#1C1D1F]/12 px-6">
              <button
                type="button"
                onClick={() => setCategoryTab('general')}
                className={`relative py-3 text-xs tracking-[0.1em] ${
                  categoryTab === 'general' ? 'font-medium text-[#1C1D1F]' : 'text-[#1C1D1F]/55'
                }`}
              >
                Genel Bilgiler
                {categoryTab === 'general' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setCategoryTab('seo')}
                className={`relative py-3 text-xs tracking-[0.1em] ${
                  categoryTab === 'seo' ? 'font-medium text-[#1C1D1F]' : 'text-[#1C1D1F]/55'
                }`}
              >
                SEO Ayarları
                {categoryTab === 'seo' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E]" />
                )}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {categoryTab === 'general' ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cat-name-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]">
                        Kategori Adı (TR) *
                      </label>
                      <input
                        id="cat-name-tr"
                        type="text"
                        value={categoryDraft.nameTr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCategoryDraft({
                            ...categoryDraft,
                            nameTr: val,
                            seo: categoryDraft.id
                              ? categoryDraft.seo
                              : {
                                  ...categoryDraft.seo,
                                  slug: slugify(val),
                                  metaTitle: suggestMetaTitle(val),
                                },
                          });
                        }}
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                      />
                      {categoryErrors.nameTr && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{categoryErrors.nameTr}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="cat-name-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]">
                        Kategori Adı (EN) *
                      </label>
                      <input
                        id="cat-name-en"
                        type="text"
                        value={categoryDraft.nameEn}
                        onChange={(e) => setCategoryDraft({ ...categoryDraft, nameEn: e.target.value })}
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                      />
                      {categoryErrors.nameEn && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{categoryErrors.nameEn}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cat-desc-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]">
                      Kısa Açıklama (TR)
                    </label>
                    <textarea
                      id="cat-desc-tr"
                      rows={2}
                      value={categoryDraft.descriptionTr}
                      onChange={(e) =>
                        setCategoryDraft({ ...categoryDraft, descriptionTr: e.target.value })
                      }
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cat-desc-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]">
                      Kısa Açıklama (EN)
                    </label>
                    <textarea
                      id="cat-desc-en"
                      rows={2}
                      value={categoryDraft.descriptionEn}
                      onChange={(e) =>
                        setCategoryDraft({ ...categoryDraft, descriptionEn: e.target.value })
                      }
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <MediaPicker
                    label="Kapak Görseli *"
                    value={categoryDraft.coverImage}
                    onChange={(coverImage) => setCategoryDraft({ ...categoryDraft, coverImage })}
                    error={categoryErrors.coverImage}
                  />
                </div>
              ) : (
                <SeoFieldsSection
                  seo={categoryDraft.seo}
                  sourceNameTr={categoryDraft.nameTr}
                  slugError={categoryErrors.slug}
                  onChange={(seo) => setCategoryDraft({ ...categoryDraft, seo })}
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#1C1D1F]/12 px-6 py-4">
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                className="min-h-[42px] border border-[#1C1D1F]/20 bg-white px-5 text-xs tracking-[0.08em] text-[#1C1D1F] hover:border-[#1C1D1F]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[42px] border border-[#1C1D1F] bg-[#1C1D1F] px-6 text-xs tracking-[0.1em] text-[#EDEBE6] hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* -------------------- ÜRÜN DÜZENLEME MODALI -------------------- */}
      {productDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={productDraft.id ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/70 p-4"
        >
          <form
            onSubmit={handleSaveProduct}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col border border-[#1C1D1F]/20 bg-[#F5F3EF] text-[#1C1D1F]"
          >
            <div className="flex items-center justify-between border-b border-[#1C1D1F]/12 px-6 py-5">
              <h2 className="font-serif text-2xl font-normal">
                {productDraft.id ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                aria-label="Ürün formunu kapat"
                className="flex h-9 w-9 items-center justify-center text-[#1C1D1F]/60 hover:text-[#1C1D1F]"
              >
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            <div className="flex flex-wrap gap-6 border-b border-[#1C1D1F]/12 px-6">
              {(
                [
                  { id: 'general', label: 'Genel Bilgiler' },
                  { id: 'media', label: 'Görseller' },
                  { id: 'specs', label: 'Teknik Özellikler' },
                  { id: 'seo', label: 'SEO Ayarları' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProductTab(tab.id)}
                  className={`relative py-3 text-xs tracking-[0.08em] whitespace-nowrap ${
                    productTab === tab.id ? 'font-medium text-[#1C1D1F]' : 'text-[#1C1D1F]/55'
                  }`}
                >
                  {tab.label}
                  {productTab === tab.id && (
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E]" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {productTab === 'general' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prod-name-tr" className="mb-1.5 block text-xs font-medium">
                        Ürün Adı (TR) *
                      </label>
                      <input
                        id="prod-name-tr"
                        type="text"
                        value={productDraft.nameTr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setProductDraft({
                            ...productDraft,
                            nameTr: val,
                            seo: productDraft.id
                              ? productDraft.seo
                              : {
                                  ...productDraft.seo,
                                  slug: slugify(val),
                                  metaTitle: suggestMetaTitle(val),
                                },
                          });
                        }}
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.nameTr && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{productErrors.nameTr}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="prod-name-en" className="mb-1.5 block text-xs font-medium">
                        Ürün Adı (EN) *
                      </label>
                      <input
                        id="prod-name-en"
                        type="text"
                        value={productDraft.nameEn}
                        onChange={(e) => setProductDraft({ ...productDraft, nameEn: e.target.value })}
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.nameEn && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{productErrors.nameEn}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prod-sku" className="mb-1.5 block text-xs font-medium">
                        Ürün Kodu (SKU) *
                      </label>
                      <input
                        id="prod-sku"
                        type="text"
                        value={productDraft.sku}
                        onChange={(e) => setProductDraft({ ...productDraft, sku: e.target.value })}
                        placeholder="DA-AVZ-109"
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.sku && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{productErrors.sku}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="prod-category" className="mb-1.5 block text-xs font-medium">
                        Kategori *
                      </label>
                      <select
                        id="prod-category"
                        value={productDraft.categoryId}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, categoryId: e.target.value })
                        }
                        className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                      >
                        <option value="">Seçiniz...</option>
                        {sortedCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name.tr}
                          </option>
                        ))}
                      </select>
                      {productErrors.categoryId && (
                        <p className="mt-1 text-xs text-[#9B2C2C]">{productErrors.categoryId}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prod-desc-tr" className="mb-1.5 block text-xs font-medium">
                      Kısa Açıklama (TR)
                    </label>
                    <textarea
                      id="prod-desc-tr"
                      rows={3}
                      value={productDraft.shortDescriptionTr}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, shortDescriptionTr: e.target.value })
                      }
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="prod-desc-en" className="mb-1.5 block text-xs font-medium">
                      Kısa Açıklama (EN)
                    </label>
                    <textarea
                      id="prod-desc-en"
                      rows={3}
                      value={productDraft.shortDescriptionEn}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, shortDescriptionEn: e.target.value })
                      }
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {productTab === 'media' && (
                <div className="space-y-8">
                  <MediaPicker
                    label="Kapak Görseli *"
                    value={productDraft.coverImage}
                    onChange={(coverImage) => setProductDraft({ ...productDraft, coverImage })}
                    error={productErrors.coverImage}
                  />

                  <div className="border-t border-[#1C1D1F]/12 pt-6">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-medium tracking-[0.06em]">
                        Galeri / İkincil Görseller ({productDraft.galleryImages.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddGallerySlot}
                        className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#1C1D1F]/25 bg-white px-3 text-[11px] tracking-[0.06em] hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.25} />
                        <span>Görsel Ekle</span>
                      </button>
                    </div>
                    <div className="space-y-6">
                      {productDraft.galleryImages.map((img, idx) => (
                        <div key={`gallery-${idx}`} className="border border-[#1C1D1F]/12 bg-white p-4">
                          <div className="mb-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleRemoveGallerySlot(idx)}
                              className="text-[11px] text-[#9B2C2C] hover:underline"
                            >
                              Slotu Kaldır
                            </button>
                          </div>
                          <MediaPicker
                            label={`Galeri Görseli ${idx + 1}`}
                            value={img}
                            onChange={(val) => handleUpdateGallerySlot(idx, val)}
                          />
                        </div>
                      ))}
                      {productDraft.galleryImages.length === 0 && (
                        <p className="text-xs text-[#1C1D1F]/55">
                          İkincil açı veya teknik çizim eklemek için “Görsel Ekle” butonunu kullanın.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {productTab === 'specs' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="spec-dim" className="mb-1.5 block text-xs font-medium">
                      Ölçüler
                    </label>
                    <input
                      id="spec-dim"
                      type="text"
                      value={productDraft.dimensions}
                      onChange={(e) => setProductDraft({ ...productDraft, dimensions: e.target.value })}
                      placeholder="Ø90 × H 120 cm"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-kelvin" className="mb-1.5 block text-xs font-medium">
                      Işık Rengi / Kelvin
                    </label>
                    <input
                      id="spec-kelvin"
                      type="text"
                      value={productDraft.colorTemperature}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, colorTemperature: e.target.value })
                      }
                      placeholder="2700K (CRI 95+)"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mat-tr" className="mb-1.5 block text-xs font-medium">
                      Materyal (TR)
                    </label>
                    <input
                      id="spec-mat-tr"
                      type="text"
                      value={productDraft.materialTr}
                      onChange={(e) => setProductDraft({ ...productDraft, materialTr: e.target.value })}
                      placeholder="Fırçalanmış Pirinç, Alabaster"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mat-en" className="mb-1.5 block text-xs font-medium">
                      Materyal (EN)
                    </label>
                    <input
                      id="spec-mat-en"
                      type="text"
                      value={productDraft.materialEn}
                      onChange={(e) => setProductDraft({ ...productDraft, materialEn: e.target.value })}
                      placeholder="Brushed Brass, Alabaster"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-socket" className="mb-1.5 block text-xs font-medium">
                      Duy / LED Tipi
                    </label>
                    <input
                      id="spec-socket"
                      type="text"
                      value={productDraft.socketOrLed}
                      onChange={(e) => setProductDraft({ ...productDraft, socketOrLed: e.target.value })}
                      placeholder="Entegre LED · 48W · DALI"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-ip" className="mb-1.5 block text-xs font-medium">
                      Koruma Sınıfı (IP)
                    </label>
                    <input
                      id="spec-ip"
                      type="text"
                      value={productDraft.ipRating}
                      onChange={(e) => setProductDraft({ ...productDraft, ipRating: e.target.value })}
                      placeholder="IP20"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mount-tr" className="mb-1.5 block text-xs font-medium">
                      Montaj (TR)
                    </label>
                    <input
                      id="spec-mount-tr"
                      type="text"
                      value={productDraft.mountingTr}
                      onChange={(e) => setProductDraft({ ...productDraft, mountingTr: e.target.value })}
                      placeholder="Sıva altı / Çelik askılı"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mount-en" className="mb-1.5 block text-xs font-medium">
                      Montaj (EN)
                    </label>
                    <input
                      id="spec-mount-en"
                      type="text"
                      value={productDraft.mountingEn}
                      onChange={(e) => setProductDraft({ ...productDraft, mountingEn: e.target.value })}
                      placeholder="Recessed / Cable suspended"
                      className="w-full border border-[#1C1D1F]/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {productTab === 'seo' && (
                <SeoFieldsSection
                  seo={productDraft.seo}
                  sourceNameTr={productDraft.nameTr}
                  slugError={productErrors.slug}
                  onChange={(seo) => setProductDraft({ ...productDraft, seo })}
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#1C1D1F]/12 px-6 py-4">
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                className="min-h-[42px] border border-[#1C1D1F]/20 bg-white px-5 text-xs tracking-[0.08em] text-[#1C1D1F] hover:border-[#1C1D1F]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[42px] border border-[#1C1D1F] bg-[#1C1D1F] px-6 text-xs tracking-[0.1em] text-[#EDEBE6] hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
              >
                Ürünü Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

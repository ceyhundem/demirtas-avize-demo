import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AdminSection,
  AdminSessionUser,
  AdminUserRecord,
} from '../types/auth';
import {
  ActivityLogEntry,
  BRAND_CONTACT,
  Category,
  Product,
  SeoMetadata,
} from '../types/catalog';
import { PRESET_MEDIA_OPTIONS } from '../data/seedData';
import { catalogRepository } from '../services/catalogRepository';
import {
  canAccessSection,
  formatProfilePill,
  hasPermission,
} from '../utils/authLogic';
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
import { AdminOverview } from './admin/AdminOverview';
import { SeoCenterView } from './admin/SeoCenterView';
import { UsersView } from './admin/UsersView';

interface AdminPanelProps {
  currentUser: AdminSessionUser;
  users: AdminUserRecord[];
  categories: Category[];
  products: Product[];
  onSaveUsers: (users: AdminUserRecord[]) => void;
  onSaveCategories: (categories: Category[]) => void;
  onSaveProducts: (products: Product[]) => void;
  onResetDefaults: () => void;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}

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
  hoverImage: string;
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
    hoverImage: '',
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

const SECTION_TITLES: Record<AdminSection, string> = {
  overview: 'Genel Bakış',
  products: 'Ürünler',
  categories: 'Kategoriler',
  seo: 'SEO Merkezi',
  users: 'Kullanıcılar & Yetkiler',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  users,
  categories,
  products,
  onSaveUsers,
  onSaveCategories,
  onSaveProducts,
  onResetDefaults,
  onLogout,
  onNavigate,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const canManageProducts = hasPermission(currentUser, 'manageProducts');
  const canDeleteProducts = hasPermission(currentUser, 'deleteProducts');
  const canManageCategories = hasPermission(currentUser, 'manageCategories');
  const canManageSeo = hasPermission(currentUser, 'manageSeo');
  const isSuperAdmin = currentUser.isSuperAdmin;

  useEffect(() => {
    if (!canAccessSection(currentUser, section)) {
      setSection('overview');
    }
  }, [currentUser, section]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>(() =>
    catalogRepository.loadActivity()
  );

  // Category modal/form state
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft | null>(null);
  const [categoryTab, setCategoryTab] = useState<CategoryFormTab>('general');
  const [categoryErrors, setCategoryErrors] = useState<Record<string, string>>({});

  // Product modal/form state
  const [productDraft, setProductDraft] = useState<ProductDraft | null>(null);
  const [productTab, setProductTab] = useState<ProductFormTab>('general');
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [productSearch, setProductSearch] = useState('');

  const sortedCategories = useMemo(() => sortCategories(categories), [categories]);

  const filteredAdminProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (productCategoryFilter !== 'all' && p.categoryId !== productCategoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        p.name.tr.toLowerCase().includes(query) ||
        p.name.en.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query)
      );
    });
  }, [products, productCategoryFilter, productSearch]);

  const pushActivity = (
    action: ActivityLogEntry['action'],
    label: string,
    detail?: string
  ) => {
    const entry: ActivityLogEntry = {
      id: `act-${Date.now()}`,
      action,
      label,
      detail,
      timestamp: new Date().toISOString(),
    };
    setActivityLog((prev) => {
      const next = [entry, ...prev].slice(0, 25);
      catalogRepository.saveActivity(next);
      return next;
    });
  };

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 3200);
  };

  const switchSection = (next: AdminSection) => {
    if (!canAccessSection(currentUser, next)) return;
    setSection(next);
    setConfirmDeleteId(null);
    setSidebarOpen(false);
  };

  /* -------------------- CATEGORY HANDLERS -------------------- */
  const openNewCategory = () => {
    if (!canManageCategories) return;
    setCategoryDraft(createEmptyCategoryDraft());
    setCategoryTab('general');
    setCategoryErrors({});
  };

  const openEditCategory = (cat: Category, initialTab: CategoryFormTab = 'general') => {
    if (!canManageCategories) return;
    const targetTab: CategoryFormTab = initialTab === 'seo' && !canManageSeo ? 'general' : initialTab;
    setCategoryDraft({
      id: cat.id,
      nameTr: cat.name.tr,
      nameEn: cat.name.en,
      descriptionTr: cat.description.tr,
      descriptionEn: cat.description.en,
      coverImage: cat.coverImage,
      seo: { ...cat.seo },
    });
    setCategoryTab(targetTab);
    setCategoryErrors({});
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryDraft || !canManageCategories) return;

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
      if (
        canManageSeo &&
        validation.errors.slug &&
        !validation.errors.nameTr &&
        !validation.errors.nameEn
      ) {
        setCategoryTab('seo');
      } else {
        setCategoryTab('general');
      }
      return;
    }

    const existingCat = categoryDraft.id
      ? categories.find((c) => c.id === categoryDraft.id)
      : undefined;

    const seo: SeoMetadata = canManageSeo
      ? {
          slug: normalizedSlug,
          metaTitle: categoryDraft.seo.metaTitle.trim() || suggestMetaTitle(categoryDraft.nameTr),
          metaDescription: categoryDraft.seo.metaDescription.trim(),
          imageAlt:
            categoryDraft.seo.imageAlt.trim() ||
            `${categoryDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
        }
      : existingCat
        ? { ...existingCat.seo }
        : {
            slug: normalizedSlug,
            metaTitle: suggestMetaTitle(categoryDraft.nameTr),
            metaDescription: '',
            imageAlt: `${categoryDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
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
      pushActivity(
        'category_updated',
        `${categoryDraft.nameTr.trim()} kategorisi güncellendi`,
        `/${seo.slug}`
      );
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
      pushActivity(
        'category_added',
        `${created.name.tr} kategorisi eklendi`,
        `/${seo.slug}`
      );
      showNotice('Yeni kategori eklendi.');
    }

    setCategoryDraft(null);
    setCategoryErrors({});
  };

  const handleMoveCategory = (id: string, direction: 'up' | 'down') => {
    if (!canManageCategories) return;
    const moved = sortedCategories.find((c) => c.id === id);
    onSaveCategories(reorderCategories(sortedCategories, id, direction));
    if (moved) {
      pushActivity(
        'category_reordered',
        `${moved.name.tr} kategorisi yeniden sıralandı`,
        direction === 'up' ? 'Yukarı taşındı' : 'Aşağı taşındı'
      );
    }
  };

  const handleDeleteCategory = (id: string) => {
    if (!canManageCategories) return;
    const target = sortedCategories.find((c) => c.id === id);
    const remaining = sortedCategories
      .filter((c) => c.id !== id)
      .map((c, idx) => ({ ...c, order: idx + 1 }));
    onSaveCategories(remaining);
    setConfirmDeleteId(null);
    if (target) {
      pushActivity('category_deleted', `${target.name.tr} kategorisi silindi`);
    }
    showNotice('Kategori silindi.');
  };

  /* -------------------- PRODUCT HANDLERS -------------------- */
  const openNewProduct = () => {
    if (!canManageProducts) return;
    const defaultCat = sortedCategories[0]?.id ?? '';
    setProductDraft(createEmptyProductDraft(defaultCat));
    setProductTab('general');
    setProductErrors({});
    setSidebarOpen(false);
  };

  const openEditProduct = (prod: Product, initialTab: ProductFormTab = 'general') => {
    if (!canManageProducts && !(initialTab === 'seo' && canManageSeo)) return;
    const targetTab: ProductFormTab = initialTab === 'seo' && !canManageSeo ? 'general' : initialTab;
    setProductDraft({
      id: prod.id,
      nameTr: prod.name.tr,
      nameEn: prod.name.en,
      sku: prod.sku,
      categoryId: prod.categoryId,
      shortDescriptionTr: prod.shortDescription.tr,
      shortDescriptionEn: prod.shortDescription.en,
      coverImage: prod.coverImage,
      hoverImage: prod.hoverImage ?? '',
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
    setProductTab(targetTab);
    setProductErrors({});
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDraft) return;
    if (!canManageProducts && !(productTab === 'seo' && canManageSeo && productDraft.id)) return;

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
        canManageSeo &&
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

    const existingProd = productDraft.id
      ? products.find((p) => p.id === productDraft.id)
      : undefined;

    const seo: SeoMetadata = canManageSeo
      ? {
          slug: normalizedSlug,
          metaTitle: productDraft.seo.metaTitle.trim() || suggestMetaTitle(productDraft.nameTr),
          metaDescription: productDraft.seo.metaDescription.trim(),
          imageAlt:
            productDraft.seo.imageAlt.trim() ||
            `${productDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
        }
      : existingProd
        ? { ...existingProd.seo }
        : {
            slug: normalizedSlug,
            metaTitle: suggestMetaTitle(productDraft.nameTr),
            metaDescription: '',
            imageAlt: `${productDraft.nameTr} — ${BRAND_CONTACT.brandName}`,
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
      hoverImage: productDraft.hoverImage.trim() || undefined,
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
        ? products.find((p) => p.id === productDraft.id)?.createdAt ??
          new Date().toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    };

    const catName = findCategoryById(sortedCategories, payload.categoryId)?.name.tr;

    if (productDraft.id) {
      onSaveProducts(products.map((p) => (p.id === productDraft.id ? payload : p)));
      pushActivity(
        'product_updated',
        `${payload.name.tr} güncellendi`,
        `${payload.sku}${catName ? ` · ${catName}` : ''}`
      );
      showNotice('Ürün güncellendi.');
    } else {
      onSaveProducts([payload, ...products]);
      pushActivity(
        'product_added',
        `${payload.name.tr} eklendi`,
        `${payload.sku}${catName ? ` · ${catName}` : ''}`
      );
      showNotice('Yeni ürün eklendi.');
    }

    setProductDraft(null);
    setProductErrors({});
  };

  const handleDeleteProduct = (id: string) => {
    if (!canDeleteProducts) return;
    const target = products.find((p) => p.id === id);
    onSaveProducts(products.filter((p) => p.id !== id));
    setConfirmDeleteId(null);
    if (target) {
      pushActivity('product_deleted', `${target.name.tr} silindi`, target.sku);
    }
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

  /* -------------------- SIDEBAR CONTENT -------------------- */
  const renderSidebarNav = () => (
    <div className="flex h-full flex-col border-r border-[#EDEBE6]/10 bg-[#161616] text-[#EDEBE6]">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-[#EDEBE6]/10 px-5 py-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="group flex min-w-0 items-center gap-3"
        >
          <span className="admin-serif flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#C9A25E]/60 bg-[#1C1D1F] text-[15px] font-medium tracking-[0.04em] text-[#C9A25E] transition-colors group-hover:border-[#C9A25E] group-hover:bg-[#C9A25E]/10">
            DA
          </span>
          <div className="min-w-0">
            <span className="admin-serif block text-[13.5px] font-normal leading-[1.18] tracking-[0.1em] text-[#EDEBE6] transition-colors group-hover:text-[#C9A25E]">
              {BRAND_CONTACT.wordmark}
            </span>
            <span className="mt-1 inline-flex items-center rounded-sm border border-[#C9A25E]/35 bg-[#C9A25E]/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[#C9A25E]">
              Yönetim
            </span>
          </div>
        </a>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Menüyü kapat"
          className="rounded-md p-1.5 text-[#EDEBE6]/55 hover:bg-[#EDEBE6]/[0.06] hover:text-[#EDEBE6] lg:hidden"
        >
          <X className="h-4.5 w-4.5" strokeWidth={1.6} />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Yönetim Menüsü" className="flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
        {/* GENEL */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EDEBE6]/38">
            Genel
          </p>
          <button
            type="button"
            onClick={() => switchSection('overview')}
            className={`group flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
              section === 'overview'
                ? 'bg-[#C9A25E]/14 text-[#C9A25E]'
                : 'text-[#EDEBE6]/72 hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            <span className="flex-1 text-left">Genel Bakış</span>
            {section === 'overview' && (
              <span className="h-3.5 w-[2px] rounded-sm bg-[#C9A25E]" />
            )}
          </button>
        </div>

        {/* KATALOG */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EDEBE6]/38">
            Katalog
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => switchSection('products')}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
                section === 'products'
                  ? 'bg-[#C9A25E]/14 text-[#C9A25E]'
                  : 'text-[#EDEBE6]/72 hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Package className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>Ürünler</span>
              </span>
              <span
                className={`rounded-sm px-1.5 py-0.5 tabular-nums text-[10px] font-medium ${
                  section === 'products'
                    ? 'bg-[#C9A25E]/20 text-[#C9A25E]'
                    : 'bg-[#EDEBE6]/[0.07] text-[#EDEBE6]/55'
                }`}
              >
                {products.length}
              </span>
            </button>

            {canManageCategories && (
              <button
                type="button"
                onClick={() => switchSection('categories')}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
                  section === 'categories'
                    ? 'bg-[#C9A25E]/14 text-[#C9A25E]'
                    : 'text-[#EDEBE6]/72 hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FolderTree className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>Kategoriler</span>
                </span>
                <span
                  className={`rounded-sm px-1.5 py-0.5 tabular-nums text-[10px] font-medium ${
                    section === 'categories'
                      ? 'bg-[#C9A25E]/20 text-[#C9A25E]'
                      : 'bg-[#EDEBE6]/[0.07] text-[#EDEBE6]/55'
                  }`}
                >
                  {sortedCategories.length}
                </span>
              </button>
            )}

            {canManageProducts && (
              <button
                type="button"
                onClick={openNewProduct}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-[#EDEBE6]/72 transition-all hover:bg-[#EDEBE6]/[0.05] hover:text-[#C9A25E]"
              >
                <PlusCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>Yeni Ürün Ekle</span>
              </button>
            )}
          </div>
        </div>

        {/* OPTİMİZASYON */}
        {canManageSeo && (
          <div>
            <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EDEBE6]/38">
              Optimizasyon
            </p>
            <button
              type="button"
              onClick={() => switchSection('seo')}
              className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
                section === 'seo'
                  ? 'bg-[#C9A25E]/14 text-[#C9A25E]'
                  : 'text-[#EDEBE6]/72 hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.6} />
              <span className="flex-1 text-left">SEO Merkezi</span>
              {section === 'seo' && (
                <span className="h-3.5 w-[2px] rounded-sm bg-[#C9A25E]" />
              )}
            </button>
          </div>
        )}

        {/* SİSTEM */}
        {isSuperAdmin && (
          <div>
            <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-[#EDEBE6]/38">
              Sistem
            </p>
            <button
              type="button"
              onClick={() => switchSection('users')}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
                section === 'users'
                  ? 'bg-[#C9A25E]/14 text-[#C9A25E]'
                  : 'text-[#EDEBE6]/72 hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>Kullanıcılar &amp; Yetkiler</span>
              </span>
              <span
                className={`rounded-sm px-1.5 py-0.5 tabular-nums text-[10px] font-medium ${
                  section === 'users'
                    ? 'bg-[#C9A25E]/20 text-[#C9A25E]'
                    : 'bg-[#EDEBE6]/[0.07] text-[#EDEBE6]/55'
                }`}
              >
                {users.length}
              </span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom Pinned Links */}
      <div className="space-y-1 border-t border-[#EDEBE6]/10 px-3.5 py-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-[#EDEBE6]/65 transition-colors hover:bg-[#EDEBE6]/[0.05] hover:text-[#EDEBE6]"
        >
          <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          <span>Siteyi Görüntüle</span>
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-[#EDEBE6]/65 transition-colors hover:bg-[#9E473D]/18 hover:text-[#E59C94]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  const profileInitial = currentUser.fullName.trim().charAt(0).toUpperCase() || 'A';

  return (
    <div className="admin-modern flex min-h-screen bg-[#F5F3EF] font-sans text-[#1C1D1F]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#161616]/65 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw] shadow-2xl">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Refined Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E4DFD6] bg-[#FCFBFA]/92 px-5 backdrop-blur-md md:h-[70px] lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Yönetim menüsünü aç"
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F] hover:bg-[#F5F3EF] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            </button>
            <h1 className="admin-serif truncate text-[22px] font-normal tracking-[0.01em] text-[#1C1D1F] md:text-[26px]">
              {SECTION_TITLES[section]}
            </h1>
            {statusNotice && (
              <span
                role="status"
                className="hidden items-center gap-1.5 rounded-md border border-[#3E6B52]/25 bg-[#3E6B52]/10 px-3 py-1 text-[11px] font-medium text-[#2E543F] md:inline-flex"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#3E6B52]" />
                {statusNotice}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {canManageProducts && (
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#161616] bg-[#161616] px-4 py-2 text-xs font-medium tracking-[0.03em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Yeni Ürün Ekle</span>
              </button>
            )}

            <div className="hidden items-center gap-2 rounded-md border border-[#E4DFD6] bg-[#F5F3EF] py-1.5 pl-2 pr-3 text-xs font-medium text-[#1C1D1F] sm:flex whitespace-nowrap">
              <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-[#C9A25E]/35 bg-[#C9A25E]/15 text-[10px] font-semibold text-[#8E6F3A]">
                {profileInitial}
              </span>
              <span>{formatProfilePill(currentUser)}</span>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-5 py-7 lg:px-8 lg:py-8">
          {section === 'overview' && (
            <AdminOverview
              categories={sortedCategories}
              products={products}
              activityLog={activityLog}
              canManageProducts={canManageProducts}
              canManageSeo={canManageSeo}
              onGoToProducts={() => switchSection('products')}
              onEditProduct={(prod) => openEditProduct(prod)}
              onGoToSeo={() => switchSection('seo')}
            />
          )}

          {section === 'seo' && canManageSeo && (
            <SeoCenterView
              categories={sortedCategories}
              products={products}
              onEditProductSeo={(prod) => openEditProduct(prod, 'seo')}
              onEditCategorySeo={(cat) => openEditCategory(cat, 'seo')}
            />
          )}

          {section === 'users' && isSuperAdmin && (
            <UsersView
              users={users}
              currentUser={currentUser}
              onSaveUsers={onSaveUsers}
              onLogActivity={(label, detail, action = 'category_updated') =>
                pushActivity(action, label, detail)
              }
              onNotify={showNotice}
            />
          )}

          {/* -------------------- KATEGORİLER -------------------- */}
          {section === 'categories' && canManageCategories && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[#1C1D1F]/62">
                  Kategorileri yukarı/aşağı taşıyarak vitrin sıralamasını belirleyin.
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {confirmReset ? (
                    <div className="flex items-center gap-2.5 rounded-md border border-[#9E473D]/30 bg-[#9E473D]/8 px-3 py-1.5 text-xs">
                      <span className="text-[#7E3730]">Örnek veriye dönülsün mü?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetDefaults();
                          setConfirmReset(false);
                          pushActivity('catalog_reset', 'Varsayılan katalog verileri yüklendi');
                          showNotice('Varsayılan veriler yüklendi.');
                        }}
                        className="font-semibold text-[#9E473D] hover:underline"
                      >
                        Evet
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-[#1C1D1F]/60 hover:underline"
                      >
                        Vazgeç
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 text-xs font-medium text-[#1C1D1F]/78 transition-colors hover:bg-[#F5F3EF]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                      <span>Varsayılanlara Sıfırla</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openNewCategory}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#161616] bg-[#161616] px-4 text-xs font-medium tracking-[0.03em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Yeni Kategori</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E4DFD6] bg-[#FCFBFA]">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E4DFD6] bg-[#F5F3EF]/85 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1C1D1F]/55">
                      <th className="w-20 px-4 py-3.5">Sıra</th>
                      <th className="w-24 px-4 py-3.5">Kapak</th>
                      <th className="px-4 py-3.5">Kategori (TR / EN)</th>
                      <th className="px-4 py-3.5">URL Slug</th>
                      <th className="w-24 px-4 py-3.5 text-center">Ürün</th>
                      <th className="w-48 px-4 py-3.5 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8E0] text-sm">
                    {sortedCategories.map((cat, idx) => {
                      const count = products.filter((p) => p.categoryId === cat.id).length;
                      const isConfirming = confirmDeleteId === cat.id;

                      return (
                        <tr key={cat.id} className="transition-colors hover:bg-[#F5F3EF]/60">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <span className="w-5 tabular-nums text-xs font-medium text-[#1C1D1F]/55">
                                {idx + 1}
                              </span>
                              <div className="flex flex-col">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveCategory(cat.id, 'up')}
                                  aria-label={`${cat.name.tr} kategorisini yukarı taşı`}
                                  className="rounded-sm p-0.5 text-[#1C1D1F]/45 hover:bg-[#ECE8E0] hover:text-[#1C1D1F] disabled:opacity-25"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.6} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === sortedCategories.length - 1}
                                  onClick={() => handleMoveCategory(cat.id, 'down')}
                                  aria-label={`${cat.name.tr} kategorisini aşağı taşı`}
                                  className="rounded-sm p-0.5 text-[#1C1D1F]/45 hover:bg-[#ECE8E0] hover:text-[#1C1D1F] disabled:opacity-25"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.6} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="aspect-[4/3] w-16 overflow-hidden rounded-md border border-[#E4DFD6] bg-[#F5F3EF]">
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
                            <p className="font-medium text-[#1C1D1F]">{cat.name.tr}</p>
                            <p className="text-xs text-[#1C1D1F]/45">{cat.name.en}</p>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[#1C1D1F]/55">
                            /{cat.seo.slug}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className="inline-flex min-w-[28px] items-center justify-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2 py-0.5 tabular-nums text-xs font-medium text-[#1C1D1F]/78">
                              {count}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-3 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="font-semibold text-[#9E473D] hover:underline"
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
                                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E]/60 hover:bg-[#C9A25E]/10 hover:text-[#1C1D1F]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                  <span>Düzenle</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(cat.id)}
                                  aria-label={`${cat.name.tr} sil`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F]/50 transition-colors hover:border-[#9E473D]/40 hover:bg-[#9E473D]/8 hover:text-[#9E473D]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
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
            </div>
          )}

          {/* -------------------- ÜRÜNLER -------------------- */}
          {section === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] px-4 py-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1C1D1F]/40"
                    strokeWidth={1.6}
                  />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Ürün adı veya SKU ara..."
                    aria-label="Ürünlerde ara"
                    className="w-full rounded-md border border-[#E4DFD6] bg-[#F5F3EF] py-2 pl-9 pr-3 text-xs text-[#1C1D1F] placeholder:text-[#1C1D1F]/38 transition-colors focus:border-[#C9A25E] focus:bg-[#FCFBFA] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <label htmlFor="admin-cat-filter" className="text-xs font-medium text-[#1C1D1F]/55">
                    Kategori:
                  </label>
                  <select
                    id="admin-cat-filter"
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3 py-2 text-xs text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                  >
                    <option value="all">Tümü ({products.length})</option>
                    {sortedCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name.tr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#E4DFD6] bg-[#FCFBFA]">
                <table className="w-full min-w-[780px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E4DFD6] bg-[#F5F3EF]/85 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#1C1D1F]/55">
                      <th className="w-24 px-4 py-3.5">Görsel</th>
                      <th className="px-4 py-3.5">Ürün Adı (TR / EN)</th>
                      <th className="px-4 py-3.5">SKU</th>
                      <th className="px-4 py-3.5">Kategori</th>
                      <th className="px-4 py-3.5">Slug</th>
                      <th className="w-48 px-4 py-3.5 text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE8E0] text-sm">
                    {filteredAdminProducts.map((prod) => {
                      const cat = findCategoryById(sortedCategories, prod.categoryId);
                      const isConfirming = confirmDeleteId === prod.id;

                      return (
                        <tr key={prod.id} className="transition-colors hover:bg-[#F5F3EF]/60">
                          <td className="px-4 py-3">
                            <div className="aspect-[4/3] w-16 overflow-hidden rounded-md border border-[#E4DFD6] bg-[#F5F3EF]">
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
                            <p className="font-medium text-[#1C1D1F]">{prod.name.tr}</p>
                            <p className="text-xs text-[#1C1D1F]/45">{prod.name.en}</p>
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-xs text-[#1C1D1F]/65">
                            {prod.sku}
                          </td>
                          <td className="px-4 py-3">
                            {cat ? (
                              <span className="inline-flex items-center rounded-sm border border-[#E4DFD6] bg-[#F5F3EF] px-2.5 py-0.5 text-[11px] font-medium text-[#1C1D1F]/72">
                                {cat.name.tr}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-[#1C1D1F]/55">
                            /{prod.seo.slug}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-3 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(prod.id)}
                                  className="font-semibold text-[#9E473D] hover:underline"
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
                                {canManageProducts && (
                                  <button
                                    type="button"
                                    onClick={() => openEditProduct(prod)}
                                    aria-label={`${prod.name.tr} düzenle`}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E]/60 hover:bg-[#C9A25E]/10 hover:text-[#1C1D1F]"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                    <span>Düzenle</span>
                                  </button>
                                )}
                                {canDeleteProducts && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(prod.id)}
                                    aria-label={`${prod.name.tr} sil`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F]/50 transition-colors hover:border-[#9E473D]/40 hover:bg-[#9E473D]/8 hover:text-[#9E473D]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {filteredAdminProducts.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-12 text-center text-sm text-[#1C1D1F]/52"
                        >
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
      </div>

      {/* -------------------- KATEGORİ DÜZENLEME MODALI -------------------- */}
      {categoryDraft && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={categoryDraft.id ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveCategory}
            className="admin-modal-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD6] px-6 py-5">
              <h2 className="admin-serif text-2xl font-normal tracking-[0.01em] text-[#1C1D1F]">
                {categoryDraft.id ? 'Kategoriyi Düzenle' : 'Yeni Kategori'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                aria-label="Formu kapat"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#1C1D1F]/45 transition-colors hover:bg-[#F5F3EF] hover:text-[#1C1D1F]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="border-b border-[#E4DFD6] px-6 py-3">
              <div className="inline-flex items-center gap-1 rounded-md border border-[#E4DFD6] bg-[#F5F3EF] p-1">
                <button
                  type="button"
                  onClick={() => setCategoryTab('general')}
                  className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition-all ${
                    categoryTab === 'general'
                      ? 'bg-[#161616] text-[#EDEBE6]'
                      : 'text-[#1C1D1F]/65 hover:text-[#1C1D1F]'
                  }`}
                >
                  Genel Bilgiler
                </button>
                {canManageSeo && (
                  <button
                    type="button"
                    onClick={() => setCategoryTab('seo')}
                    className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition-all ${
                      categoryTab === 'seo'
                        ? 'bg-[#161616] text-[#EDEBE6]'
                        : 'text-[#1C1D1F]/65 hover:text-[#1C1D1F]'
                    }`}
                  >
                    SEO Ayarları
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {categoryTab === 'general' ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cat-name-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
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
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      />
                      {categoryErrors.nameTr && (
                        <p className="mt-1 text-xs text-[#9E473D]">{categoryErrors.nameTr}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="cat-name-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                        Kategori Adı (EN) *
                      </label>
                      <input
                        id="cat-name-en"
                        type="text"
                        value={categoryDraft.nameEn}
                        onChange={(e) =>
                          setCategoryDraft({ ...categoryDraft, nameEn: e.target.value })
                        }
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      />
                      {categoryErrors.nameEn && (
                        <p className="mt-1 text-xs text-[#9E473D]">{categoryErrors.nameEn}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="cat-desc-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Kısa Açıklama (TR)
                    </label>
                    <textarea
                      id="cat-desc-tr"
                      rows={2}
                      value={categoryDraft.descriptionTr}
                      onChange={(e) =>
                        setCategoryDraft({ ...categoryDraft, descriptionTr: e.target.value })
                      }
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cat-desc-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Kısa Açıklama (EN)
                    </label>
                    <textarea
                      id="cat-desc-en"
                      rows={2}
                      value={categoryDraft.descriptionEn}
                      onChange={(e) =>
                        setCategoryDraft({ ...categoryDraft, descriptionEn: e.target.value })
                      }
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <MediaPicker
                    label="Kapak Görseli *"
                    value={categoryDraft.coverImage}
                    onChange={(coverImage) =>
                      setCategoryDraft({ ...categoryDraft, coverImage })
                    }
                    error={categoryErrors.coverImage}
                  />
                </div>
              ) : canManageSeo ? (
                <SeoFieldsSection
                  seo={categoryDraft.seo}
                  sourceNameTr={categoryDraft.nameTr}
                  slugError={categoryErrors.slug}
                  onChange={(seo) => setCategoryDraft({ ...categoryDraft, seo })}
                />
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E4DFD6] bg-[#F5F3EF]/85 px-6 py-4">
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                className="min-h-[38px] rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-4 text-xs font-medium text-[#1C1D1F]/78 transition-colors hover:bg-[#F5F3EF]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-md border border-[#161616] bg-[#161616] px-5 text-xs font-medium tracking-[0.03em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveProduct}
            className="admin-modal-in flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[#E4DFD6] bg-[#FCFBFA] text-[#1C1D1F] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E4DFD6] px-6 py-5">
              <h2 className="admin-serif text-2xl font-normal tracking-[0.01em] text-[#1C1D1F]">
                {productDraft.id ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                aria-label="Ürün formunu kapat"
                className="flex h-8 w-8 items-center justify-center rounded-md text-[#1C1D1F]/45 transition-colors hover:bg-[#F5F3EF] hover:text-[#1C1D1F]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="border-b border-[#E4DFD6] px-6 py-3">
              <div className="inline-flex flex-wrap items-center gap-1 rounded-md border border-[#E4DFD6] bg-[#F5F3EF] p-1">
                {(
                  [
                    { id: 'general', label: 'Genel Bilgiler' },
                    { id: 'media', label: 'Görseller' },
                    { id: 'specs', label: 'Teknik Özellikler' },
                    ...(canManageSeo ? [{ id: 'seo' as const, label: 'SEO Ayarları' }] : []),
                  ] as Array<{ id: ProductFormTab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setProductTab(tab.id)}
                    className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                      productTab === tab.id
                        ? 'bg-[#161616] text-[#EDEBE6]'
                        : 'text-[#1C1D1F]/65 hover:text-[#1C1D1F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {productTab === 'general' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prod-name-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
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
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.nameTr && (
                        <p className="mt-1 text-xs text-[#9E473D]">{productErrors.nameTr}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="prod-name-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                        Ürün Adı (EN) *
                      </label>
                      <input
                        id="prod-name-en"
                        type="text"
                        value={productDraft.nameEn}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, nameEn: e.target.value })
                        }
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.nameEn && (
                        <p className="mt-1 text-xs text-[#9E473D]">{productErrors.nameEn}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="prod-sku" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                        Ürün Kodu (SKU) *
                      </label>
                      <input
                        id="prod-sku"
                        type="text"
                        value={productDraft.sku}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, sku: e.target.value })
                        }
                        placeholder="DA-AVZ-109"
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      />
                      {productErrors.sku && (
                        <p className="mt-1 text-xs text-[#9E473D]">{productErrors.sku}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="prod-category" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                        Kategori *
                      </label>
                      <select
                        id="prod-category"
                        value={productDraft.categoryId}
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, categoryId: e.target.value })
                        }
                        className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                      >
                        <option value="">Seçiniz...</option>
                        {sortedCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name.tr}
                          </option>
                        ))}
                      </select>
                      {productErrors.categoryId && (
                        <p className="mt-1 text-xs text-[#9E473D]">{productErrors.categoryId}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prod-desc-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Kısa Açıklama (TR)
                    </label>
                    <textarea
                      id="prod-desc-tr"
                      rows={3}
                      value={productDraft.shortDescriptionTr}
                      onChange={(e) =>
                        setProductDraft({
                          ...productDraft,
                          shortDescriptionTr: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="prod-desc-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Kısa Açıklama (EN)
                    </label>
                    <textarea
                      id="prod-desc-en"
                      rows={3}
                      value={productDraft.shortDescriptionEn}
                      onChange={(e) =>
                        setProductDraft({
                          ...productDraft,
                          shortDescriptionEn: e.target.value,
                        })
                      }
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {productTab === 'media' && (
                <div className="space-y-8">
                  <MediaPicker
                    label="Kapak Görseli (Işık Kapalı) *"
                    value={productDraft.coverImage}
                    onChange={(coverImage) =>
                      setProductDraft({ ...productDraft, coverImage })
                    }
                    error={productErrors.coverImage}
                  />

                  <div className="border-t border-[#E4DFD6] pt-6">
                    <MediaPicker
                      label="Hover Görseli (Işık Açık)"
                      value={productDraft.hoverImage}
                      onChange={(hoverImage) =>
                        setProductDraft({ ...productDraft, hoverImage })
                      }
                    />
                    <p className="mt-2.5 text-xs text-[#1C1D1F]/55">
                      Opsiyonel. Boş bırakılırsa liste kartında sıcak gün ışığı efekti uygulanır.
                    </p>
                  </div>

                  <div className="border-t border-[#E4DFD6] pt-6">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1C1D1F]">
                        Galeri / Teknik Çizim Görselleri ({productDraft.galleryImages.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddGallerySlot}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3 text-xs font-medium text-[#1C1D1F]/80 transition-colors hover:border-[#C9A25E]/60 hover:bg-[#C9A25E]/10"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                        <span>Görsel Ekle</span>
                      </button>
                    </div>
                    <div className="space-y-6">
                      {productDraft.galleryImages.map((img, idx) => (
                        <div
                          key={`gallery-${idx}`}
                          className="rounded-lg border border-[#E4DFD6] bg-[#F5F3EF]/75 p-4"
                        >
                          <div className="mb-3 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleRemoveGallerySlot(idx)}
                              className="text-xs font-medium text-[#9E473D] hover:underline"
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
                        <p className="text-xs text-[#1C1D1F]/52">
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
                    <label htmlFor="spec-dim" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Ölçüler
                    </label>
                    <input
                      id="spec-dim"
                      type="text"
                      value={productDraft.dimensions}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, dimensions: e.target.value })
                      }
                      placeholder="Ø90 × H 120 cm"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm tabular-nums text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-kelvin" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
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
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm tabular-nums text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mat-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Materyal (TR)
                    </label>
                    <input
                      id="spec-mat-tr"
                      type="text"
                      value={productDraft.materialTr}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, materialTr: e.target.value })
                      }
                      placeholder="Fırçalanmış Pirinç, Alabaster"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mat-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Materyal (EN)
                    </label>
                    <input
                      id="spec-mat-en"
                      type="text"
                      value={productDraft.materialEn}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, materialEn: e.target.value })
                      }
                      placeholder="Brushed Brass, Alabaster"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-socket" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Duy / LED Tipi
                    </label>
                    <input
                      id="spec-socket"
                      type="text"
                      value={productDraft.socketOrLed}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, socketOrLed: e.target.value })
                      }
                      placeholder="Entegre LED · 48W · DALI"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-ip" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Koruma Sınıfı (IP)
                    </label>
                    <input
                      id="spec-ip"
                      type="text"
                      value={productDraft.ipRating}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, ipRating: e.target.value })
                      }
                      placeholder="IP20"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm tabular-nums text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mount-tr" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Montaj (TR)
                    </label>
                    <input
                      id="spec-mount-tr"
                      type="text"
                      value={productDraft.mountingTr}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, mountingTr: e.target.value })
                      }
                      placeholder="Sıva altı / Çelik askılı"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="spec-mount-en" className="mb-1.5 block text-xs font-medium text-[#1C1D1F]/78">
                      Montaj (EN)
                    </label>
                    <input
                      id="spec-mount-en"
                      type="text"
                      value={productDraft.mountingEn}
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, mountingEn: e.target.value })
                      }
                      placeholder="Recessed / Cable suspended"
                      className="w-full rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-3.5 py-2.5 text-sm text-[#1C1D1F] transition-colors focus:border-[#C9A25E] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {productTab === 'seo' && canManageSeo && (
                <SeoFieldsSection
                  seo={productDraft.seo}
                  sourceNameTr={productDraft.nameTr}
                  slugError={productErrors.slug}
                  onChange={(seo) => setProductDraft({ ...productDraft, seo })}
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E4DFD6] bg-[#F5F3EF]/85 px-6 py-4">
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                className="min-h-[38px] rounded-md border border-[#E4DFD6] bg-[#FCFBFA] px-4 text-xs font-medium text-[#1C1D1F]/78 transition-colors hover:bg-[#F5F3EF]"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[38px] rounded-md border border-[#161616] bg-[#161616] px-5 text-xs font-medium tracking-[0.03em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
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

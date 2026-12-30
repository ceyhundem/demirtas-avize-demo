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
    <div className="flex h-full flex-col bg-[#161616] text-[#EDEBE6]">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-[#EDEBE6]/10 px-6 py-5">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="group block"
        >
          <span className="block font-serif text-[17px] leading-snug tracking-[0.14em] text-[#EDEBE6] transition-colors group-hover:text-[#C9A25E]">
            {BRAND_CONTACT.wordmark}
          </span>
          <span className="mt-1 inline-block border border-[#C9A25E]/40 bg-[#C9A25E]/10 px-1.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#C9A25E]">
            YÖNETİM
          </span>
        </a>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Menüyü kapat"
          className="text-[#EDEBE6]/60 hover:text-[#EDEBE6] lg:hidden"
        >
          <X className="h-5 w-5" strokeWidth={1.35} />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav aria-label="Yönetim Menüsü" className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {/* GENEL */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.16em] text-[#EDEBE6]/42">
            GENEL
          </p>
          <button
            type="button"
            onClick={() => switchSection('overview')}
            className={`flex w-full items-center gap-3 px-3 py-2.5 text-[13px] transition-colors ${
              section === 'overview'
                ? 'bg-[#C9A25E]/15 text-[#C9A25E] font-medium'
                : 'text-[#EDEBE6]/76 hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.35} />
            <span>Genel Bakış</span>
          </button>
        </div>

        {/* KATALOG */}
        <div>
          <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.16em] text-[#EDEBE6]/42">
            KATALOG
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => switchSection('products')}
              className={`flex w-full items-center justify-between px-3 py-2.5 text-[13px] transition-colors ${
                section === 'products'
                  ? 'bg-[#C9A25E]/15 text-[#C9A25E] font-medium'
                  : 'text-[#EDEBE6]/76 hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Package className="h-4 w-4 shrink-0" strokeWidth={1.35} />
                <span>Ürünler</span>
              </span>
              <span className="tabular-nums text-[11px] opacity-65">{products.length}</span>
            </button>

            {canManageCategories && (
              <button
                type="button"
                onClick={() => switchSection('categories')}
                className={`flex w-full items-center justify-between px-3 py-2.5 text-[13px] transition-colors ${
                  section === 'categories'
                    ? 'bg-[#C9A25E]/15 text-[#C9A25E] font-medium'
                    : 'text-[#EDEBE6]/76 hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <FolderTree className="h-4 w-4 shrink-0" strokeWidth={1.35} />
                  <span>Kategoriler</span>
                </span>
                <span className="tabular-nums text-[11px] opacity-65">
                  {sortedCategories.length}
                </span>
              </button>
            )}

            {canManageProducts && (
              <button
                type="button"
                onClick={openNewProduct}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-[13px] text-[#EDEBE6]/76 transition-colors hover:bg-[#EDEBE6]/5 hover:text-[#C9A25E]"
              >
                <PlusCircle className="h-4 w-4 shrink-0" strokeWidth={1.35} />
                <span>Yeni Ürün Ekle</span>
              </button>
            )}
          </div>
        </div>

        {/* OPTİMİZASYON */}
        {canManageSeo && (
          <div>
            <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.16em] text-[#EDEBE6]/42">
              OPTİMİZASYON
            </p>
            <button
              type="button"
              onClick={() => switchSection('seo')}
              className={`flex w-full items-center gap-3 px-3 py-2.5 text-[13px] transition-colors ${
                section === 'seo'
                  ? 'bg-[#C9A25E]/15 text-[#C9A25E] font-medium'
                  : 'text-[#EDEBE6]/76 hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.35} />
              <span>SEO Merkezi</span>
            </button>
          </div>
        )}

        {/* SİSTEM */}
        {isSuperAdmin && (
          <div>
            <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.16em] text-[#EDEBE6]/42">
              SİSTEM
            </p>
            <button
              type="button"
              onClick={() => switchSection('users')}
              className={`flex w-full items-center justify-between px-3 py-2.5 text-[13px] transition-colors ${
                section === 'users'
                  ? 'bg-[#C9A25E]/15 text-[#C9A25E] font-medium'
                  : 'text-[#EDEBE6]/76 hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Users className="h-4 w-4 shrink-0" strokeWidth={1.35} />
                <span>Kullanıcılar &amp; Yetkiler</span>
              </span>
              <span className="tabular-nums text-[11px] opacity-65">{users.length}</span>
            </button>
          </div>
        )}
      </nav>

      {/* Bottom Pinned Links */}
      <div className="space-y-1 border-t border-[#EDEBE6]/10 px-4 py-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-[13px] text-[#EDEBE6]/76 transition-colors hover:bg-[#EDEBE6]/5 hover:text-[#EDEBE6]"
        >
          <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.35} />
          <span>Siteyi Görüntüle</span>
        </a>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-[13px] text-[#EDEBE6]/58 transition-colors hover:bg-[#EDEBE6]/5 hover:text-[#C9A25E]"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.35} />
          <span>Çıkış Yap</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F4F2] text-[#1C1D1F]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-[264px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarNav()}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[82vw]">
            {renderSidebarNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5E5E2] bg-white px-5 md:h-[70px] lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Yönetim menüsünü aç"
              className="flex h-9 w-9 items-center justify-center border border-[#E5E5E2] text-[#1C1D1F] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.35} />
            </button>
            <h1 className="truncate font-sans text-lg font-medium tracking-tight text-[#1C1D1F] md:text-xl">
              {SECTION_TITLES[section]}
            </h1>
            {statusNotice && (
              <span
                role="status"
                className="hidden border border-[#C9A25E]/40 bg-[#C9A25E]/10 px-2.5 py-1 text-[11px] font-medium text-[#8E6F3A] md:inline-block"
              >
                {statusNotice}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {canManageProducts && (
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex min-h-[38px] items-center gap-2 border border-[#161616] bg-[#161616] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616] whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Yeni Ürün Ekle</span>
              </button>
            )}

            <div className="hidden items-center border border-[#E5E5E2] bg-[#F4F4F2] px-3 py-1.5 text-xs font-medium text-[#1C1D1F] sm:flex whitespace-nowrap">
              {formatProfilePill(currentUser)}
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
                <div className="flex items-center gap-3">
                  {confirmReset ? (
                    <div className="flex items-center gap-2 border border-[#9B2C2C]/40 bg-white px-3 py-1.5 text-xs">
                      <span className="text-[#1C1D1F]/80">Örnek veriye dönülsün mü?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onResetDefaults();
                          setConfirmReset(false);
                          pushActivity('catalog_reset', 'Varsayılan katalog verileri yüklendi');
                          showNotice('Varsayılan veriler yüklendi.');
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
                      className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E5E5E2] bg-white px-3.5 text-xs text-[#1C1D1F]/72 transition-colors hover:border-[#1C1D1F]/40 hover:text-[#1C1D1F]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.35} />
                      <span>Varsayılanlara Sıfırla</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={openNewCategory}
                    className="inline-flex min-h-[38px] items-center gap-2 border border-[#161616] bg-[#161616] px-4 text-xs font-medium text-[#EDEBE6] transition-colors hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Yeni Kategori</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#E5E5E2] bg-white">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E5E5E2] bg-[#F4F4F2]/70 text-[11px] font-medium tracking-[0.08em] text-[#1C1D1F]/60">
                      <th className="px-4 py-3.5 w-20">Sıra</th>
                      <th className="px-4 py-3.5 w-24">Kapak</th>
                      <th className="px-4 py-3.5">Kategori (TR / EN)</th>
                      <th className="px-4 py-3.5">URL Slug</th>
                      <th className="px-4 py-3.5 text-center w-24">Ürün</th>
                      <th className="px-4 py-3.5 text-right w-48">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E2] text-sm">
                    {sortedCategories.map((cat, idx) => {
                      const count = products.filter((p) => p.categoryId === cat.id).length;
                      const isConfirming = confirmDeleteId === cat.id;

                      return (
                        <tr key={cat.id} className="hover:bg-[#F4F4F2]/45">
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
                                  <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.35} />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === sortedCategories.length - 1}
                                  onClick={() => handleMoveCategory(cat.id, 'down')}
                                  aria-label={`${cat.name.tr} kategorisini aşağı taşı`}
                                  className="p-0.5 text-[#1C1D1F]/55 hover:text-[#1C1D1F] disabled:opacity-25"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.35} />
                                </button>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="aspect-[4/3] w-16 overflow-hidden border border-[#E5E5E2] bg-[#F4F4F2]">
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
                                  className="inline-flex h-8 items-center gap-1.5 border border-[#E5E5E2] bg-white px-3 text-xs text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.35} />
                                  <span>Düzenle</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(cat.id)}
                                  aria-label={`${cat.name.tr} sil`}
                                  className="inline-flex h-8 w-8 items-center justify-center border border-[#E5E5E2] bg-white text-[#1C1D1F]/60 transition-colors hover:border-[#9B2C2C] hover:text-[#9B2C2C]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.35} />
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
              <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E5E2] bg-white px-4 py-3">
                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1C1D1F]/40"
                    strokeWidth={1.5}
                  />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Ürün adı veya SKU ara..."
                    aria-label="Ürünlerde ara"
                    className="w-full border border-[#E5E5E2] bg-[#F4F4F2]/60 py-2 pl-9 pr-3 text-xs text-[#1C1D1F] focus:border-[#C9A25E] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <label htmlFor="admin-cat-filter" className="text-xs text-[#1C1D1F]/60">
                    Kategori:
                  </label>
                  <select
                    id="admin-cat-filter"
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    className="border border-[#E5E5E2] bg-white px-3 py-2 text-xs text-[#1C1D1F] focus:border-[#C9A25E] focus:outline-none"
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

              <div className="overflow-x-auto border border-[#E5E5E2] bg-white">
                <table className="w-full min-w-[780px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#E5E5E2] bg-[#F4F4F2]/70 text-[11px] font-medium tracking-[0.08em] text-[#1C1D1F]/60">
                      <th className="px-4 py-3.5 w-24">Görsel</th>
                      <th className="px-4 py-3.5">Ürün Adı (TR / EN)</th>
                      <th className="px-4 py-3.5">SKU</th>
                      <th className="px-4 py-3.5">Kategori</th>
                      <th className="px-4 py-3.5">Slug</th>
                      <th className="px-4 py-3.5 text-right w-48">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E2] text-sm">
                    {filteredAdminProducts.map((prod) => {
                      const cat = findCategoryById(sortedCategories, prod.categoryId);
                      const isConfirming = confirmDeleteId === prod.id;

                      return (
                        <tr key={prod.id} className="hover:bg-[#F4F4F2]/45">
                          <td className="px-4 py-3">
                            <div className="aspect-[4/3] w-16 overflow-hidden border border-[#E5E5E2] bg-[#F4F4F2]">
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
                            <p className="text-xs text-[#1C1D1F]/52">{prod.name.en}</p>
                          </td>
                          <td className="px-4 py-3 tabular-nums text-xs tracking-[0.06em] text-[#1C1D1F]/80">
                            {prod.sku}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#1C1D1F]/70">
                            {cat ? (
                              <span className="inline-block bg-[#F4F4F2] px-2 py-0.5 text-[11px] text-[#1C1D1F]/78">
                                {cat.name.tr}
                              </span>
                            ) : (
                              '—'
                            )}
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
                                {canManageProducts && (
                                  <button
                                    type="button"
                                    onClick={() => openEditProduct(prod)}
                                    aria-label={`${prod.name.tr} düzenle`}
                                    className="inline-flex h-8 items-center gap-1.5 border border-[#E5E5E2] bg-white px-3 text-xs text-[#1C1D1F] transition-colors hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" strokeWidth={1.35} />
                                    <span>Düzenle</span>
                                  </button>
                                )}
                                {canDeleteProducts && (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(prod.id)}
                                    aria-label={`${prod.name.tr} sil`}
                                    className="inline-flex h-8 w-8 items-center justify-center border border-[#E5E5E2] bg-white text-[#1C1D1F]/60 transition-colors hover:border-[#9B2C2C] hover:text-[#9B2C2C]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.35} />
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
                          className="px-6 py-12 text-center text-sm text-[#1C1D1F]/55"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616]/70 p-4"
        >
          <form
            onSubmit={handleSaveCategory}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col border border-[#E5E5E2] bg-white text-[#1C1D1F]"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-5">
              <h2 className="font-serif text-2xl font-normal">
                {categoryDraft.id ? 'Kategoriyi Düzenle' : 'Yeni Kategori'}
              </h2>
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                aria-label="Formu kapat"
                className="flex h-9 w-9 items-center justify-center text-[#1C1D1F]/60 hover:text-[#1C1D1F]"
              >
                <X className="h-5 w-5" strokeWidth={1.35} />
              </button>
            </div>

            <div className="flex gap-6 border-b border-[#E5E5E2] px-6">
              <button
                type="button"
                onClick={() => setCategoryTab('general')}
                className={`relative py-3 text-xs tracking-[0.08em] ${
                  categoryTab === 'general' ? 'font-medium text-[#1C1D1F]' : 'text-[#1C1D1F]/55'
                }`}
              >
                Genel Bilgiler
                {categoryTab === 'general' && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E]" />
                )}
              </button>
              {canManageSeo && (
                <button
                  type="button"
                  onClick={() => setCategoryTab('seo')}
                  className={`relative py-3 text-xs tracking-[0.08em] ${
                    categoryTab === 'seo' ? 'font-medium text-[#1C1D1F]' : 'text-[#1C1D1F]/55'
                  }`}
                >
                  SEO Ayarları
                  {categoryTab === 'seo' && (
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C9A25E]" />
                  )}
                </button>
              )}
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
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                        onChange={(e) =>
                          setCategoryDraft({ ...categoryDraft, nameEn: e.target.value })
                        }
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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

            <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E2] bg-[#F4F4F2]/50 px-6 py-4">
              <button
                type="button"
                onClick={() => setCategoryDraft(null)}
                className="min-h-[40px] border border-[#E5E5E2] bg-white px-5 text-xs tracking-[0.06em] text-[#1C1D1F] hover:border-[#1C1D1F]/40"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[40px] border border-[#161616] bg-[#161616] px-6 text-xs font-medium tracking-[0.08em] text-[#EDEBE6] hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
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
            className="flex max-h-[92vh] w-full max-w-3xl flex-col border border-[#E5E5E2] bg-white text-[#1C1D1F]"
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E2] px-6 py-5">
              <h2 className="font-serif text-2xl font-normal">
                {productDraft.id ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                aria-label="Ürün formunu kapat"
                className="flex h-9 w-9 items-center justify-center text-[#1C1D1F]/60 hover:text-[#1C1D1F]"
              >
                <X className="h-5 w-5" strokeWidth={1.35} />
              </button>
            </div>

            <div className="flex flex-wrap gap-6 border-b border-[#E5E5E2] px-6">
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
                  className={`relative py-3 text-xs tracking-[0.06em] whitespace-nowrap ${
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
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, nameEn: e.target.value })
                        }
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                        onChange={(e) =>
                          setProductDraft({ ...productDraft, sku: e.target.value })
                        }
                        placeholder="DA-AVZ-109"
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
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
                        className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                        setProductDraft({
                          ...productDraft,
                          shortDescriptionTr: e.target.value,
                        })
                      }
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                        setProductDraft({
                          ...productDraft,
                          shortDescriptionEn: e.target.value,
                        })
                      }
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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

                  <div className="border-t border-[#E5E5E2] pt-6">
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

                  <div className="border-t border-[#E5E5E2] pt-6">
                    <div className="mb-4 flex items-center justify-between">
                      <span className="text-xs font-medium tracking-[0.06em]">
                        Galeri / Teknik Çizim Görselleri ({productDraft.galleryImages.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddGallerySlot}
                        className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#E5E5E2] bg-white px-3 text-[11px] hover:border-[#C9A25E] hover:text-[#8E6F3A]"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.35} />
                        <span>Görsel Ekle</span>
                      </button>
                    </div>
                    <div className="space-y-6">
                      {productDraft.galleryImages.map((img, idx) => (
                        <div
                          key={`gallery-${idx}`}
                          className="border border-[#E5E5E2] bg-[#F4F4F2]/40 p-4"
                        >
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, dimensions: e.target.value })
                      }
                      placeholder="Ø90 × H 120 cm"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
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
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, materialTr: e.target.value })
                      }
                      placeholder="Fırçalanmış Pirinç, Alabaster"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, materialEn: e.target.value })
                      }
                      placeholder="Brushed Brass, Alabaster"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, socketOrLed: e.target.value })
                      }
                      placeholder="Entegre LED · 48W · DALI"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, ipRating: e.target.value })
                      }
                      placeholder="IP20"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, mountingTr: e.target.value })
                      }
                      placeholder="Sıva altı / Çelik askılı"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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
                      onChange={(e) =>
                        setProductDraft({ ...productDraft, mountingEn: e.target.value })
                      }
                      placeholder="Recessed / Cable suspended"
                      className="w-full border border-[#E5E5E2] bg-white px-3.5 py-2.5 text-sm focus:border-[#C9A25E] focus:outline-none"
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

            <div className="flex items-center justify-end gap-3 border-t border-[#E5E5E2] bg-[#F4F4F2]/50 px-6 py-4">
              <button
                type="button"
                onClick={() => setProductDraft(null)}
                className="min-h-[40px] border border-[#E5E5E2] bg-white px-5 text-xs tracking-[0.06em] text-[#1C1D1F] hover:border-[#1C1D1F]/40"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="min-h-[40px] border border-[#161616] bg-[#161616] px-6 text-xs font-medium tracking-[0.08em] text-[#EDEBE6] hover:border-[#C9A25E] hover:bg-[#C9A25E] hover:text-[#161616]"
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

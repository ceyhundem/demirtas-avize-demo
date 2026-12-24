import { useCallback, useEffect, useState } from 'react';
import { Category, Locale, Product } from './types/catalog';
import { catalogRepository } from './services/catalogRepository';
import { getEffectiveMetaTitle } from './utils/catalogLogic';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { CollectionPage } from './components/CollectionPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { AboutPage, ContactPage, ProjectsPage } from './components/EditorialPages';
import { AdminPanel } from './components/AdminPanel';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [locale, setLocale] = useState<Locale>(() => catalogRepository.loadLocale());
  const [categories, setCategories] = useState<Category[]>(
    () => catalogRepository.load().categories
  );
  const [products, setProducts] = useState<Product[]>(
    () => catalogRepository.load().products
  );

  // Sync browser back/forward history
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleLocaleChange = useCallback((nextLocale: Locale) => {
    setLocale(nextLocale);
    catalogRepository.saveLocale(nextLocale);
    document.documentElement.lang = nextLocale;
  }, []);

  const handleSaveCategories = useCallback(
    (nextCategories: Category[]) => {
      setCategories(nextCategories);
      catalogRepository.save({ categories: nextCategories, products });
    },
    [products]
  );

  const handleSaveProducts = useCallback(
    (nextProducts: Product[]) => {
      setProducts(nextProducts);
      catalogRepository.save({ categories, products: nextProducts });
    },
    [categories]
  );

  const handleResetDefaults = useCallback(() => {
    const fresh = catalogRepository.reset();
    setCategories(fresh.categories);
    setProducts(fresh.products);
  }, []);

  // Resolve active route
  const isAdmin = currentPath === '/admin' || currentPath.startsWith('/admin/');
  const categoryMatch = currentPath.match(/^\/koleksiyon\/([^/]+)$/);
  const productMatch = currentPath.match(/^\/urun\/([^/]+)$/);

  const activeCategorySlug = categoryMatch ? decodeURIComponent(categoryMatch[1]) : null;
  const activeProductSlug = productMatch ? decodeURIComponent(productMatch[1]) : null;

  const activeCategory = activeCategorySlug
    ? categories.find((c) => c.seo.slug === activeCategorySlug)
    : undefined;
  const activeProduct = activeProductSlug
    ? products.find((p) => p.seo.slug === activeProductSlug)
    : undefined;

  // Dynamic SEO title & meta description updates
  useEffect(() => {
    document.documentElement.lang = isAdmin ? 'tr' : locale;
    let title = 'Demirtaş Avize | Mimari Aydınlatma Showroom & Katalog Samsun';
    let desc =
      'Demirtaş Avize — Samsun İlkadım mimari aydınlatma galerisi. Avize, aplik, lambader, abajur, galeri boşluğu ve teknik aydınlatma koleksiyonları.';

    if (isAdmin) {
      title = 'Yönetim Paneli | Demirtaş Avize Samsun';
    } else if (activeProduct) {
      title =
        locale === 'tr'
          ? getEffectiveMetaTitle(activeProduct.seo.metaTitle, activeProduct.name.tr)
          : getEffectiveMetaTitle('', activeProduct.name.en);
      if (activeProduct.seo.metaDescription) desc = activeProduct.seo.metaDescription;
    } else if (activeCategory) {
      title =
        locale === 'tr'
          ? getEffectiveMetaTitle(activeCategory.seo.metaTitle, activeCategory.name.tr)
          : getEffectiveMetaTitle('', activeCategory.name.en);
      if (activeCategory.seo.metaDescription) desc = activeCategory.seo.metaDescription;
    } else if (currentPath === '/koleksiyon') {
      title = locale === 'tr' ? 'Koleksiyonlar | Demirtaş Avize Samsun' : 'Collections | Demirtaş Avize Samsun';
    } else if (currentPath === '/projeler') {
      title =
        locale === 'tr'
          ? 'Proje & Mimari Çözümler | Demirtaş Avize Samsun'
          : 'Projects & Architectural Solutions | Demirtaş Avize Samsun';
    } else if (currentPath === '/hakkimizda') {
      title = locale === 'tr' ? 'Hakkımızda | Demirtaş Avize Samsun' : 'About | Demirtaş Avize Samsun';
    } else if (currentPath === '/iletisim') {
      title = locale === 'tr' ? 'İletişim | Demirtaş Avize Samsun' : 'Contact | Demirtaş Avize Samsun';
    }

    document.title = title;
    const metaDescEl = document.querySelector('meta[name="description"]');
    if (metaDescEl) {
      metaDescEl.setAttribute('content', desc);
    }
  }, [activeCategory, activeProduct, currentPath, isAdmin, locale]);

  if (isAdmin) {
    return (
      <AdminPanel
        categories={categories}
        products={products}
        onSaveCategories={handleSaveCategories}
        onSaveProducts={handleSaveProducts}
        onResetDefaults={handleResetDefaults}
        onNavigate={navigate}
      />
    );
  }

  let pageContent = (
    <HomePage categories={categories} locale={locale} onNavigate={navigate} />
  );

  if (currentPath === '/koleksiyon' || categoryMatch) {
    pageContent = (
      <CollectionPage
        categories={categories}
        products={products}
        activeCategorySlug={activeCategorySlug}
        locale={locale}
        onNavigate={navigate}
      />
    );
  } else if (productMatch) {
    pageContent = (
      <ProductDetailPage
        product={activeProduct}
        categories={categories}
        allProducts={products}
        locale={locale}
        onNavigate={navigate}
      />
    );
  } else if (currentPath === '/projeler') {
    pageContent = <ProjectsPage locale={locale} onNavigate={navigate} />;
  } else if (currentPath === '/hakkimizda') {
    pageContent = <AboutPage locale={locale} onNavigate={navigate} />;
  } else if (currentPath === '/iletisim') {
    pageContent = <ContactPage locale={locale} onNavigate={navigate} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#161616]">
      <Header
        currentPath={currentPath}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        onNavigate={navigate}
      />
      <main className="flex-1">{pageContent}</main>
      <Footer locale={locale} onNavigate={navigate} />
    </div>
  );
}
